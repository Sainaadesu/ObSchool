"""Local-only teaching service: opaque bearer, persistent revocation, one preference."""
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException

from domain import failure
from limits import RequestCap
from routes import router
from storage import PgRepository, StorageUnavailable

DIST = Path(__file__).resolve().parents[1] / 'frontend' / 'dist'
CSP = "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
ERRORS = {401: ('unauthorized', 'Түлхүүр хүчингүй эсвэл хугацаа дууссан'),
          404: ('not_found', 'Олдсонгүй'), 405: ('method_not_allowed', 'Энэ үйлдэл зөвшөөрөгдөөгүй')}


async def http_error(_, error):
    code, message = ERRORS.get(error.status_code, ('request_failed', 'Хүсэлтийг гүйцэтгэсэнгүй'))
    return JSONResponse(failure(code, message), status_code=error.status_code, headers=error.headers)


async def invalid_input(_, __):
    return JSONResponse(failure('invalid_input', 'Зөвхөн зөвшөөрсөн өнгийг өгнө үү'), status_code=422)


async def unavailable(_, __):
    return JSONResponse(failure('unavailable', 'Өгөгдлийн сантай холбогдсонгүй'), status_code=503)


async def safeguards(request: Request, call_next):
    if request.url.path.startswith('/api/') and not request.app.state.cap.allow():
        response = JSONResponse(failure('rate_limited', 'Түр хүлээгээд дахин оролдоно уу'), status_code=429,
                                headers={'Retry-After': '60'})
    else:
        response = await call_next(request)
    response.headers.update({'Cache-Control': 'no-store', 'Content-Security-Policy': CSP,
                             'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer'})
    return response


def create_app(repository=None, request_limit=120):
    @asynccontextmanager
    async def lifespan(app):
        active = repository if repository is not None else PgRepository.from_env()
        app.state.repository = active
        try:
            yield
        finally:
            if repository is None:
                active.close()

    app = FastAPI(lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
    app.state.cap = RequestCap(request_limit)
    app.middleware('http')(safeguards)
    app.add_exception_handler(HTTPException, http_error)
    app.add_exception_handler(RequestValidationError, invalid_input)
    app.add_exception_handler(StorageUnavailable, unavailable)
    app.include_router(router)
    if DIST.is_dir():
        app.mount('/', StaticFiles(directory=DIST, html=True), name='ui')
    return app
