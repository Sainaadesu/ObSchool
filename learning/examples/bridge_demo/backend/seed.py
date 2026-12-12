"""Seed two synthetic users once; do not reset any existing data."""
import os
import sys

import psycopg

from domain import token_digest
from storage import training_dsn


def seed(dsn, first, second, renew=False):
    digests = (token_digest(first), token_digest(second))
    if None in digests or first == second:
        raise ValueError('two distinct random URL-safe tokens of 32..128 characters required')
    with psycopg.connect(training_dsn(dsn)) as conn:
        if renew:
            existing = conn.execute("SELECT id FROM bridge_demo.users WHERE id IN ('demo-a','demo-b') ORDER BY id").fetchall()
            if existing != [('demo-a',), ('demo-b',)]:
                raise ValueError('Renew only the two existing synthetic demo identities')
            conn.execute("UPDATE bridge_demo.sessions SET revoked_at=clock_timestamp() WHERE owner_id IN ('demo-a','demo-b') AND revoked_at IS NULL")
        elif conn.execute('SELECT EXISTS(SELECT 1 FROM bridge_demo.users)').fetchone()[0]:
            raise ValueError('Seed only a new empty teaching schema; do not reset data')
        for owner, label, color, digest in zip(('demo-a', 'demo-b'), ('Туяа', 'Бат'), ('amber', 'blue'), digests):
            if not renew:
                conn.execute('INSERT INTO bridge_demo.users(id,label) VALUES(%s,%s)', (owner, label))
                conn.execute('INSERT INTO bridge_demo.preferences(owner_id,color) VALUES(%s,%s)', (owner, color))
            conn.execute("INSERT INTO bridge_demo.sessions(token_hash,owner_id,expires_at) VALUES(%s,%s,clock_timestamp()+interval '1 hour')", (digest, owner))


def main(renew=False):
    names = ('BRIDGE_DB_URL', 'BRIDGE_TOKEN_A', 'BRIDGE_TOKEN_B')
    values = tuple(os.environ.get(name, '') for name in names)
    if not all(values):
        raise ValueError('Set BRIDGE_DB_URL and two temporary demo token environment variables')
    seed(*values, renew=renew)
    print('Prepared two synthetic sessions; preferences preserved; tokens were not printed')


if __name__ == '__main__':
    main(renew=sys.argv[1:] == ['--renew'])
