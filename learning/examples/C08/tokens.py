"""Auth primitives demo only: W3 must persist revocation and authorize each resource."""
import secrets
import time
import jwt
from pwdlib import PasswordHash

_hasher = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, encoded: str) -> bool:
    return _hasher.verify(password, encoded)


def issue_token(user_id: str, key: str, lifetime: int = 300) -> str:
    now = int(time.time())
    return jwt.encode({'sub': user_id, 'jti': secrets.token_urlsafe(24),
                       'iat': now, 'exp': now + lifetime,
                       'iss': 'course-auth', 'aud': 'course-api'}, key, algorithm='HS256')


def read_token(token: str, key: str, revoked: frozenset[str]) -> dict:
    claims = jwt.decode(token, key, algorithms=['HS256'], issuer='course-auth',
                        audience='course-api',
                        options={'require': ['exp', 'iat', 'sub', 'jti']})
    if claims['jti'] in revoked:
        raise ValueError('revoked')
    return claims


def revoke_token(revoked: frozenset[str], token_id: str) -> frozenset[str]:
    return revoked | {token_id}
