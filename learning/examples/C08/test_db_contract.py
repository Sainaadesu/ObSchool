"""Driver-contract checks; real PostgreSQL rollback lives in test_db.py."""
import runpy
from pathlib import Path
from unittest.mock import MagicMock, patch

import pytest

from db_demo import create_job


def make_pool(rows):
    conn = MagicMock()
    conn.execute.return_value.fetchone.side_effect = rows
    pool = MagicMock()
    pool.connection.return_value.__enter__.return_value = conn
    return pool, conn


@pytest.mark.parametrize('result', [(7, 2), None])
def test_create_job_binds_values_and_returns_driver_result(result):
    pool, conn = make_pool([result])
    owner = "owner'); DROP TABLE print_jobs; --"
    assert create_job(pool, owner, 'request-1', 2) == result
    sql, params = conn.execute.call_args.args
    assert params == (owner, 'request-1', 2)
    assert owner not in sql
    assert sql.count('%s') == 3
    conn.transaction.assert_called_once_with()
    conn.transaction.return_value.__exit__.assert_called_once_with(None, None, None)


def test_driver_failure_reaches_transaction_exit_and_caller():
    pool, conn = make_pool([])
    failure = RuntimeError('database unavailable')
    conn.execute.side_effect = failure
    with pytest.raises(RuntimeError, match='database unavailable'):
        create_job(pool, 'owner', 'request-1', 2)
    error_type, error, _ = conn.transaction.return_value.__exit__.call_args.args
    assert error_type is RuntimeError
    assert error is failure


def run_demo(pool):
    factory = MagicMock()
    factory.return_value.__enter__.return_value = pool
    with patch.dict('os.environ', {'COURSE_C08_DB_URL': 'postgresql://fixture/course_c08'}):
        with patch('psycopg_pool.ConnectionPool', factory):
            runpy.run_path(str(Path(__file__).with_name('db_demo.py')), run_name='__main__')
    return factory


def test_cli_reports_replay_and_conflict(capsys):
    pool, conn = make_pool([('course_c08',), (7, 2), (7, 2), None])
    factory = run_demo(pool)
    assert "'same_result': True" in capsys.readouterr().out
    assert conn.execute.call_count == 4
    factory.assert_called_once_with('postgresql://fixture/course_c08', min_size=1,
                                    max_size=2, kwargs={'autocommit': True}, timeout=5)


def test_cli_rejects_wrong_database_before_writing():
    pool, conn = make_pool([('unrelated_database',)])
    with pytest.raises(AssertionError):
        run_demo(pool)
    conn.execute.assert_called_once_with('SELECT current_database()')
