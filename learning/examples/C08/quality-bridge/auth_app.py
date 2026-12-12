"""Small read-only library-card API; deliberately NOT the learner's W3 CRUD."""
import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Annotated

import psycopg
from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from psycopg_pool import PoolTimeout
from pydantic import BaseModel, ConfigDict, Field, StrictStr
from starlette.exceptions import HTTPException as StarletteHTTPException

from auth_domain import RequestCap
from auth_service import AuthService, Denied, Throttled
from auth_store import PgStore

LOG = logging.getLogger('course-auth')
BEARER = HTTPBearer(auto_error=False)


class LoginInput(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    username: StrictStr = Field(pattern=r'^[a-z][a-z0-9-]{0,31}$')
    password: StrictStr = Field(min_length=1, max_length=128)


def success(data):
    return {'success': True, 'data': data, 'error': None}


def error(status, message, headers=None):
    return JSONResponse({'success': False, 'data': None, 'error': message}, status_code=status, headers=headers)


def create_app(service, request_limit=120):
    app = FastAPI()
    cap = RequestCap(request_limit)

    @app.middleware('http')
    async def no_store(request, call_next):
        if not request.url.path.startswith('/health/') and not cap.allow():
            response = error(429, 'Түр хүлээгээд дахин оролдоно уу', {'Retry-After': '60'})
        else:
            response = await call_next(request)
        response.headers['Cache-Control'] = 'no-store'
        response.headers['X-Content-Type-Options'] = 'nosniff'
        return response

    @app.exception_handler(RequestValidationError)
    async def invalid(_request, _exc):
        return error(422, 'Оролтын бүтэц эсвэл утга буруу')

    @app.exception_handler(StarletteHTTPException)
    async def http_error(_request, exc):
        messages = {404: 'Олдсонгүй', 503: 'Үйлчилгээ түр бэлэн биш'}
        return error(exc.status_code, messages.get(exc.status_code, 'Хүсэлтийг гүйцэтгэсэнгүй'), exc.headers)

    @app.exception_handler(Denied)
    async def denied(_request, exc):
        return error(401, str(exc), {'WWW-Authenticate': 'Bearer'})

    @app.exception_handler(Throttled)
    async def throttled(_request, _exc):
        return error(429, 'Түр хүлээгээд дахин оролдоно уу', {'Retry-After': '60'})

    async def unavailable(_request, _exc):
        LOG.warning('database_unavailable')
        return error(503, 'Үйлчилгээ түр бэлэн биш')

    app.add_exception_handler(psycopg.Error, unavailable)
    app.add_exception_handler(PoolTimeout, unavailable)

    def token(credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(BEARER)]):
        if credentials is None:
            raise Denied('Нэвтрэлт шаардлагатай')
        return credentials.credentials

    @app.get('/health/live')
    def live():
        return success({'alive': True})

    @app.get('/health/ready')
    def ready():
        if not service.store.ready():
            raise HTTPException(503, 'Үйлчилгээ түр бэлэн биш')
        return success({'database': 'ready'})

    @app.post('/login')
    def login(body: LoginInput, request: Request):
        ip = request.client.host if request.client else 'unknown'
        access = service.login(body.username, body.password, ip)
        return success({'access_token': access, 'token_type': 'bearer', 'expires_in': 300})

    @app.get('/me')
    def me(access: Annotated[str, Depends(token)]):
        return success({'id': service.current(access)})

    @app.get('/cards/{owner}')
    def card(owner: str, access: Annotated[str, Depends(token)]):
        data = service.store.card(service.current(access), owner)
        if data is None:
            raise HTTPException(404, 'Олдсонгүй')
        return success(data)

    @app.delete('/session', status_code=204)
    def logout(access: Annotated[str, Depends(token)]):
        service.logout(access)
        return Response(status_code=204)

    return app


def build_app():
    # Required config is read before opening a pool. Never print config/DSN/key.
    key_path = os.environ.get('COURSE_AUTH_KEY_FILE')
    key = Path(key_path).read_text(encoding='utf-8').strip() if key_path else os.environ.get('COURSE_AUTH_KEY', '')
    if len(key.encode()) < 32:
        raise ValueError('COURSE_AUTH_KEY_FILE or a server-only COURSE_AUTH_KEY is required')
    store = PgStore(os.environ['COURSE_AUTH_DB_URL'], container=os.getenv('COURSE_AUTH_CONTAINER') == '1')
    app = create_app(AuthService(store, key))

    @asynccontextmanager
    async def lifespan(_app):
        try:
            yield
        finally:
            store.close()

    app.router.lifespan_context = lifespan
    return app
