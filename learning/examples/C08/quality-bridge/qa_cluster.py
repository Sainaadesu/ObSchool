"""Create a NEW loopback QA cluster, run real DB tests, stop only that cluster.

Passwords exist only in this process and its temporary pwfile; never print them.
No primary Windows PostgreSQL service, learner database, or existing datadir used.
"""
import json
import os
from pathlib import Path
import secrets
import socket
import subprocess
import sys
import time
import uuid

import psycopg

BASE = Path(__file__).resolve().parent
BIN = Path(r'C:\Program Files\PostgreSQL\18\bin')
PORT = 55446


def command(arguments, env=None):
    if Path(arguments[0]).name == 'pg_ctl.exe' and 'start' in arguments:
        # Windows background postgres must not inherit a captured PIPE, otherwise
        # communicate() can wait for the entire server lifetime after pg_ctl exits.
        result = subprocess.run(arguments, cwd=BASE, env=env, stdout=subprocess.DEVNULL,
                                stderr=subprocess.DEVNULL, timeout=30)
        if result.returncode:
            raise RuntimeError('Own QA pg_ctl start failed; inspect private server.log')
        return ''
    result = subprocess.run(arguments, cwd=BASE, env=env, capture_output=True, text=True,
                            encoding='utf-8', errors='replace', timeout=90)
    if result.returncode:
        # Test reports contain no credentials. Server tools may expose config paths,
        # so show only their executable and status; private log stays on disk.
        if '-m' in arguments and 'pytest' in arguments:
            print(result.stdout)
        raise RuntimeError(f'{Path(arguments[0]).name} exited {result.returncode}')
    return result.stdout


def check_owned(server, data):
    if server.poll() is not None or not data.resolve().is_relative_to((BASE / '.qa').resolve()):
        raise RuntimeError('Own QA process/path check failed')
    if int((data / 'postmaster.pid').read_text().splitlines()[0]) != server.pid:
        raise RuntimeError('Postmaster PID differs from our new process')


def start_owned(data, log, password):
    # Direct startup avoids Windows pg_ctl restricted-token error 87. This is
    # only our newly created process, never the installed Windows service.
    server = subprocess.Popen([str(BIN / 'postgres.exe'), '-D', str(data),
                               '-h', '127.0.0.1', '-p', str(PORT)], cwd=BASE,
                              stdout=log, stderr=log, creationflags=subprocess.CREATE_NO_WINDOW)
    admin = {'host': '127.0.0.1', 'hostaddr': '127.0.0.1', 'port': PORT, 'user': 'qa_admin',
             'dbname': 'postgres', 'password': password, 'autocommit': True, 'connect_timeout': 1}
    try:
        for _ in range(60):
            if server.poll() is not None:
                raise RuntimeError('New QA server exited; inspect own server.log')
            try:
                conn = psycopg.connect(**admin)
            except psycopg.OperationalError:
                time.sleep(0.1)
                continue
            with conn:
                actual = Path(conn.execute('SHOW data_directory').fetchone()[0]).resolve()
                check_owned(server, data)
                if actual != data.resolve():
                    raise RuntimeError('Connected server has a different data directory')
            return server, admin
        raise RuntimeError('Own QA readiness deadline exceeded')
    except Exception:
        if server.poll() is None:
            server.terminate()
            server.wait(timeout=10)
        raise


def main():
    with socket.socket() as probe:
        probe.bind(('127.0.0.1', PORT))
    run = BASE / '.qa' / uuid.uuid4().hex
    run.mkdir(parents=True)
    data = run / 'data'
    admin_password = secrets.token_urlsafe(32)
    pwfile = run / 'init-password.txt'
    pwfile.write_text(admin_password, encoding='ascii')
    server = None
    log = (run / 'server.log').open('w', encoding='utf-8')
    try:
        command([str(BIN / 'initdb.exe'), '-D', str(data), '-U', 'qa_admin', '--pwfile=' + str(pwfile),
                 '--auth=scram-sha-256', '--encoding=UTF8', '--no-locale'])
        pwfile.unlink()
        server, admin = start_owned(data, log, admin_password)
        with psycopg.connect(**admin) as conn:
            conn.execute('CREATE DATABASE course_auth_bridge')
        operations = BASE.parents[1] / 'C11' / 'quality-bridge'
        sys.path.insert(0, str(operations))
        from rehearsal import rehearsal
        rehearsal({**os.environ, 'COURSE_QA_ADMIN': 'qa_admin', 'COURSE_QA_PASSWORD': admin_password})
        report = {'date': '2026-11-12', 'cluster': str(run.relative_to(BASE)), 'port': PORT,
                  'main_service_used': False, 'real_postgres_required': True, 'test_exit': 0,
                  'cleanup': 'own PID/datadir pg_ctl fast stop; datadir retained; bootstrap pwfile removed'}
        (BASE / 'qa-result.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    finally:
        if pwfile.exists():
            pwfile.unlink()
        if server is not None and server.poll() is None:
            check_owned(server, data)
            command([str(BIN / 'pg_ctl.exe'), '-D', str(data), '-m', 'fast', '-w', 'stop'])
            server.wait(timeout=10)
        log.close()


if __name__ == '__main__':
    main()
