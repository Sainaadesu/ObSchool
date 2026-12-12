"""Opt-in real PostgreSQL tests: only this fixture's newly generated users are removed."""
import os
import secrets
import uuid
from contextlib import contextmanager

import psycopg
import pytest
from fastapi.testclient import TestClient

from domain import token_digest
from seed import seed
from server import create_app
from storage import PgRepository, training_dsn


@pytest.fixture
def db_url():
    value = os.environ.get('BRIDGE_TEST_DB_URL')
    if not value:
        pytest.skip('Set BRIDGE_TEST_DB_URL only for the isolated teaching database')
    return training_dsn(value)


@pytest.fixture
def actors(db_url):
    owners = ('test-' + uuid.uuid4().hex, 'test-' + uuid.uuid4().hex)
    tokens = (secrets.token_urlsafe(32), secrets.token_urlsafe(32))
    with psycopg.connect(db_url) as conn:
        for owner, token in zip(owners, tokens):
            conn.execute('INSERT INTO bridge_demo.users(id,label) VALUES(%s,%s)', (owner, 'Зохиомол'))
            conn.execute("INSERT INTO bridge_demo.preferences(owner_id,color) VALUES(%s,'amber')", (owner,))
            conn.execute("INSERT INTO bridge_demo.sessions(token_hash,owner_id,expires_at) VALUES(%s,%s,clock_timestamp()+interval '1 hour')", (token_digest(token), owner))
    try:
        yield owners, tokens
    finally:
        with psycopg.connect(db_url) as conn:
            conn.execute('DELETE FROM bridge_demo.users WHERE id=ANY(%s)', (list(owners),))


def test_real_sql_owner_isolation_persistence_expiry_and_revocation(db_url, actors):
    owners, tokens = actors
    headers = {'Authorization': 'Bearer ' + tokens[0]}
    repo = PgRepository(db_url)
    try:
        with TestClient(create_app(repository=repo)) as client:
            assert client.put('/api/preferences/me', headers=headers, json={'color': 'green'}).status_code == 200
            assert client.get('/api/preferences/' + owners[1], headers=headers).status_code == 404
        with TestClient(create_app(repository=repo)) as new_app:
            assert new_app.get('/api/preferences/' + owners[0], headers=headers).json()['data']['color'] == 'green'
            assert new_app.delete('/api/session', headers=headers).status_code == 204
            assert new_app.get('/api/me', headers=headers).status_code == 401
        with psycopg.connect(db_url) as conn:
            assert conn.execute('SELECT color FROM bridge_demo.preferences WHERE owner_id=%s', (owners[0],)).fetchone() == ('green',)
            conn.execute("UPDATE bridge_demo.sessions SET expires_at=clock_timestamp()-interval '1 second' WHERE token_hash=%s", (token_digest(tokens[1]),))
        assert repo.authenticate(token_digest(tokens[1])) is None
        assert repo.preference('no-such-fixture-user') is None
        assert repo.save('no-such-fixture-user', 'blue') is None
    finally:
        repo.close()


def test_real_constraint_failure_rolls_back_whole_transaction(db_url, actors):
    owners, _ = actors
    with psycopg.connect(db_url) as conn:
        with pytest.raises(psycopg.errors.CheckViolation):
            with conn.transaction():
                conn.execute("UPDATE bridge_demo.preferences SET color='blue' WHERE owner_id=%s", (owners[0],))
                conn.execute("UPDATE bridge_demo.preferences SET color='invalid' WHERE owner_id=%s", (owners[1],))
        assert conn.execute('SELECT color FROM bridge_demo.preferences WHERE owner_id=%s', (owners[0],)).fetchone() == ('amber',)


def test_seed_refuses_existing_data_without_overwriting(db_url):
    with pytest.raises(ValueError, match='new empty'):
        seed(db_url, secrets.token_urlsafe(32), secrets.token_urlsafe(32))


def test_token_renewal_preserves_preferences_and_rejects_old_tokens(db_url):
    # Operator-only renewal touches the two synthetic demo identities, not arbitrary users.
    first, second = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
    with psycopg.connect(db_url) as conn:
        before = conn.execute('SELECT owner_id,color FROM bridge_demo.preferences ORDER BY owner_id').fetchall()
        old = conn.execute('SELECT token_hash FROM bridge_demo.sessions WHERE revoked_at IS NULL').fetchall()
    seed(db_url, first, second, renew=True)
    repo = PgRepository(db_url)
    try:
        assert repo.authenticate(token_digest(first))['id'] == 'demo-a'
        assert repo.authenticate(token_digest(second))['id'] == 'demo-b'
        for row in old:
            assert repo.authenticate(row[0]) is None
        with psycopg.connect(db_url) as conn:
            assert conn.execute('SELECT owner_id,color FROM bridge_demo.preferences ORDER BY owner_id').fetchall() == before
    finally:
        repo.close()
