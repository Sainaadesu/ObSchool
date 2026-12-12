"""Windows PG18: new own cluster, required real tests, stop own PID/datadir only.

Administrative QA harness, outside the two teaching modules' coverage scope.
Credentials are generated in-process, never printed or placed in command args.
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
from psycopg import sql


BASE = Path(__file__).resolve().parent
BIN = Path(r'C:\Program Files\PostgreSQL\18\bin')
PORT = 55457
DSN = 'host=127.0.0.1 port=55457 dbname=course_a01_quality user=a01_student'


def command(arguments, *, env=None, output=True):
    result = subprocess.run(arguments, cwd=BASE, env=env, capture_output=True,
                            text=True, encoding='utf-8', errors='replace', timeout=90,
                            creationflags=subprocess.CREATE_NO_WINDOW)
    if output and '-m' in arguments:
        print(result.stdout, end='')
        print(result.stderr, end='')
    if result.returncode:
        raise RuntimeError(f'{Path(arguments[0]).name} failed with status {result.returncode}; no credentials printed')
    return result.stdout


def check_owned(server, data):
    if server.poll() is not None or not data.resolve().is_relative_to((BASE / '.qa').resolve()):
        raise RuntimeError('Own QA server/path ownership check failed')
    pid = int((data / 'postmaster.pid').read_text().splitlines()[0])
    if pid != server.pid:
        raise RuntimeError('Postmaster PID does not match our newly created process')


def start_owned(data, log, password):
    server = subprocess.Popen([str(BIN / 'postgres.exe'), '-D', str(data), '-h', '127.0.0.1', '-p', str(PORT)],
                              cwd=BASE, stdout=log, stderr=log, creationflags=subprocess.CREATE_NO_WINDOW)
    admin = {'host': '127.0.0.1', 'hostaddr': '127.0.0.1', 'port': PORT, 'user': 'a01_qa_admin',
             'dbname': 'postgres', 'password': password, 'autocommit': True, 'connect_timeout': 1}
    try:
        for _ in range(60):
            if server.poll() is not None:
                raise RuntimeError('New QA server stopped during startup; inspect own server.log')
            try:
                conn = psycopg.connect(**admin)
            except psycopg.OperationalError:
                time.sleep(0.1)
                continue
            with conn:
                actual = Path(conn.execute('SHOW data_directory').fetchone()[0]).resolve()
                check_owned(server, data)
                if actual != data.resolve():
                    raise RuntimeError('Connected server is not our new QA datadir')
            return server, admin
        raise RuntimeError('Own QA server readiness deadline exceeded')
    except Exception:
        # Only this newly created Popen process, even on failed readiness/identity.
        if server.poll() is None:
            server.terminate()
            server.wait(timeout=10)
        raise


def raw_demo(dsn):
    from booking_db import connect_training, Request, reserve
    from lab_scenarios import bad_race, good_race, retry_counter_race, deadlock_race
    with connect_training(dsn) as conn:
        conn.execute('TRUNCATE a01_bridge.receipts,a01_bridge.bad_confirmations,a01_bridge.events,a01_bridge.counter')
        conn.execute("INSERT INTO a01_bridge.events VALUES('school-a','bad',1),('school-a','talk',1)")
        conn.execute('INSERT INTO a01_bridge.counter VALUES(1,0),(2,0)')
    bad = bad_race(dsn)
    good = good_race(dsn)
    with connect_training(dsn) as conn:
        conn.execute('TRUNCATE a01_bridge.receipts')
        conn.execute("UPDATE a01_bridge.events SET remaining=1 WHERE event_id='talk'")
    same_key = good_race(dsn, same_key=True)
    serial = retry_counter_race(dsn)
    with connect_training(dsn) as conn:
        conn.execute('UPDATE a01_bridge.counter SET value=0')
    deadlock = deadlock_race(dsn)
    request = Request('school-a', 'reader-a', 'key-a', 'talk')
    receipt = reserve(dsn, request)
    replay = reserve(dsn, request)
    return {'bad': bad, 'good': good, 'same_key': same_key, 'serialization': serial, 'deadlock': deadlock,
            'receipt': receipt.__dict__, 'new_connection_replay_equal': replay == receipt}


def main():
    with socket.socket() as probe:
        probe.bind(('127.0.0.1', PORT))
    run = BASE / '.qa' / uuid.uuid4().hex
    run.mkdir(parents=True)
    data, pwfile = run / 'data', run / 'bootstrap.secret'
    admin_password, student_password = secrets.token_urlsafe(32), secrets.token_urlsafe(32)
    pwfile.write_text(admin_password, encoding='ascii')
    server = None
    report = {'date': '2026-11-12', 'port': PORT, 'main_service_used': False,
              'cluster': str(run.relative_to(BASE)), 'test_exit': None, 'cleanup': False}
    try:
        command([str(BIN / 'initdb.exe'), '-D', str(data), '-U', 'a01_qa_admin',
                 '--pwfile=' + str(pwfile), '--auth=scram-sha-256', '--encoding=UTF8', '--no-locale'])
        pwfile.unlink()
        with (run / 'server.log').open('wb') as log:
            server, admin = start_owned(data, log, admin_password)
            check_owned(server, data)
            with psycopg.connect(**admin) as conn:
                conn.execute(sql.SQL('CREATE ROLE a01_student LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD {}').format(sql.Literal(student_password)))
                conn.execute('CREATE DATABASE course_a01_quality OWNER a01_student')
            env = {**os.environ, 'PGPASSWORD': student_password, 'A01_TEST_DSN': DSN}
            from booking_db import connect_training
            os.environ['PGPASSWORD'] = student_password
            with connect_training(DSN) as conn:
                report['postgres_version'] = conn.execute('SHOW server_version').fetchone()[0]
                report['limited_role'] = conn.execute('SELECT NOT rolsuper AND NOT rolcreatedb AND NOT rolcreaterole FROM pg_roles WHERE rolname=current_user').fetchone()[0]
                conn.execute((BASE / '001_fixture.sql').read_text(encoding='utf-8'))
            command([sys.executable, '-m', 'coverage', 'run', '--branch', '--source=booking_db,lab_scenarios',
                     '-m', 'unittest', 'discover', '-s', '.', '-p', 'test_*.py'], env=env)
            report['test_exit'] = 0
            command([sys.executable, '-m', 'coverage', 'report', '--fail-under=80'], env=env)
            command([sys.executable, '-m', 'coverage', 'json', '-o', 'coverage-results.json'], env=env)
            report['raw'] = raw_demo(DSN)
    finally:
        os.environ.pop('PGPASSWORD', None)
        if pwfile.exists():
            pwfile.unlink()
        if server is not None and server.poll() is None:
            check_owned(server, data)
            command([str(BIN / 'pg_ctl.exe'), '-D', str(data), '-m', 'fast', '-w', 'stop'], output=False)
            server.wait(timeout=10)
        report['cleanup'] = server is None or server.poll() is not None
        report['bootstrap_password_file_removed'] = not pwfile.exists()
        (BASE / 'qa-result.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print('Own isolated cluster stopped. Credentials not written to report.')


if __name__ == '__main__':
    main()
