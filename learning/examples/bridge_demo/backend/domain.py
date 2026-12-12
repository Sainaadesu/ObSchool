"""Small wire contract; no secret is returned to the browser."""
import hashlib
import re
from typing import Literal

from pydantic import BaseModel, ConfigDict


class PreferenceInput(BaseModel):
    model_config = ConfigDict(strict=True, extra='forbid')
    color: Literal['amber', 'blue', 'green']


def token_digest(raw):
    if not isinstance(raw, str) or not re.fullmatch(r'[A-Za-z0-9_-]{32,128}', raw):
        return None
    return hashlib.sha256(raw.encode('ascii')).hexdigest()


def success(data):
    return {'success': True, 'data': data, 'error': None}


def failure(code, message):
    return {'success': False, 'data': None, 'error': {'code': code, 'message': message}}
