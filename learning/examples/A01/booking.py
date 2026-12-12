"""Deterministic schedule simulation; NOT a thread-safe service or real DB."""
from dataclasses import dataclass
from itertools import groupby


@dataclass(frozen=True)
class State:
    remaining: int
    receipts: tuple = ()


def reserve(state, user, key):
    if type(state.remaining) is not int or state.remaining < 0:
        raise ValueError('remaining must be a nonnegative integer')
    if not isinstance(user, str) or not user.strip() or len(user) > 64:
        raise ValueError('invalid user')
    if not isinstance(key, str) or not key.strip() or len(key) > 64:
        raise ValueError('invalid state, user, or idempotency key')
    previous = next((row for row in state.receipts if row[0] == key), None)
    if previous is not None:
        if previous[1] != user:
            raise ValueError('same key, different payload')
        return state, previous[2]
    outcome = 'confirmed' if state.remaining > 0 else 'sold-out'
    after = State(state.remaining - (outcome == 'confirmed'),
                  state.receipts + ((key, user, outcome),))
    return after, outcome


def interleaving():
    """A reads 1; B reads 1; A writes 0; B writes 0. Two claims, one seat."""
    initial = 1
    a_read, b_read = initial, initial
    a_write, b_write = a_read - 1, b_read - 1
    return b_write, int(a_write == 0) + int(b_write == 0)


def cache_key(tenant, version, query):
    return tenant, version, query


def report_counts(rows, queries):
    scanned = tuple(sum(amount for tenant, amount in rows if tenant == query) for query in queries)
    totals = {tenant:sum(amount for _, amount in values)
              for tenant, values in groupby(sorted(rows), key=lambda row:row[0])}
    grouped = tuple(totals.get(query, 0) for query in queries)
    return scanned, grouped, len(rows) * len(queries), len(rows) + len(queries)


if __name__ == '__main__':
    after, result = reserve(State(1), 'u1', 'k1')
    print('unsafe remaining, confirmations:', interleaving())
    print('sequential:', result, reserve(after, 'u1', 'k1')[1], 'remaining:', after.remaining)
    rows = tuple((f't{i % 10}', 1) for i in range(100))
    scan, grouped, before, after_count = report_counts(rows, tuple(f't{i % 10}' for i in range(20)))
    print('equal:', scan == grouped, 'row visits before/after:', before, after_count)
    print('simulation_only=True; real_db_concurrency=False')
