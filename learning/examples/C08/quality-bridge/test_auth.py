"""New behavior first: credentials -> durable JWT session -> owner permission."""
import secrets

import jwt
import pytest
from fastapi.testclient import TestClient

from auth_app import create_app
from auth_domain import decode_token, encode_token, password_hash
from auth_service import AuthService, Denied, Throttled


class MemoryStore:
    """Unit double only; real PostgreSQL tests are in test_postgres.py."""
    def __init__(self):
        self.accounts = {'reader-a': {'id': 'reader-a', 'password_hash': password_hash('synthetic-a')}}
        self.sessions = {}
        self.attempts = {}

    def reserve_attempt(self, buckets, now):
        updated = dict(self.attempts)
        for bucket, limit in buckets:
            used, until = updated.get(bucket, (0, now + 60))
            used, until = (0, now + 60) if until <= now else (used, until)
            if used >= limit:
                raise Throttled()
            updated = {**updated, bucket: (used + 1, until)}
        self.attempts = updated

    def account(self, name):
        return self.accounts.get(name)

    def add_session(self, token_id, owner, expires):
        self.sessions = {**self.sessions, token_id: (owner, expires, False)}

    def principal(self, token_id, owner, now):
        row = self.sessions.get(token_id)
        return owner if row and row[0] == owner and row[1] > now and not row[2] else None

    def revoke(self, token_id):
        owner, expires, _ = self.sessions[token_id]
        self.sessions = {**self.sessions, token_id: (owner, expires, True)}

    def card(self, owner, requested):
        return {'owner': owner, 'book': 'Сарны зураг'} if owner == requested else None

    def ready(self):
        return True


@pytest.fixture
def setup():
    store = MemoryStore()
    clock = [2_000_000_000]
    service = AuthService(store, secrets.token_hex(32), clock=lambda: clock[0])
    return store, clock, service


def test_password_login_generic_errors_and_bounded_window(setup):
    _, clock, service = setup
    for name, password in [('reader-a', 'bad'), ('missing', 'bad')]:
        with pytest.raises(Denied, match='Нэвтрэх мэдээлэл буруу'):
            service.login(name, password, '127.0.0.1')
    for _ in range(4):
        service.login('reader-a', 'synthetic-a', '127.0.0.1')
    with pytest.raises(Throttled):
        service.login('reader-a', 'synthetic-a', '127.0.0.2')
    clock[0] += 60
    assert service.current(service.login('reader-a', 'synthetic-a', '127.0.0.1')) == 'reader-a'


def test_logout_replay_expiry_and_restart(setup):
    store, clock, service = setup
    token = service.login('reader-a', 'synthetic-a', '127.0.0.1')
    assert service.current(token) == 'reader-a'
    restarted = AuthService(store, service.key, clock=lambda: clock[0])
    assert restarted.current(token) == 'reader-a'
    service.logout(token)
    with pytest.raises(Denied):
        restarted.current(token)
    fresh = restarted.login('reader-a', 'synthetic-a', '127.0.0.1')
    clock[0] += 300
    with pytest.raises(Denied):
        restarted.current(fresh)


def test_claim_signature_and_required_key(setup):
    _, clock, service = setup
    token = encode_token('reader-a', service.key, clock[0], 'id-1')
    assert decode_token(token, service.key, clock[0])['sub'] == 'reader-a'
    for candidate in [token + 'x', jwt.encode({'sub': 'reader-a'}, service.key, algorithm='HS256')]:
        with pytest.raises(Denied):
            service.current(candidate)
    with pytest.raises(ValueError):
        AuthService(MemoryStore(), '')


def test_http_auth_owner_cookie_validation_and_logout(setup):
    _, _, service = setup
    with TestClient(create_app(service)) as client:
        assert client.get('/health/live').status_code == 200
        assert client.get('/health/ready').status_code == 200
        assert client.get('/me').status_code == 401
        client.cookies.set('session', 'anything')
        assert client.get('/me').status_code == 401
        assert client.post('/login', json={'username': 'reader-a', 'password': True}).status_code == 422
        assert client.post('/login', json={'username': 'reader-a', 'password': 'bad'}).status_code == 401
        token = client.post('/login', json={'username': 'reader-a', 'password': 'synthetic-a'}).json()['data']['access_token']
        headers = {'Authorization': 'Bearer ' + token}
        assert client.get('/me', headers=headers).json()['data']['id'] == 'reader-a'
        assert client.get('/cards/reader-a', headers=headers).status_code == 200
        assert client.get('/cards/reader-b', headers=headers).status_code == 404
        assert client.delete('/session', headers=headers).status_code == 204
        assert client.get('/me', headers=headers).status_code == 401
        assert client.get('/me').headers['Cache-Control'] == 'no-store'


def test_http_throttle_ready_and_storage_error(setup):
    store, _, service = setup
    with TestClient(create_app(service)) as client:
        for _ in range(5):
            assert client.post('/login', json={'username': 'reader-a', 'password': 'bad'}).status_code == 401
        response = client.post('/login', json={'username': 'reader-a', 'password': 'bad'})
        assert response.status_code == 429 and response.headers['Retry-After'] == '60'
        store.ready = lambda: False
        assert client.get('/health/ready').status_code == 503


def test_storage_failure_and_config_lifecycle(setup, monkeypatch, tmp_path):
    import auth_app
    import psycopg
    store, _, _ = setup
    monkeypatch.delenv('COURSE_AUTH_KEY_FILE', raising=False)
    monkeypatch.delenv('COURSE_AUTH_KEY', raising=False)
    with pytest.raises(ValueError):
        auth_app.build_app()
    key_file = tmp_path / 'key.txt'
    key_file.write_text(secrets.token_hex(32), encoding='utf-8')
    monkeypatch.setenv('COURSE_AUTH_KEY_FILE', str(key_file))
    monkeypatch.setenv('COURSE_AUTH_DB_URL', 'fixture')
    closed = []
    store.close = lambda: closed.append(True)
    monkeypatch.setattr(auth_app, 'PgStore', lambda *args, **kwargs: store)
    with TestClient(auth_app.build_app()) as client:
        def broken():
            raise psycopg.OperationalError('private internals must not appear')
        store.ready = broken
        response = client.get('/health/ready')
        assert response.status_code == 503 and 'private' not in response.text
        assert client.get('/health/live').status_code == 200
    assert closed == [True]


def test_bad_claim_shapes_and_unknown_signed_session(setup):
    _, clock, service = setup
    for claims in [
        {'sub': '', 'jti': 'x', 'iat': clock[0], 'exp': clock[0] + 300},
        {'sub': 'reader-a', 'jti': 'x', 'iat': True, 'exp': clock[0] + 300},
        {'sub': 'reader-a', 'jti': 'x', 'iat': clock[0] + 1, 'exp': clock[0] + 301},
        {'sub': 'reader-a', 'jti': 'x', 'iat': clock[0], 'exp': clock[0] + 999},
    ]:
        candidate = jwt.encode({**claims, 'iss': 'course-auth-bridge', 'aud': 'course-auth-api'}, service.key, algorithm='HS256')
        with pytest.raises(Denied):
            service.current(candidate)
    with pytest.raises(Denied):
        service.current(encode_token('reader-a', service.key, clock[0], 'unknown-jti'))


def test_validation_never_echoes_password_and_reads_are_bounded(setup):
    _, _, service = setup
    with TestClient(create_app(service, request_limit=3)) as client:
        secret = 'must-not-appear-' * 20
        response = client.post('/login', json={'username': 'reader-a', 'password': secret})
        assert response.status_code == 422 and secret not in response.text
        assert client.get('/me').status_code == 401
        assert client.get('/me').status_code == 401
        assert client.get('/me').status_code == 429
        assert client.get('/health/live').status_code == 200
