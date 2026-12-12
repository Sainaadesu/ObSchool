"""Required integration gate when COURSE_AUTH_REQUIRED=1; never silently skip CI."""
import os
import secrets

import psycopg
import pytest

from auth_domain import password_hash
from auth_service import AuthService, Denied, Throttled
from auth_store import PgStore, training_dsn
from psycopg.conninfo import conninfo_to_dict


@pytest.fixture
def database():
    dsn = os.getenv('COURSE_AUTH_DB_URL')
    if not dsn:
        if os.getenv('COURSE_AUTH_REQUIRED') == '1':
            pytest.fail('Required PostgreSQL integration URL is missing')
        pytest.skip('No isolated PostgreSQL URL; DB behavior NOT verified')
    if conninfo_to_dict(training_dsn(dsn))['port'] != '55446':
        pytest.fail('Fixture reset is allowed only in the fresh QA cluster on55446')
    role, password = os.getenv('COURSE_QA_ADMIN'), os.getenv('COURSE_QA_PASSWORD')
    if role not in {'qa_admin', 'course_bootstrap'} or not password:
        if os.getenv('COURSE_AUTH_REQUIRED') == '1':
            pytest.fail('Fresh QA provisioning identity is required for fixture setup')
        pytest.skip('No QA provisioning identity; application role cannot seed/reset fixtures')
    store = PgStore(dsn)
    with psycopg.connect(host='127.0.0.1', hostaddr='127.0.0.1', port=55446,
                         dbname='course_auth_bridge', user=role, password=password,
                         autocommit=True, connect_timeout=3) as conn:
        conn.execute('TRUNCATE auth_bridge.sessions,auth_bridge.attempts,auth_bridge.cards,auth_bridge.accounts')
        for owner in ('reader-a', 'reader-b'):
            conn.execute('INSERT INTO auth_bridge.accounts VALUES(%s,%s,true)', (owner, password_hash('synthetic-' + owner)))
            conn.execute('INSERT INTO auth_bridge.cards VALUES(%s,%s)', (owner, 'Ном ' + owner))
    yield store
    store.close()


def test_real_database_login_restart_logout_expiry_and_a_b_denial(database):
    clock = [2_000_000_000]
    key = secrets.token_hex(32)
    service = AuthService(database, key, clock=lambda: clock[0])
    token = service.login('reader-a', 'synthetic-reader-a', '127.0.0.1')
    assert service.current(token) == 'reader-a'
    assert database.card('reader-a', 'reader-b') is None
    assert database.card('reader-a', 'reader-a')['owner'] == 'reader-a'
    second = PgStore(os.environ['COURSE_AUTH_DB_URL'])
    try:
        restarted = AuthService(second, key, clock=lambda: clock[0])
        assert restarted.current(token) == 'reader-a'
        service.logout(token)
        with pytest.raises(Denied):
            restarted.current(token)
        fresh = restarted.login('reader-b', 'synthetic-reader-b', '127.0.0.1')
        clock[0] += 300
        with pytest.raises(Denied):
            restarted.current(fresh)
        assert database.cleanup(clock[0]) >= 2
    finally:
        second.close()


def test_real_atomic_throttle_window_ip_and_rollback(database):
    now = 2_000_000_000
    for _ in range(5):
        database.reserve_attempt((('account:a', 5), ('ip:one', 20)), now)
    with pytest.raises(Throttled):
        database.reserve_attempt((('account:a', 5), ('ip:other', 20)), now)
    with database.connection() as conn:
        assert conn.execute("SELECT count(*) FROM auth_bridge.attempts WHERE bucket='ip:other'").fetchone()[0] == 0
    database.reserve_attempt((('account:a', 5), ('ip:one', 20)), now + 60)
    for index in range(20):
        database.reserve_attempt(((f'account:b{index}', 5), ('ip:many', 20)), now)
    with pytest.raises(Throttled):
        database.reserve_attempt((('account:new', 5), ('ip:many', 20)), now)
    with pytest.raises(psycopg.errors.ForeignKeyViolation):
        with database.connection() as conn:
            with conn.transaction():
                conn.execute("INSERT INTO auth_bridge.sessions(jti,owner_id,expires_at) VALUES('missing-owner-test','missing',123)")


def test_dsn_rejects_main_database_and_hidden_routing():
    for dsn in ['host=127.0.0.1 port=5432 dbname=postgres user=postgres',
                'host=example.org port=55446 dbname=course_auth_bridge user=lesson_student',
                'host=127.0.0.1 port=55446 dbname=course_auth_bridge user=lesson_student options=-csearch_path=public']:
        with pytest.raises(ValueError):
            training_dsn(dsn)
