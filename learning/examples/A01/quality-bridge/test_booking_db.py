"""Unit tests: boundaries and complete-transaction retry, without a server."""
from contextlib import contextmanager
import unittest

import psycopg

from booking_db import Request, training_config, run_transaction, reserve


DSN = 'host=127.0.0.1 port=55457 dbname=course_a01_quality user=a01_student'


class Boundaries(unittest.TestCase):
    def test_scope_and_quantity_validation(self):
        self.assertEqual(Request('school-a', 'reader-a', 'key-1', 'talk', 1).quantity, 1)
        for value in ('', 'has space', 'x' * 65, 7, None):
            with self.subTest(value=value), self.assertRaises(ValueError):
                Request('school-a', 'reader-a', value, 'talk', 1)
        for value in (True, 0, 4, 1.0, '1'):
            with self.subTest(value=value), self.assertRaises(ValueError):
                Request('school-a', 'reader-a', 'key', 'talk', value)

    def test_only_explicit_own_training_connection(self):
        self.assertEqual(training_config(DSN)['port'], '55457')
        for dsn in ('', "host='", DSN.replace('55457', '5432'), DSN.replace('127.0.0.1', 'localhost'),
                    DSN.replace('course_a01_quality', 'postgres'), DSN.replace('a01_student', 'postgres'),
                    DSN + ' options=-csearch_path=public', DSN + ' service=other', DSN + ' password=secret'):
            with self.subTest(dsn=dsn), self.assertRaises(ValueError):
                training_config(dsn)

    def test_unvalidated_request_is_rejected_before_database_access(self):
        with self.assertRaises(ValueError):
            reserve(DSN, {'tenant': 'school-a'})


class FakeConnection:
    def __init__(self, number):
        self.number = number
        self.events = []

    def __enter__(self):
        self.events.append('open')
        return self

    def __exit__(self, kind, value, traceback):
        self.events.append('close')

    @contextmanager
    def transaction(self):
        self.events.append('begin')
        try:
            yield
        except Exception:
            self.events.append('rollback')
            raise
        else:
            self.events.append('commit')


class Retry(unittest.TestCase):
    def test_retries_complete_work_on_new_connection_only_for_two_codes(self):
        for error_type in (psycopg.errors.SerializationFailure, psycopg.errors.DeadlockDetected):
            connections, calls, notices, delays = [], [], [], []

            def connect(**kwargs):
                conn = FakeConnection(len(connections) + 1)
                connections.append(conn)
                return conn

            def operation(conn):
                calls.append(('read-and-write', conn.number))
                if conn.number == 1:
                    raise error_type('synthetic transient failure')
                return 42

            actual = run_transaction(DSN, operation, connect=connect, sleep=delays.append,
                                     on_retry=lambda attempt, code: notices.append((attempt, code)))
            self.assertEqual(actual, 42)
            self.assertEqual(calls, [('read-and-write', 1), ('read-and-write', 2)])
            self.assertEqual(connections[0].events, ['open', 'begin', 'rollback', 'close'])
            self.assertEqual(connections[1].events, ['open', 'begin', 'commit', 'close'])
            self.assertEqual(notices, [(1, error_type.sqlstate)])
            self.assertEqual(delays, [0.01])

    def test_retry_exhaustion_and_non_retryable_errors_propagate(self):
        for error_type, expected in ((psycopg.errors.SerializationFailure, 3),
                                     (psycopg.errors.UniqueViolation, 1),
                                     (psycopg.OperationalError, 1), (ValueError, 1)):
            connections = []

            def connect(**kwargs):
                conn = FakeConnection(len(connections) + 1)
                connections.append(conn)
                return conn

            def fail(conn):
                raise error_type('synthetic')

            with self.assertRaises(error_type):
                run_transaction(DSN, fail, connect=connect, sleep=lambda _: None)
            self.assertEqual(len(connections), expected)

    def test_retry_budget_and_isolation_validate_before_connection(self):
        for attempts in (0, 5, True, 1.5):
            with self.assertRaises(ValueError):
                run_transaction(DSN, lambda _: None, attempts=attempts)
        with self.assertRaises(ValueError):
            run_transaction(DSN, lambda _: None, isolation='invented')


if __name__ == '__main__':
    unittest.main()
