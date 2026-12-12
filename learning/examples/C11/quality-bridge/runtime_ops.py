"""One explicit migration, limited application role, bounded startup retry.

Administrative commands are training-only. No reset/drop/automatic data rollback.
"""
import argparse
import os
from pathlib import Path
import secrets
import sys
import time

import psycopg
from psycopg import sql
from pwdlib import PasswordHash

HERE = Path(__file__).resolve().parent
AUTH_SOURCE = HERE if (HERE / 'auth_app.py').is_file() else HERE.parents[1] / 'C08' / 'quality-bridge'
HASHER = PasswordHash.recommended()
SECRET_NAMES = ('db_bootstrap', 'db_app', 'jwt_key', 'password_a', 'password_b')


def read_secret(directory, name):
    if name not in SECRET_NAMES:
        raise ValueError('Unknown training secret name')
    value = (Path(directory) / (name + '.secret')).read_text(encoding='utf-8').strip()
    if not 32 <= len(value) <= 128:
        raise ValueError('Training secrets must contain 32..128 characters')
    return value


def prepare_secrets(directory):
    target = Path(directory)
    target.mkdir(mode=0o700, parents=True, exist_ok=False)
    paths = tuple(target / (name + '.secret') for name in SECRET_NAMES)
    for path in paths:
        with path.open('x', encoding='ascii') as stream:
            stream.write(secrets.token_urlsafe(32))
        path.chmod(0o600)
    return paths


def connection_options(environment, role, secret_name):
    if environment.get('COURSE_OPS_PROFILE') != 'compose':
        raise ValueError('This entrypoint requires the isolated Compose network')
    return {'host': 'db', 'port': 5432, 'dbname': 'course_auth_bridge', 'user': role,
            'password': read_secret(environment.get('COURSE_SECRET_DIR', '/run/secrets'), secret_name),
            'connect_timeout': 3, 'autocommit': True}


def wait_connection(connect, sleep=time.sleep):
    for attempt in range(3):
        try:
            return connect()
        except psycopg.OperationalError:
            if attempt == 2:
                raise
            sleep(attempt + 1)


def migrate(conn, schema_path, app_role='course_app', app_password=None):
    """Atomic v1 or a no-op; existing unversioned schema is never adopted/reset."""
    if conn.execute('SELECT current_database()').fetchone()[0] != 'course_auth_bridge':
        raise ValueError('Wrong database; migration refused')
    with conn.transaction():
        conn.execute('SELECT pg_advisory_xact_lock(110805)')
        if app_password is not None and not conn.execute('SELECT 1 FROM pg_roles WHERE rolname=%s', (app_role,)).fetchone():
            conn.execute(sql.SQL('CREATE ROLE {} LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD {}').format(
                sql.Identifier(app_role), sql.Literal(app_password)))
        conn.execute('CREATE TABLE IF NOT EXISTS public.course_auth_migrations(version integer PRIMARY KEY)')
        versions = conn.execute('SELECT version FROM public.course_auth_migrations ORDER BY version').fetchall()
        if versions not in ([], [(1,)]):
            raise ValueError('Unknown migration version; no automatic downgrade')
        if not versions:
            if conn.execute("SELECT 1 FROM pg_namespace WHERE nspname='auth_bridge'").fetchone():
                raise ValueError('Existing unversioned schema; inspect before migration')
            lines = Path(schema_path).read_text(encoding='utf-8').splitlines()
            if lines[0] != 'BEGIN;' or lines[-1] != 'COMMIT;':
                raise ValueError('Unexpected schema wrapper')
            conn.execute('\n'.join(lines[1:-1]))
            conn.execute('INSERT INTO public.course_auth_migrations VALUES(1)')
        conn.execute(sql.SQL('GRANT USAGE ON SCHEMA auth_bridge TO {}').format(sql.Identifier(app_role)))
        # Reconcile an older broad grant as well as a fresh role. Account/card
        # writes are provisioning operations, not application capabilities.
        conn.execute(sql.SQL('REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA auth_bridge FROM {}').format(sql.Identifier(app_role)))
        conn.execute(sql.SQL('GRANT SELECT ON auth_bridge.accounts,auth_bridge.cards TO {}').format(sql.Identifier(app_role)))
        conn.execute(sql.SQL('GRANT SELECT,INSERT,UPDATE,DELETE ON auth_bridge.sessions,auth_bridge.attempts TO {}').format(sql.Identifier(app_role)))


def seed_accounts(conn, passwords):
    existing = conn.execute('SELECT id FROM auth_bridge.accounts ORDER BY id').fetchall()
    if existing:
        if existing != [('reader-a',), ('reader-b',)]:
            raise ValueError('Existing accounts differ; no overwrite/reset')
        return False
    with conn.transaction():
        for owner, password in sorted(passwords.items()):
            conn.execute('INSERT INTO auth_bridge.accounts(id,password_hash) VALUES(%s,%s)', (owner, HASHER.hash(password)))
            conn.execute('INSERT INTO auth_bridge.cards VALUES(%s,%s)', (owner, 'Сарны зураг' if owner == 'reader-a' else 'Голын зураг'))
    return True


def run_migration(environment):
    directory = environment.get('COURSE_SECRET_DIR', '/run/secrets')
    with wait_connection(lambda: psycopg.connect(**connection_options(environment, 'course_bootstrap', 'db_bootstrap'))) as conn:
        migrate(conn, environment.get('COURSE_AUTH_SCHEMA', str(AUTH_SOURCE / '001_auth.sql')),
                app_password=read_secret(directory, 'db_app'))
        seed_accounts(conn, {'reader-a': read_secret(directory, 'password_a'),
                             'reader-b': read_secret(directory, 'password_b')})
    print('migration_v1_ready; existing accounts preserved')


def run_server(environment):
    options = connection_options(environment, 'course_app', 'db_app')
    with wait_connection(lambda: psycopg.connect(**options)) as conn:
        conn.execute('SELECT 1 FROM auth_bridge.accounts LIMIT 1')
    os.environ.update({'PGPASSWORD': options['password'], 'COURSE_AUTH_CONTAINER': '1',
                       'COURSE_AUTH_DB_URL': 'host=db port=5432 dbname=course_auth_bridge user=course_app',
                       'COURSE_AUTH_KEY_FILE': str(Path(environment.get('COURSE_SECRET_DIR', '/run/secrets')) / 'jwt_key.secret')})
    os.execv(sys.executable, [sys.executable, '-m', 'uvicorn', 'auth_app:build_app', '--factory',
                            '--app-dir', str(environment.get('COURSE_AUTH_SOURCE', AUTH_SOURCE)),
                            '--host', '0.0.0.0', '--port', '8189', '--no-access-log', '--no-proxy-headers',
                            '--limit-concurrency', '32'])


def main(arguments=None):
    parser = argparse.ArgumentParser()
    parser.add_argument('operation', choices=('prepare', 'migrate', 'serve'))
    parser.add_argument('--directory', default=str(HERE / '.qa' / 'secrets'))
    args = parser.parse_args(arguments)
    try:
        if args.operation == 'prepare':
            prepare_secrets(args.directory)
            print('Created 5 local training secret files; values are not printed')
        elif args.operation == 'migrate':
            run_migration(os.environ)
        else:
            run_server(os.environ)
    except (OSError, ValueError, psycopg.Error):
        print('operation_failed: inspect profile, secret access and own database; no reset performed', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
