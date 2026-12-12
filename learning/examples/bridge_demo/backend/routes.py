from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from domain import PreferenceInput, success, token_digest

router = APIRouter(prefix='/api')
bearer = HTTPBearer(auto_error=False)


def current_session(request: Request, credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]):
    digest = token_digest(credentials.credentials) if credentials else None
    owner = request.app.state.repository.authenticate(digest) if digest else None
    if owner is None:
        raise HTTPException(401, headers={'WWW-Authenticate': 'Bearer'})
    return {**owner, 'digest': digest}


Session = Annotated[dict, Depends(current_session)]


@router.get('/health')
def health():
    return success({'status': 'alive'})


@router.get('/me')
def me(session: Session):
    return success({'id': session['id'], 'label': session['label']})


@router.get('/preferences/{owner_id}')
def read_preference(owner_id: str, request: Request, session: Session):
    if owner_id != session['id']:
        raise HTTPException(404)
    data = request.app.state.repository.preference(session['id'])
    if data is None:
        raise HTTPException(404)
    return success(data)


@router.put('/preferences/me')
def update_preference(body: PreferenceInput, request: Request, session: Session):
    data = request.app.state.repository.save(session['id'], body.color)
    if data is None:
        raise HTTPException(404)
    return success(data)


@router.delete('/session', status_code=204)
def logout(request: Request, session: Session):
    request.app.state.repository.revoke(session['digest'])
    return Response(status_code=204)
