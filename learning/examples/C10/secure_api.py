from typing import Annotated
import jwt
from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, ConfigDict
from learning.examples.C08.tokens import read_token, revoke_token
from policy import rename


class RenameInput(BaseModel):
    model_config = ConfigDict(extra='forbid')
    title: str


def create_app(key: str) -> FastAPI:
    """In-memory fixture, deliberately not a production auth/session service."""
    app = FastAPI()
    app.state.revoked = frozenset()
    bearer = HTTPBearer(auto_error=False)

    def current_user(auth: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]):
        if auth is None:
            raise HTTPException(401, 'Нэвтрэх шаардлагатай')
        try:
            return read_token(auth.credentials, key, app.state.revoked)
        except (jwt.InvalidTokenError, ValueError):
            raise HTTPException(401, 'Нэвтрэлт хүчингүй') from None

    @app.patch('/demo-record')
    def update(body: RenameInput, user: Annotated[dict, Depends(current_user)]):
        try:
            return rename({'id': 1, 'owner_id': 'alice', 'title': 'Эх'}, user['sub'], body.title)
        except PermissionError:
            raise HTTPException(403, 'Эрх хүрэхгүй') from None
        except ValueError as error:
            raise HTTPException(422, str(error)) from None

    @app.post('/logout', status_code=204)
    def logout(user: Annotated[dict, Depends(current_user)]):
        app.state.revoked = revoke_token(app.state.revoked, user['jti'])

    return app
