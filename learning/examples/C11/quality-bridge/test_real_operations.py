"""Mandatory real PostgreSQL migration and least-privilege checks in rehearsal."""
import os

import psycopg
import pytest

import runtime_ops as ops


@pytest.fixture
def admin():
    password = os.getenv('COURSE_QA_PASSWORD')
    role = os.getenv('COURSE_QA_ADMIN')
    if not password or role not in {'qa_admin', 'course_bootstrap'}:
        if os.getenv('COURSE_AUTH_REQUIRED') == '1':
            pytest.fail('Required isolated migration admin is missing')
        pytest.skip('No isolated migration admin; real migration not verified')
    with psycopg.connect(host='127.0.0.1', port=55446, dbname='course_auth_bridge',
                         user=role, password=password, autocommit=True, connect_timeout=3) as conn:
        ops.migrate(conn, ops.AUTH_SOURCE / '001_auth.sql', app_role='lesson_student')
        yield conn


def test_migration_first_run_idempotency_and_real_limited_role(admin):
    ops.migrate(admin, ops.AUTH_SOURCE / '001_auth.sql', app_role='lesson_student')
    assert admin.execute('SELECT version FROM public.course_auth_migrations').fetchall() == [(1,)]
    with psycopg.connect(os.environ['COURSE_AUTH_DB_URL'], autocommit=True) as app:
        with pytest.raises(psycopg.errors.InsufficientPrivilege):
            app.execute('CREATE TABLE auth_bridge.must_not_create(id integer)')
        with pytest.raises(psycopg.errors.InsufficientPrivilege):
            app.execute('SET ROLE ' + os.environ['COURSE_QA_ADMIN'])
        with pytest.raises(psycopg.errors.InsufficientPrivilege):
            app.execute('UPDATE auth_bridge.accounts SET active=false WHERE false')
        with pytest.raises(psycopg.errors.InsufficientPrivilege):
            app.execute('DELETE FROM auth_bridge.cards WHERE false')
        assert app.execute('SELECT count(*) FROM auth_bridge.accounts').fetchone()[0] >= 0


def test_unknown_version_and_unversioned_schema_refuse_reset(admin):
    class Rollback(Exception):
        pass
    with pytest.raises(Rollback):
        with admin.transaction():
            admin.execute('UPDATE public.course_auth_migrations SET version=99')
            with pytest.raises(ValueError, match='Unknown migration'):
                ops.migrate(admin, ops.AUTH_SOURCE / '001_auth.sql', app_role='lesson_student')
            raise Rollback()
    with pytest.raises(Rollback):
        with admin.transaction():
            admin.execute('DELETE FROM public.course_auth_migrations')
            with pytest.raises(ValueError, match='unversioned'):
                ops.migrate(admin, ops.AUTH_SOURCE / '001_auth.sql', app_role='lesson_student')
            raise Rollback()


def test_wrong_database_is_refused_and_seed_preserves_existing(admin):
    with psycopg.connect(host='127.0.0.1', port=55446, dbname='postgres',
                         user=os.environ['COURSE_QA_ADMIN'], password=os.environ['COURSE_QA_PASSWORD'],
                         autocommit=True) as other:
        with pytest.raises(ValueError, match='Wrong database'):
            ops.migrate(other, ops.AUTH_SOURCE / '001_auth.sql', app_role='lesson_student')
    with admin.transaction(force_rollback=True):
        admin.execute('TRUNCATE auth_bridge.sessions,auth_bridge.attempts,auth_bridge.cards,auth_bridge.accounts')
        assert ops.seed_accounts(admin, {'reader-a': 'synthetic-a', 'reader-b': 'synthetic-b'})
        before = admin.execute('SELECT id,password_hash FROM auth_bridge.accounts ORDER BY id').fetchall()
        assert not ops.seed_accounts(admin, {'reader-a': 'changed-a', 'reader-b': 'changed-b'})
        assert admin.execute('SELECT id,password_hash FROM auth_bridge.accounts ORDER BY id').fetchall() == before
