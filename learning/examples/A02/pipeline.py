"""Real SQLite in-memory transactions and backup, not a PostgreSQL job runner."""
import hashlib
import json
import sqlite3


def connect():
    db = sqlite3.connect(':memory:')
    db.executescript('''
        CREATE TABLE target(id TEXT PRIMARY KEY, amount INTEGER NOT NULL CHECK(amount >= 0));
        CREATE TABLE manifest(source TEXT PRIMARY KEY, digest TEXT NOT NULL, position INTEGER NOT NULL);
        CREATE TABLE stage(source TEXT, position INTEGER, raw TEXT NOT NULL, PRIMARY KEY(source, position));
        CREATE TABLE rejected(source TEXT, position INTEGER, reason TEXT NOT NULL, PRIMARY KEY(source, position));
    ''')
    return db


def fingerprint(rows):
    raw = json.dumps(rows, ensure_ascii=False, sort_keys=True).encode('utf-8')
    return hashlib.sha256(raw).hexdigest()


def rejection(row):
    if not isinstance(row, dict) or set(row) != {'id','amount','schema_version'}:
        return 'unexpected-fields'
    if row['schema_version'] != 1 or type(row['schema_version']) is not int:
        return 'unknown-schema-version'
    if not isinstance(row['id'], str) or not row['id'] or len(row['id']) > 50:
        return 'invalid-id'
    if type(row['amount']) is not int or row['amount'] < 0:
        return 'invalid-amount'
    return None


def ingest(db, source, digest, rows, *, fail_after=None):
    if not isinstance(source, str) or not source or fingerprint(rows) != digest:
        raise ValueError('invalid source or fingerprint')
    with db:
        old = db.execute('SELECT digest,position FROM manifest WHERE source=?', (source,)).fetchone()
        if old and old[0] != digest:
            raise ValueError('source changed; use a new version, do not resume')
        if not old:
            db.execute('INSERT INTO manifest VALUES (?, ?, 0)', (source, digest))
        position = old[1] if old else 0
        for index, row in enumerate(rows[position:], start=position + 1):
            db.execute('INSERT INTO stage VALUES (?, ?, ?)',
                       (source, index, json.dumps(row, ensure_ascii=False, sort_keys=True)))
            reason = rejection(row)
            if reason is None:
                previous = db.execute('SELECT amount FROM target WHERE id=?', (row['id'],)).fetchone()
                if previous is None:
                    db.execute('INSERT INTO target VALUES (?, ?)', (row['id'], row['amount']))
                elif previous[0] != row['amount']:
                    reason = 'same-id-different-amount'
            if reason:
                db.execute('INSERT INTO rejected VALUES (?, ?, ?)', (source, index, reason))
            db.execute('UPDATE manifest SET position=? WHERE source=?', (index, source))
            if fail_after == index:
                raise RuntimeError('injected failure before commit')


def report(db):
    count, amount = db.execute('SELECT COUNT(*),COALESCE(SUM(amount),0) FROM target').fetchone()
    return {'rows':count, 'sum':amount,
            'rejected':db.execute('SELECT COUNT(*) FROM rejected').fetchone()[0],
            'staged':db.execute('SELECT COUNT(*) FROM stage').fetchone()[0],
            'checkpoint':db.execute('SELECT COALESCE(SUM(position),0) FROM manifest').fetchone()[0]}


def snapshot(db):
    backup = sqlite3.connect(':memory:')
    db.backup(backup)
    return backup


def restore(backup):
    restored = sqlite3.connect(':memory:')
    backup.backup(restored)
    return restored


if __name__ == '__main__':
    from contextlib import closing
    rows = ({'id':'a','amount':10,'schema_version':1},
            {'id':'b','amount':-2,'schema_version':1},
            {'id':'a','amount':10,'schema_version':1})
    with closing(connect()) as db:
        try:
            ingest(db, 'batch-1', fingerprint(rows), rows, fail_after=1)
        except RuntimeError:
            print('after interruption:', report(db))
        ingest(db, 'batch-1', fingerprint(rows), rows)
        ingest(db, 'batch-1', fingerprint(rows), rows)
        print('after replay:', report(db))
        with closing(snapshot(db)) as backup, closing(restore(backup)) as restored:
            print('restore matches:', report(db) == report(restored))
    print('sqlite_only=True; real_postgresql=False; all_storage_temporary=True')
