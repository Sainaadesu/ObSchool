"""PostgreSQL store. Training-only DSN guard refuses the normal 5432 service."""
from contextlib import contextmanager

import psycopg
from psycopg.conninfo import conninfo_to_dict, make_conninfo
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

from auth_service import Throttled


def training_dsn(dsn, container=False):
    values = conninfo_to_dict(dsn)
    allowed = {'host', 'hostaddr', 'port', 'dbname', 'user', 'connect_timeout'}
    address_ok = (values.get('host') == 'db' and values.get('port') == '5432'
                  and values.get('user') == 'course_app') if container else (
        values.get('host') == '127.0.0.1' and values.get('port') in {'55441', '55446'}
        and values.get('user') == 'lesson_student')
    if (set(values) - allowed or not address_ok
            or values.get('hostaddr') not in {None, '127.0.0.1'}
            or values.get('dbname') != 'course_auth_bridge'):
        raise ValueError('Use only the named isolated training database and limited role')
    return make_conninfo(**{**values, **({} if container else {'hostaddr': '127.0.0.1'}), 'connect_timeout': '3'})


class PgStore:
    def __init__(self, dsn, container=False):
        self.pool = ConnectionPool(training_dsn(dsn, container), min_size=1, max_size=3,
                                   kwargs={'autocommit': True}, open=False, timeout=3)
        try:
            self.pool.open(wait=True, timeout=5)
            with self.connection() as conn:
                role = conn.execute('SELECT rolsuper,rolcreatedb,rolcreaterole FROM pg_roles WHERE rolname=current_user').fetchone()
                if any(role):
                    raise ValueError('Application must use a limited role')
        except Exception:
            self.pool.close()
            raise

    @contextmanager
    def connection(self):
        with self.pool.connection() as conn:
            yield conn

    def account(self, name):
        with self.connection() as conn:
            return conn.cursor(row_factory=dict_row).execute(
                'SELECT id,password_hash FROM auth_bridge.accounts WHERE id=%s AND active', (name,)).fetchone()

    def reserve_attempt(self, buckets, now):
        with self.connection() as conn:
            with conn.transaction():
                conn.execute('DELETE FROM auth_bridge.attempts WHERE reset_at < %s', (now - 600,))
                for bucket, limit in sorted(buckets):
                    row = conn.execute(
                        'INSERT INTO auth_bridge.attempts AS a VALUES(%s,1,%s) '
                        'ON CONFLICT(bucket) DO UPDATE SET used=CASE WHEN a.reset_at<=%s THEN 1 ELSE a.used+1 END,'
                        'reset_at=CASE WHEN a.reset_at<=%s THEN %s ELSE a.reset_at END '
                        'WHERE a.reset_at<=%s OR a.used<%s RETURNING used',
                        (bucket, now + 60, now, now, now + 60, now, limit)).fetchone()
                    if row is None:
                        raise Throttled()

    def add_session(self, token_id, owner, expires):
        with self.connection() as conn:
            conn.execute('INSERT INTO auth_bridge.sessions(jti,owner_id,expires_at) VALUES(%s,%s,%s)',
                         (token_id, owner, expires))

    def principal(self, token_id, owner, now):
        with self.connection() as conn:
            row = conn.execute('SELECT a.id FROM auth_bridge.accounts a JOIN auth_bridge.sessions s ON a.id=s.owner_id '
                               'WHERE s.jti=%s AND a.id=%s AND a.active AND NOT s.revoked AND s.expires_at>%s',
                               (token_id, owner, now)).fetchone()
            return row[0] if row else None

    def revoke(self, token_id):
        with self.connection() as conn:
            conn.execute('UPDATE auth_bridge.sessions SET revoked=true WHERE jti=%s', (token_id,))

    def card(self, owner, requested):
        with self.connection() as conn:
            return conn.cursor(row_factory=dict_row).execute(
                'SELECT owner_id AS owner,book FROM auth_bridge.cards WHERE owner_id=%s AND owner_id=%s',
                (owner, requested)).fetchone()

    def cleanup(self, now):
        with self.connection() as conn:
            return conn.execute('DELETE FROM auth_bridge.sessions WHERE expires_at<=%s', (now,)).rowcount

    def ready(self):
        with self.connection() as conn:
            conn.execute('SELECT 1 FROM auth_bridge.accounts LIMIT 1')
            return True

    def close(self):
        self.pool.close()
