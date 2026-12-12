"""PostgreSQL persistence; fully qualified, parameterized queries only."""
import os
from contextlib import contextmanager

import psycopg
from psycopg.conninfo import conninfo_to_dict, make_conninfo
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool, PoolTimeout


class StorageUnavailable(Exception):
    pass


def training_dsn(dsn):
    fields = conninfo_to_dict(dsn)
    allowed = {'host', 'hostaddr', 'port', 'dbname', 'user', 'connect_timeout'}
    if (set(fields) - allowed or fields.get('host') != '127.0.0.1'
            or fields.get('hostaddr') not in {None, '127.0.0.1'} or fields.get('port') not in {'55441', '55443'}
            or fields.get('dbname') != 'course_bridge_demo' or fields.get('user') != 'lesson_student'
            ):
        raise ValueError('Use the isolated training DB, limited role and PGPASSFILE/PGPASSWORD')
    return make_conninfo(host='127.0.0.1', hostaddr='127.0.0.1', port=fields['port'],
                         dbname='course_bridge_demo', user='lesson_student', connect_timeout='3')


class PgRepository:
    def __init__(self, dsn):
        self.pool = ConnectionPool(training_dsn(dsn), min_size=1, max_size=3, open=False,
                                   timeout=3, kwargs={'autocommit': True, 'row_factory': dict_row})
        try:
            self.pool.open(wait=True, timeout=5)
            with self.connection() as conn:
                role = conn.execute('SELECT rolsuper, rolcreatedb, rolcreaterole FROM pg_catalog.pg_roles WHERE rolname=current_user').fetchone()
                if any(role.values()):
                    raise ValueError('Use a limited training role')
        except Exception:
            self.pool.close()
            raise

    @classmethod
    def from_env(cls):
        dsn = os.environ.get('BRIDGE_DB_URL')
        if not dsn:
            raise ValueError('BRIDGE_DB_URL is required for the isolated teaching DB')
        return cls(dsn)

    @contextmanager
    def connection(self):
        try:
            with self.pool.connection() as conn:
                yield conn
        except (psycopg.Error, PoolTimeout) as error:
            raise StorageUnavailable('training database unavailable') from error

    def authenticate(self, digest):
        with self.connection() as conn:
            return conn.execute(
                'SELECT u.id,u.label FROM bridge_demo.users u JOIN bridge_demo.sessions s '
                'ON s.owner_id=u.id WHERE s.token_hash=%s AND s.revoked_at IS NULL '
                'AND s.expires_at>clock_timestamp()', (digest,),
            ).fetchone()

    def preference(self, owner):
        with self.connection() as conn:
            return conn.execute('SELECT owner_id,color FROM bridge_demo.preferences WHERE owner_id=%s', (owner,)).fetchone()

    def save(self, owner, color):
        with self.connection() as conn:
            with conn.transaction():
                return conn.execute('UPDATE bridge_demo.preferences SET color=%s WHERE owner_id=%s RETURNING owner_id,color',
                                    (color, owner)).fetchone()

    def revoke(self, digest):
        with self.connection() as conn:
            with conn.transaction():
                conn.execute('UPDATE bridge_demo.sessions SET revoked_at=clock_timestamp() WHERE token_hash=%s', (digest,))

    def close(self):
        self.pool.close()
