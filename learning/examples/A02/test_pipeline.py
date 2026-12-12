import sqlite3
import unittest
import contextlib
import io
import runpy
from pathlib import Path
from pipeline import connect, ingest, snapshot, restore, report, fingerprint


ROWS = ({'id':'a','amount':10,'schema_version':1},
        {'id':'b','amount':-2,'schema_version':1},
        {'id':'a','amount':10,'schema_version':1})


class PipelineTests(unittest.TestCase):
    def setUp(self):
        self.db = connect()
        self.addCleanup(self.db.close)

    def test_valid_bad_duplicate_and_replay(self):
        digest = fingerprint(ROWS)
        ingest(self.db, 'f1', digest, ROWS)
        first = report(self.db)
        ingest(self.db, 'f1', digest, ROWS)
        self.assertEqual(first, report(self.db))
        self.assertEqual(first, {'rows':1,'sum':10,'rejected':1,'staged':3,'checkpoint':3})

    def test_interruption_rolls_back_target_and_checkpoint(self):
        with self.assertRaises(RuntimeError):
            ingest(self.db, 'f1', fingerprint(ROWS), ROWS, fail_after=1)
        self.assertEqual(report(self.db)['rows'], 0)
        self.assertEqual(report(self.db)['checkpoint'], 0)
        ingest(self.db, 'f1', fingerprint(ROWS), ROWS)
        self.assertEqual(report(self.db)['sum'], 10)

    def test_changed_input_cannot_resume_under_same_id(self):
        ingest(self.db, 'f1', fingerprint(ROWS), ROWS)
        changed = ({'id':'a','amount':100,'schema_version':1},)
        with self.assertRaises(ValueError):
            ingest(self.db, 'f1', fingerprint(changed), changed)
        self.assertEqual(report(self.db)['sum'], 10)

    def test_unknown_version_and_conflicting_duplicate_visible(self):
        rows = ({'id':'x','amount':2,'schema_version':2},
                {'id':'a','amount':10,'schema_version':1},
                {'id':'a','amount':99,'schema_version':1})
        ingest(self.db, 'f', fingerprint(rows), rows)
        self.assertEqual(report(self.db)['rejected'], 2)

    def test_bad_field_and_empty(self):
        rows = ({'id':'','amount':True,'schema_version':1},
                {'id':'x' * 51,'amount':2,'schema_version':1},
                {'id':False,'amount':2,'schema_version':1},
                {'id':'x','amount':True,'schema_version':1},
                {'id':'x','amount':2,'schema_version':True}, ['wrong'], {'unexpected':'x'})
        ingest(self.db, 'bad', fingerprint(rows), rows)
        self.assertEqual(report(self.db)['rejected'], 7)
        empty = connect()
        self.addCleanup(empty.close)
        ingest(empty, 'empty', fingerprint(()), ())
        self.assertEqual(report(empty)['rows'], 0)

    def test_wrong_digest_does_not_write(self):
        with self.assertRaises(ValueError):
            ingest(self.db, 'bad', 'not-the-digest', ROWS)
        self.assertEqual(report(self.db)['staged'], 0)

    def test_pipeline_cli_demonstrates_rollback_replay_restore(self):
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            runpy.run_path(str(Path(__file__).with_name('pipeline.py')), run_name='__main__')
        self.assertIn('restore matches: True', output.getvalue())
        self.assertIn('real_postgresql=False', output.getvalue())

    def test_restore_is_separate_and_preserves_constraints(self):
        ingest(self.db, 'f1', fingerprint(ROWS), ROWS)
        backup = snapshot(self.db)
        self.addCleanup(backup.close)
        restored = restore(backup)
        self.addCleanup(restored.close)
        self.assertEqual(report(restored), report(self.db))
        with self.assertRaises(sqlite3.IntegrityError):
            restored.execute('INSERT INTO target VALUES (?, ?)', ('a', 1))


if __name__ == '__main__':
    unittest.main()
