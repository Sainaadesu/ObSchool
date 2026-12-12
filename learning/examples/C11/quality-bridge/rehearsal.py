"""Fresh CI-service/own-cluster rehearsal. Fails on DB skip; never targets main PG.

This QA harness is separate from application source coverage. It holds generated
credentials in process memory and gives the browser child no DB/admin/key env.
"""
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
import uuid

import psycopg
from psycopg import sql

import runtime_ops as ops

HERE = Path(__file__).resolve().parent
AUTH = HERE.parents[1] / 'C08' / 'quality-bridge'
FRONTEND = HERE.parents[1] / 'bridge_demo' / 'frontend'


def run(command, env, cwd=HERE, timeout=120):
    result = subprocess.run(command, cwd=cwd, env=env, capture_output=True, text=True,
                            encoding='utf-8', errors='replace', timeout=timeout)
    if result.returncode:
        # Exception tracebacks may contain credentials from browser parameters;
        # print test reports only, with values redacted before returning.
        output = result.stdout + result.stderr
        for name in ('PGPASSWORD', 'COURSE_QA_PASSWORD', 'AUTH_PASSWORD_A', 'AUTH_PASSWORD_B', 'COURSE_AUTH_KEY'):
            if env.get(name):
                output = output.replace(env[name], '[redacted]')
        print(output[:20000])
        raise RuntimeError('Required rehearsal command failed')
    return result.stdout


def probe(path, expected, timeout=15):
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        try:
            with opener.open('http://127.0.0.1:8189' + path, timeout=2) as response:
                if response.status == expected:
                    return
        except urllib.error.HTTPError as error:
            status = error.code
            error.close()
            if status == expected:
                return
        except OSError:
            pass
        time.sleep(0.2)
    raise RuntimeError('Bounded local HTTP probe failed')


def archive_backend(environment, archive, platform=None):
    """Use installed18 locally or the trusted job's own postgres:18 tools.

    Never assume ubuntu-latest's /usr/bin pg_dump matches the server. Docker
    receives the workflow service ID, never a container selected by name/search.
    """
    platform = os.name if platform is None else platform
    role, container = environment.get('COURSE_QA_ADMIN'), environment.get('COURSE_QA_DB_CONTAINER')
    if platform == 'nt':
        if role != 'qa_admin' or container:
            raise ValueError('Windows restore requires our own QA cluster')
        binaries = Path(r'C:\Program Files\PostgreSQL\18\bin')
        dump, restore = [str(binaries / 'pg_dump.exe')], [str(binaries / 'pg_restore.exe')]
        common = ['-h', '127.0.0.1', '-p', '55446', '-U', role, '-w']
        archive_path, copy, kind = str(archive), None, 'windows-installed-postgres18'
    else:
        if (environment.get('GITHUB_ACTIONS') != 'true' or role != 'course_bootstrap'
                or not re.fullmatch(r'[a-f0-9]{64}', container or '')):
            raise ValueError('Linux restore requires the trusted CI service container ID')
        metadata = run(['docker', 'inspect', '--format', '{{.Id}} {{.Config.Image}} {{.State.Running}}', container], environment)
        if metadata.strip() != f'{container} postgres:18 true':
            raise ValueError('Expected running postgres:18 CI service')
        # Only this fixed shell fragment reads the service's existing secret.
        # No secret value enters argv or binary stdout/text redirection.
        prefix = ['docker', 'exec', '--user', 'postgres', container, 'sh', '-c',
                  'export PGPASSWORD="$POSTGRES_PASSWORD"; exec "$@"', 'archive-tools']
        dump, restore = [*prefix, 'pg_dump'], [*prefix, 'pg_restore']
        common = ['-h', '127.0.0.1', '-p', '5432', '-U', role, '-w']
        archive_path = '/tmp/course-auth-' + uuid.uuid4().hex + '.dump'
        copy = ['docker', 'cp', container + ':' + archive_path, str(archive)]
        kind = 'ci-postgres18-service'
    for tool in (dump, restore):
        if not re.search(r'\(PostgreSQL\) 18(?:\.|\b)', run([*tool, '--version'], environment)):
            raise ValueError('PostgreSQL18 archive client required')
    return {'kind': kind, 'dump': [*dump, *common, '-Fc', '-d', 'course_auth_bridge', '-f', archive_path],
            'copy': copy, 'restore': [*restore, *common, '--exit-on-error', '--no-owner', '--no-acl',
                                      '-d', 'course_auth_bridge_restore', archive_path]}


def browser_environment(environment, password_a, password_b):
    blocked = ('PASSWORD', 'TOKEN', 'SECRET', 'KEY', 'DATABASE', 'DB_', 'PG',
               'POSTGRES', 'ADMIN', 'NODE_OPTIONS', 'PYTHONPATH')
    inherited = {name: value for name, value in environment.items()
                 if not name.upper().startswith(('COURSE_QA_', 'COURSE_AUTH_'))
                 and not any(word in name.upper() for word in blocked)}
    return {**inherited, 'AUTH_PASSWORD_A': password_a, 'AUTH_PASSWORD_B': password_b}


def admin_connection_options(role, password):
    return {'host': '127.0.0.1', 'hostaddr': '127.0.0.1', 'port': 55446,
            'dbname': 'course_auth_bridge', 'user': role, 'password': password,
            'autocommit': True, 'connect_timeout': 3}


def archive_environment(environment, password):
    # libpq PGHOSTADDR can route around explicit -h; service/options also carry
    # hidden connection settings. Keep host routing explicit and discard all
    # inherited libpq defaults for this own-cluster command boundary.
    inherited = {name: value for name, value in environment.items()
                 if not name.upper().startswith('PG')}
    return {**inherited, 'PGHOSTADDR': '127.0.0.1', 'PGPASSWORD': password}


def rehearsal(environment=None):
    environment = dict(os.environ if environment is None else environment)
    role, password = environment.get('COURSE_QA_ADMIN'), environment.get('COURSE_QA_PASSWORD')
    if role not in {'qa_admin', 'course_bootstrap'} or not password:
        raise ValueError('Fresh isolated QA admin is required; no default password')
    with socket.socket() as socket_probe:
        socket_probe.bind(('127.0.0.1', 8189))
    output = HERE / '.qa' / uuid.uuid4().hex
    output.mkdir(parents=True)
    archive = output / 'auth.dump'
    backend = archive_backend(environment, archive)
    student_password = secrets.token_urlsafe(32)
    admin_options = admin_connection_options(role, password)
    with psycopg.connect(**admin_options) as conn:
        if conn.info.server_version // 10000 != 18:
            raise ValueError('PostgreSQL18 isolated server required')
        if conn.execute("SELECT 1 FROM pg_roles WHERE rolname='lesson_student'").fetchone():
            raise ValueError('QA requires a fresh cluster/service; refusing existing role/data')
        conn.execute(sql.SQL('CREATE ROLE lesson_student LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD {}').format(sql.Literal(student_password)))
    env = {**environment, 'PGPASSWORD': student_password, 'COURSE_AUTH_REQUIRED': '1',
           'COURSE_AUTH_DB_URL': 'host=127.0.0.1 port=55446 dbname=course_auth_bridge user=lesson_student'}
    report = run([sys.executable, '-m', 'pytest', str(HERE / 'test_real_operations.py'), str(HERE / 'test_operations.py'),
                  str(HERE / 'test_service.py'), str(AUTH), '--cov=auth_domain', '--cov=auth_service', '--cov=auth_store',
                  '--cov=auth_app', '--cov=runtime_ops', '--cov=service_app', '--cov-branch', '--cov-fail-under=80',
                  '--cov-report=term-missing', '--cov-report=json:' + str(HERE / 'coverage-results.json'),
                  '--basetemp=' + str(output / 'pytest-tmp'), '-o', 'cache_dir=' + str(output / 'pytest-cache'), '-q'], env)
    print(report)
    password_a, password_b = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
    with psycopg.connect(**admin_options) as conn:
        conn.execute('TRUNCATE auth_bridge.sessions,auth_bridge.attempts,auth_bridge.cards,auth_bridge.accounts')
        ops.seed_accounts(conn, {'reader-a': password_a, 'reader-b': password_b})
    server_env = {k: v for k, v in env.items() if k != 'COURSE_AUTH_KEY_FILE'}
    server_env = {**server_env, 'COURSE_AUTH_KEY': secrets.token_hex(32), 'COURSE_AUTH_CONTAINER': '0'}
    server_log = (output / 'api.log').open('w', encoding='utf-8')
    server = subprocess.Popen([sys.executable, '-m', 'uvicorn', 'auth_app:build_app', '--factory', '--app-dir', str(AUTH),
                               '--host', '127.0.0.1', '--port', '8189', '--no-access-log', '--no-proxy-headers'],
                              cwd=HERE, env=server_env, stdout=server_log, stderr=subprocess.STDOUT)
    try:
        probe('/health/ready', 200)
        browser_env = browser_environment(environment, password_a, password_b)
        node = shutil.which('node')
        if not node:
            raise RuntimeError('Node is required for the existing locked browser gate')
        print(run([node, str(HERE / 'browser-check.mjs')], browser_env, timeout=45))
        with psycopg.connect(**admin_options) as conn:
            assert conn.execute("SELECT count(*) FROM auth_bridge.attempts WHERE bucket LIKE 'ip:%'").fetchone()[0] == 1
        # A real database dependency failure, scoped to the app role. Health/live
        # stays alive; readiness becomes503; restoring the role and pool recovers.
        with psycopg.connect(**admin_options) as conn:
            conn.execute('ALTER ROLE lesson_student NOLOGIN')
            conn.execute("SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE usename='lesson_student' AND pid<>pg_backend_pid()")
        try:
            probe('/health/ready', 503)
            probe('/health/live', 200)
        finally:
            with psycopg.connect(**admin_options) as conn:
                conn.execute('ALTER ROLE lesson_student LOGIN')
        probe('/health/ready', 200, timeout=20)
    finally:
        server.terminate()
        try:
            server.wait(timeout=10)
        except subprocess.TimeoutExpired:
            server.kill()
            server.wait(timeout=5)
        server_log.close()
    # Custom-format archive -> NEW target only, no --clean/-C or source reset.
    pg_env = archive_environment(environment, password)
    run(backend['dump'], pg_env)
    if backend['copy'] is not None:
        run(backend['copy'], pg_env)
    with psycopg.connect(**{**admin_options, 'dbname': 'postgres'}) as conn:
        conn.execute('CREATE DATABASE course_auth_bridge_restore')
    run(backend['restore'], pg_env)
    query = "SELECT owner_id,book FROM auth_bridge.cards ORDER BY owner_id"
    with psycopg.connect(**admin_options) as source, psycopg.connect(**{**admin_options, 'dbname': 'course_auth_bridge_restore'}) as target:
        assert source.execute(query).fetchall() == target.execute(query).fetchall()
        assert target.execute('SELECT version FROM public.course_auth_migrations').fetchall() == [(1,)]
        assert target.execute("SELECT count(*) FROM pg_constraint WHERE connamespace='auth_bridge'::regnamespace").fetchone()[0] >= 8
    result = {'date': '2026-11-12', 'requiredDbSuitePassed': True, 'browserPassed': True,
              'actualDependencyFailure503Live200Recovery200': True, 'separateRestoreRowsConstraintsVersionPassed': True,
              'archiveBackend': backend['kind'],
              'dockerRuntime': False, 'linuxSystemdRuntime': False, 'hostedCi': False, 'output': str(output.relative_to(HERE))}
    (HERE / 'rehearsal-result.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
    print('PASS required DB + browser + actual dependency failure/recovery + separate restore')
    return result


if __name__ == '__main__':
    try:
        rehearsal()
    except (OSError, ValueError, RuntimeError, psycopg.Error):
        print('Rehearsal failed; no production target or reset fallback used', file=sys.stderr)
        raise SystemExit(1)
