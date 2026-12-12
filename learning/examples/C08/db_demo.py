"""Run only against a new isolated course_c08 database. No automatic schema reset."""
import os
from psycopg_pool import ConnectionPool


def create_job(pool, owner_id: str, request_key: str, pages: int) -> tuple | None:
    with pool.connection() as conn:
        with conn.transaction():
            return conn.execute(
                'INSERT INTO print_jobs(owner_id, request_key, pages) VALUES (%s,%s,%s) '
                'ON CONFLICT (owner_id, request_key) DO UPDATE SET request_key=EXCLUDED.request_key '
                'WHERE print_jobs.pages=EXCLUDED.pages RETURNING id,pages',
                (owner_id, request_key, pages),
            ).fetchone()


if __name__ == '__main__':
    with ConnectionPool(os.environ['COURSE_C08_DB_URL'], min_size=1, max_size=2,
                        kwargs={'autocommit': True}, timeout=5) as pool:
        with pool.connection() as conn:
            assert conn.execute('SELECT current_database()').fetchone()[0] == 'course_c08'
        first = create_job(pool, 'demo-owner', 'example-001', 2)
        repeated = create_job(pool, 'demo-owner', 'example-001', 2)
        assert first == repeated
        assert create_job(pool, 'demo-owner', 'example-001', 3) is None
        print({'pages': first[1], 'same_result': first == repeated, 'conflict_rejected': True})
