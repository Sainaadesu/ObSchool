from pathlib import Path
from contextlib import closing
import sqlite3
import subprocess
import sys

def handle(db_path, key, amount, fault):
    if not isinstance(key, str) or not key or len(key) > 80 or type(amount) is not int or not 0 < amount <= 10000:
        raise ValueError('invalid input')
    if fault not in ('none', 'before', 'after'):
        raise ValueError('invalid fault')
    con = sqlite3.connect(db_path, isolation_level=None, timeout=3)
    try:
        con.execute('PRAGMA foreign_keys=ON')
        con.execute('BEGIN IMMEDIATE')
        row = con.execute('SELECT amount FROM processed WHERE event_key=?', (key,)).fetchone()
        if row:
            if row[0] != amount:
                raise ValueError('conflicting payload')
            con.execute('COMMIT')
            return 'duplicate'
        con.execute('INSERT INTO processed(event_key,amount) VALUES(?,?)', (key, amount))
        con.execute('INSERT INTO ledger(event_key,amount) VALUES(?,?)', (key, amount))
        if fault == 'before':
            raise RuntimeError('before commit fault')
        con.execute('COMMIT')
        if fault == 'after':
            raise TimeoutError('ack lost after commit')
        return 'applied'
    except Exception:
        if con.in_transaction:
            con.execute('ROLLBACK')
        raise
    finally:
        con.close()

def worker():
    try:
        print(handle(Path(sys.argv[2]), sys.argv[3], int(sys.argv[4]), sys.argv[5]))
    except TimeoutError as error:
        print(str(error)); return 3
    except RuntimeError as error:
        print(str(error)); return 2
    except ValueError as error:
        print(str(error)); return 4
    return 0

def experiment(folder):
    folder.mkdir(parents=False, exist_ok=False)
    db_path = folder / 'ledger.sqlite3'
    con = sqlite3.connect(db_path)
    try:
        con.execute('PRAGMA foreign_keys=ON')
        con.executescript('''
        CREATE TABLE processed(event_key TEXT PRIMARY KEY, amount INTEGER NOT NULL CHECK(amount>0));
        CREATE TABLE ledger(event_key TEXT PRIMARY KEY REFERENCES processed(event_key), amount INTEGER NOT NULL CHECK(amount>0));
        ''')
        con.commit()
    finally:
        con.close()

    for bad_key, bad_amount in ((123, 1), ('bool-input', True), ('float-input', 1.5)):
        try:
            handle(db_path, bad_key, bad_amount, 'none')
        except ValueError:
            pass
        else:
            raise AssertionError('invalid input must fail before effect')

    def invoke(key, amount, fault, expected_code, expected_text):
        result = subprocess.run(
            [sys.executable, str(Path(__file__).resolve()), 'worker', str(db_path), key, str(amount), fault],
            capture_output=True, text=True, timeout=10, check=False)
        assert result.returncode == expected_code, (result.returncode, result.stdout, result.stderr)
        assert result.stdout.strip() == expected_text, result.stdout

    invoke('credit-42', 250, 'before', 2, 'before commit fault')
    with closing(sqlite3.connect(db_path)) as check:
        assert check.execute('SELECT count(*) FROM ledger').fetchone()[0] == 0
        assert check.execute('SELECT count(*) FROM processed').fetchone()[0] == 0
    invoke('credit-42', 250, 'after', 3, 'ack lost after commit')
    invoke('credit-42', 250, 'none', 0, 'duplicate')
    invoke('credit-42', 251, 'none', 4, 'conflicting payload')
    invoke('credit-99', 75, 'none', 0, 'applied')
    with closing(sqlite3.connect(db_path)) as check:
        assert check.execute('SELECT event_key,amount FROM ledger ORDER BY event_key').fetchall() == [('credit-42', 250), ('credit-99', 75)]
        assert check.execute('SELECT sum(amount) FROM ledger').fetchone()[0] == 325
        assert check.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
        check.execute('PRAGMA foreign_keys=ON')
        try:
            check.execute('INSERT INTO ledger(event_key,amount) VALUES(?,?)', ('orphan', 1))
        except sqlite3.IntegrityError:
            check.rollback()
        else:
            raise AssertionError('orphan insert must fail')
        assert check.execute('SELECT sum(amount) FROM ledger').fetchone()[0] == 325
    backup_path = folder / 'backup.sqlite3'
    assert not backup_path.exists()
    with closing(sqlite3.connect(db_path)) as source, closing(sqlite3.connect(backup_path)) as target:
        source.backup(target)
    with closing(sqlite3.connect(backup_path)) as fresh:
        assert fresh.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
        assert fresh.execute('SELECT event_key,amount FROM ledger ORDER BY event_key').fetchall() == [('credit-42', 250), ('credit-99', 75)]
    print('PASS: separate-process retry, rollback, durable commit, conflict, FK and fresh backup content')
    print('Lab data retained at:', folder)

if __name__ == '__main__':
    if len(sys.argv) == 6 and sys.argv[1] == 'worker':
        raise SystemExit(worker())
    if len(sys.argv) != 2:
        raise SystemExit('Usage: python event_lab.py NEW-EMPTY-FOLDER')
    experiment(Path(sys.argv[1]).resolve())
