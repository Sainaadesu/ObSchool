import secrets
import time
import jwt
import pytest
from tokens import issue_token, read_token, revoke_token, hash_password, verify_password


@pytest.fixture
def key():
    return secrets.token_hex(32)


def test_token_two_users_and_revocation(key):
    alice = issue_token('alice', key)
    bob = issue_token('bob', key)
    assert read_token(alice, key, frozenset())['sub'] == 'alice'
    claims = read_token(alice, key, frozenset())
    revoked = revoke_token(frozenset(), claims['jti'])
    assert read_token(bob, key, revoked)['sub'] == 'bob'
    with pytest.raises(ValueError, match='revoked'):
        read_token(alice, key, revoked)


def test_expired_wrong_signature_and_claims(key):
    expired = issue_token('alice', key, lifetime=-1)
    with pytest.raises(jwt.ExpiredSignatureError):
        read_token(expired, key, frozenset())
    with pytest.raises(jwt.InvalidSignatureError):
        read_token(issue_token('alice', key), secrets.token_hex(32), frozenset())
    missing = jwt.encode({'sub': 'alice'}, key, algorithm='HS256')
    with pytest.raises(jwt.MissingRequiredClaimError):
        read_token(missing, key, frozenset())
    foreign = jwt.encode({'sub': 'a', 'jti': 'j', 'exp': int(time.time()) + 60,
                          'iat': int(time.time()), 'iss': 'other', 'aud': 'course-api'},
                         key, algorithm='HS256')
    with pytest.raises(jwt.InvalidIssuerError):
        read_token(foreign, key, frozenset())


def test_password_hash_is_not_password():
    password = secrets.token_urlsafe(18)
    encoded = hash_password(password)
    assert encoded != password
    assert verify_password(password, encoded)
    assert not verify_password(password + 'x', encoded)
