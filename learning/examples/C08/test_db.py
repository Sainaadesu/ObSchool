"""Opt-in real PostgreSQL rollback: no result claimed when COURSE_C08_DB_URL is absent."""
import os
import uuid
import psycopg
import pytest


def test_failed_second_insert_rolls_back_first():
    url = os.environ.get('COURSE_C08_DB_URL')
    if not url:
        pytest.skip('Set COURSE_C08_DB_URL only for isolated course_c08 database')
    key = uuid.uuid4().hex
    with psycopg.connect(url, autocommit=True) as conn:
        assert conn.execute('SELECT current_database()').fetchone()[0] == 'course_c08'
        with pytest.raises(psycopg.errors.CheckViolation):
            with conn.transaction():
                conn.execute('INSERT INTO print_jobs(owner_id,request_key,pages) VALUES(%s,%s,%s)', ('rollback-demo', key, 2))
                conn.execute('INSERT INTO print_jobs(owner_id,request_key,pages) VALUES(%s,%s,%s)', ('rollback-demo', key + '-bad', 0))
        assert conn.execute('SELECT count(*) FROM print_jobs WHERE request_key=%s', (key,)).fetchone()[0] == 0
