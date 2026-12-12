"""One seat and durable replay, on an explicitly isolated training database."""
from dataclasses import dataclass
import re
from time import sleep as real_sleep

import psycopg
from psycopg.conninfo import conninfo_to_dict


@dataclass(frozen=True)
class Request:
    tenant: str
    user: str
    key: str
    event: str
    quantity: int = 1

    def __post_init__(self):
        for value in (self.tenant, self.user, self.key, self.event):
            if not isinstance(value, str) or not re.fullmatch(r'[a-z0-9-]{1,64}', value):
                raise ValueError('Identifiers must contain 1..64 lowercase letters, digits, or hyphens')
        if type(self.quantity) is not int or not 1 <= self.quantity <= 3:
            raise ValueError('Quantity must be an integer from 1 to 3')


@dataclass(frozen=True)
class Receipt:
    event: str
    quantity: int
    result: str
    remaining_at_decision: int


class Conflict(ValueError):
    """The same scoped request key was reused for a different payload."""


class UnknownEvent(ValueError):
    """The requested event does not exist in this tenant."""


def training_config(dsn):
    try:
        fields = conninfo_to_dict(dsn)
    except (psycopg.Error, TypeError) as error:
        raise ValueError('Invalid training connection settings') from error
    expected = {'host': '127.0.0.1', 'port': '55457', 'dbname': 'course_a01_quality', 'user': 'a01_student'}
    if fields != expected:
        raise ValueError('Use only the explicit A01 loopback training host, port, database and limited role')
    return dict(fields)


def connect_training(dsn, *, connect=psycopg.connect):
    return connect(**training_config(dsn), hostaddr='127.0.0.1', sslmode='disable', autocommit=True, connect_timeout=3,
                   options='-c statement_timeout=5000 -c lock_timeout=4000 -c idle_in_transaction_session_timeout=10000',
                   application_name='a01-quality-bridge')


def run_transaction(dsn, operation, *, attempts=3, isolation='READ COMMITTED',
                    connect=psycopg.connect, sleep=real_sleep, on_retry=None):
    """Retry the entire callback; never just the failed SQL on an aborted tx."""
    training_config(dsn)
    levels = {'READ COMMITTED': psycopg.IsolationLevel.READ_COMMITTED,
              'SERIALIZABLE': psycopg.IsolationLevel.SERIALIZABLE}
    if type(attempts) is not int or not 1 <= attempts <= 4 or isolation not in levels:
        raise ValueError('Use 1..4 attempts and an explicitly supported isolation level')
    for attempt in range(1, attempts + 1):
        try:
            with connect_training(dsn, connect=connect) as conn:
                conn.isolation_level = levels[isolation]
                with conn.transaction():
                    return operation(conn)
        except (psycopg.errors.SerializationFailure, psycopg.errors.DeadlockDetected) as error:
            if attempt == attempts:
                raise
            if on_retry is not None:
                on_retry(attempt, error.sqlstate)
            sleep(0.01 * 2 ** (attempt - 1))


def _reserve(conn, request):
    exists = conn.execute('SELECT 1 FROM a01_bridge.events WHERE tenant=%s AND event_id=%s',
                          (request.tenant, request.event)).fetchone()
    if exists is None:
        raise UnknownEvent('Event does not exist in this tenant')
    scope = (request.tenant, request.user, request.key)
    claimed = conn.execute('''INSERT INTO a01_bridge.receipts
        (tenant,user_id,request_key,event_id,quantity,result) VALUES(%s,%s,%s,%s,%s,'pending')
        ON CONFLICT(tenant,user_id,request_key) DO NOTHING RETURNING request_key''',
        (*scope, request.event, request.quantity)).fetchone()
    # Unique-key conflict waits for the first transaction. This new READ COMMITTED
    # statement then sees its committed receipt, including the original outcome.
    row = conn.execute('''SELECT event_id,quantity,result,remaining_at_decision
        FROM a01_bridge.receipts WHERE tenant=%s AND user_id=%s AND request_key=%s FOR UPDATE''', scope).fetchone()
    if (row[0], row[1]) != (request.event, request.quantity):
        raise Conflict('Scoped request key already has a different event or quantity')
    if claimed is None:
        return Receipt(*row)
    updated = conn.execute('''UPDATE a01_bridge.events SET remaining=remaining-%s
        WHERE tenant=%s AND event_id=%s AND remaining >= %s RETURNING remaining''',
        (request.quantity, request.tenant, request.event, request.quantity)).fetchone()
    if updated is None:
        remaining = conn.execute('SELECT remaining FROM a01_bridge.events WHERE tenant=%s AND event_id=%s',
                                 (request.tenant, request.event)).fetchone()[0]
        receipt = Receipt(request.event, request.quantity, 'sold_out', remaining)
    else:
        receipt = Receipt(request.event, request.quantity, 'confirmed', updated[0])
    conn.execute('''UPDATE a01_bridge.receipts SET result=%s,remaining_at_decision=%s
        WHERE tenant=%s AND user_id=%s AND request_key=%s''',
        (receipt.result, receipt.remaining_at_decision, *scope))
    return receipt


def reserve(dsn, request):
    if not isinstance(request, Request):
        raise ValueError('Use a validated Request')
    return run_transaction(dsn, lambda conn: _reserve(conn, request))
