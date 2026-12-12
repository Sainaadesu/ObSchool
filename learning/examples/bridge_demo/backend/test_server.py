"""HTTP contract tests. PostgreSQL evidence is separate in test_postgres.py."""
import hashlib
import secrets

import pytest
from fastapi.testclient import TestClient

from server import create_app


class FixtureRepository:
    def __init__(self):
        self.tokens = (secrets.token_urlsafe(32), secrets.token_urlsafe(32))
        self.owners = {self.digest(token): owner for token, owner in zip(self.tokens, ('demo-a', 'demo-b'))}
        self.colors = {'demo-a': 'amber', 'demo-b': 'blue'}
        self.closed = False

    @staticmethod
    def digest(token):
        return hashlib.sha256(token.encode('ascii')).hexdigest()

    def authenticate(self, digest):
        owner = self.owners.get(digest)
        return None if owner is None else {'id': owner, 'label': owner}

    def preference(self, owner):
        color = self.colors.get(owner)
        return None if color is None else {'owner_id': owner, 'color': color}

    def save(self, owner, color):
        if owner not in self.colors:
            return None
        self.colors = {**self.colors, owner: color}
        return self.preference(owner)

    def revoke(self, digest):
        self.owners = {key: value for key, value in self.owners.items() if key != digest}

    def close(self):
        self.closed = True


@pytest.fixture
def fixture():
    repo = FixtureRepository()
    with TestClient(create_app(repository=repo)) as client:
        yield repo, client


def auth(repo, index=0):
    return {'Authorization': f'Bearer {repo.tokens[index]}'}


def test_own_read_save_and_other_owner_is_hidden(fixture):
    repo, client = fixture
    headers = auth(repo)
    assert client.get('/api/me', headers=headers).json()['data']['id'] == 'demo-a'
    changed = client.put('/api/preferences/me', headers=headers, json={'color': 'green'})
    assert changed.json() == {'success': True, 'data': {'owner_id': 'demo-a', 'color': 'green'}, 'error': None}
    assert client.get('/api/preferences/demo-a', headers=headers).json()['data']['color'] == 'green'
    assert client.get('/api/preferences/demo-b', headers=headers).status_code == 404
    assert client.get('/api/preferences/missing', headers=headers).status_code == 404
    assert client.get('/api/preferences/demo-b', headers=auth(repo, 1)).json()['data']['color'] == 'blue'


@pytest.mark.parametrize('body', [{'color': 'red'}, {'color': True}, {}, {'color': 'blue', 'owner_id': 'demo-b'}])
def test_invalid_body_does_not_write(fixture, body):
    repo, client = fixture
    before = dict(repo.colors)
    result = client.put('/api/preferences/me', headers=auth(repo), json=body)
    assert result.status_code == 422
    assert result.json()['error']['code'] == 'invalid_input'
    assert repo.colors == before


@pytest.mark.parametrize('headers', [{}, {'Authorization': 'Basic irrelevant'}, {'Cookie': 'session=ignored'}, {'Authorization': 'Bearer short'}])
def test_only_valid_bearer_authenticates(fixture, headers):
    _, client = fixture
    result = client.get('/api/me', headers=headers)
    assert result.status_code == 401
    assert result.headers['www-authenticate'] == 'Bearer'
    assert result.json()['error']['code'] == 'unauthorized'


def test_revoke_blocks_replay_and_preserves_other_session(fixture):
    repo, client = fixture
    headers = auth(repo)
    assert client.get('/api/me', headers={'Cookie': 'session=' + repo.tokens[0]}).status_code == 401
    assert client.delete('/api/session', headers=headers).status_code == 204
    assert client.get('/api/me', headers=headers).status_code == 401
    assert client.get('/api/me', headers=auth(repo, 1)).status_code == 200


def test_missing_own_preference_and_unknown_route_have_safe_errors(fixture):
    repo, client = fixture
    repo.colors = {}
    assert client.get('/api/preferences/demo-a', headers=auth(repo)).status_code == 404
    assert client.put('/api/preferences/me', headers=auth(repo), json={'color': 'green'}).status_code == 404
    assert client.get('/api/missing').json()['error']['code'] == 'not_found'


def test_rate_limit_and_response_headers():
    with TestClient(create_app(repository=FixtureRepository(), request_limit=1)) as client:
        first = client.get('/api/health')
        assert first.status_code == 200
        assert first.headers['cache-control'] == 'no-store'
        assert "frame-ancestors 'none'" in first.headers['content-security-policy']
        assert client.get('/api/health').status_code == 429


def test_repository_error_is_safe_and_borrowed_repo_is_not_closed(monkeypatch):
    from storage import StorageUnavailable
    repo = FixtureRepository()
    def unavailable(_):
        raise StorageUnavailable('sensitive driver detail must stay private')
    monkeypatch.setattr(repo, 'authenticate', unavailable)
    with TestClient(create_app(repository=repo)) as client:
        result = client.get('/api/me', headers=auth(repo))
        assert result.status_code == 503
        assert 'sensitive' not in result.text
    assert repo.closed is False


def test_default_lifespan_owns_repository(monkeypatch):
    from storage import PgRepository
    repo = FixtureRepository()
    monkeypatch.setattr(PgRepository, 'from_env', lambda: repo)
    with TestClient(create_app()) as client:
        assert client.get('/api/health').status_code == 200
    assert repo.closed is True
