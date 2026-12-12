"""Intentionally forced schedules. Synthetic fixtures, not a learner's capstone."""
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from booking_db import Request, _reserve, connect_training, run_transaction


def bad_race(dsn):
    barrier = Barrier(2)

    def worker(user):
        with connect_training(dsn) as conn:
            with conn.transaction():
                pid = conn.info.backend_pid
                old = conn.execute("SELECT remaining FROM a01_bridge.events WHERE tenant='school-a' AND event_id='bad'").fetchone()[0]
                barrier.wait(timeout=5)
                # Deliberate bug: overwrite with the value derived before waiting.
                conn.execute("UPDATE a01_bridge.events SET remaining=%s WHERE tenant='school-a' AND event_id='bad'", (old - 1,))
                conn.execute('INSERT INTO a01_bridge.bad_confirmations VALUES(%s)', (user,))
                return old, pid

    with ThreadPoolExecutor(max_workers=2) as pool:
        observed = list(pool.map(worker, ('reader-a', 'reader-b')))
    with connect_training(dsn) as conn:
        remaining = conn.execute("SELECT remaining FROM a01_bridge.events WHERE tenant='school-a' AND event_id='bad'").fetchone()[0]
        confirmations = conn.execute('SELECT count(*) FROM a01_bridge.bad_confirmations').fetchone()[0]
    return {'read_values': [value for value, _ in observed],
            'backend_pids': [pid for _, pid in observed], 'remaining': remaining, 'confirmations': confirmations}


def retry_counter_race(dsn):
    barrier = Barrier(2)

    def worker(_):
        reads, pids, retries = [], [], []

        def operation(conn):
            pids.append(conn.info.backend_pid)
            old = conn.execute('SELECT value FROM a01_bridge.counter WHERE id=1').fetchone()[0]
            reads.append(old)
            if len(reads) == 1:
                barrier.wait(timeout=5)
            conn.execute('UPDATE a01_bridge.counter SET value=%s WHERE id=1', (old + 1,))
            return old + 1

        value = run_transaction(dsn, operation, isolation='SERIALIZABLE',
                                on_retry=lambda attempt, code: retries.append((attempt, code)))
        return value, tuple(reads), tuple(pids), tuple(retries)

    with ThreadPoolExecutor(max_workers=2) as pool:
        observed = list(pool.map(worker, range(2)))
    with connect_training(dsn) as conn:
        final = conn.execute('SELECT value FROM a01_bridge.counter WHERE id=1').fetchone()[0]
    return {'final_value': final, 'results': [item[0] for item in observed],
            'read_values': [x for item in observed for x in item[1]],
            'backend_pids': [x for item in observed for x in item[2]],
            'retries': [x for item in observed for x in item[3]]}


def good_race(dsn, *, same_key=False):
    barrier = Barrier(2)

    def worker(user):
        request = Request('school-a', user, 'key-a', 'talk')

        def operation(conn):
            # Both independent connections have begun before either claims a key.
            barrier.wait(timeout=5)
            return _reserve(conn, request), conn.info.backend_pid

        return run_transaction(dsn, operation)

    users = ('reader-a', 'reader-a') if same_key else ('reader-a', 'reader-b')
    with ThreadPoolExecutor(max_workers=2) as pool:
        observed = list(pool.map(worker, users))
    return {'results': [receipt.result for receipt, _ in observed],
            'receipts': [receipt.__dict__ for receipt, _ in observed],
            'backend_pids': [pid for _, pid in observed]}


def deadlock_race(dsn):
    barrier = Barrier(2)

    def worker(order):
        pids, retries = [], []

        def operation(conn):
            pids.append(conn.info.backend_pid)
            conn.execute('SELECT id FROM a01_bridge.counter WHERE id=%s FOR UPDATE', (order[0],))
            if len(pids) == 1:
                barrier.wait(timeout=5)
            conn.execute('SELECT id FROM a01_bridge.counter WHERE id=%s FOR UPDATE', (order[1],))
            conn.execute('UPDATE a01_bridge.counter SET value=value+1')

        run_transaction(dsn, operation, on_retry=lambda attempt, code: retries.append((attempt, code)))
        return tuple(pids), tuple(retries)

    with ThreadPoolExecutor(max_workers=2) as pool:
        observed = list(pool.map(worker, ((1, 2), (2, 1))))
    with connect_training(dsn) as conn:
        final = [row[0] for row in conn.execute('SELECT value FROM a01_bridge.counter ORDER BY id')]
    return {'final_values': final, 'backend_pids': [x for item in observed for x in item[0]],
            'retries': [x for item in observed for x in item[1]]}
