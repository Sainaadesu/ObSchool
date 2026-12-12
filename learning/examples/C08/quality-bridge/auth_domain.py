"""Password/JWT operations; no account CRUD or custom cryptography."""
import hashlib
from threading import Lock
import time

import jwt
from pwdlib import PasswordHash

HASHER = PasswordHash.recommended()
ISSUER = 'course-auth-bridge'
AUDIENCE = 'course-auth-api'


class RequestCap:
    """Process-wide safety budget; persistent login budgets are separate."""
    def __init__(self, limit, clock=time.monotonic):
        self.limit, self.clock = limit, clock
        self.snapshot = (clock(), 0)
        self.lock = Lock()

    def allow(self):
        with self.lock:
            now = self.clock()
            start, used = self.snapshot
            start, used = (now, 0) if now - start >= 60 else (start, used)
            if used >= self.limit:
                return False
            self.snapshot = (start, used + 1)
            return True


def password_hash(password):
    return HASHER.hash(password)


def password_matches(password, encoded):
    return HASHER.verify(password, encoded)


def bucket_name(kind, value):
    return kind + ':' + hashlib.sha256(value.encode()).hexdigest()


def encode_token(owner, key, now, token_id):
    return jwt.encode({'sub': owner, 'jti': token_id, 'iat': now, 'exp': now + 300,
                       'iss': ISSUER, 'aud': AUDIENCE}, key, algorithm='HS256')


def decode_token(token, key, now):
    # Injected time makes exact expiry tests deterministic. Signature/issuer/audience
    # still use PyJWT; the explicit temporal check below MUST stay beside decode.
    claims = jwt.decode(token, key, algorithms=['HS256'], issuer=ISSUER, audience=AUDIENCE,
                        options={'require': ['sub', 'jti', 'iat', 'exp'],
                                 'verify_exp': False, 'verify_iat': False})
    if (not all(isinstance(claims[k], str) and claims[k] for k in ('sub', 'jti'))
            or any(type(claims[k]) is not int for k in ('iat', 'exp'))
            or not claims['iat'] <= now < claims['exp']
            or claims['exp'] - claims['iat'] != 300):
        raise jwt.InvalidTokenError('Invalid claims')
    return claims
