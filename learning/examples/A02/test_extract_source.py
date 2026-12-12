import unittest
import tempfile
import contextlib
import io
import runpy
from pathlib import Path
from extract_source import read_source
from pipeline import connect, fingerprint, ingest, report


class ExtractionTests(unittest.TestCase):
    def test_csv_fixture_to_staging_target_and_rejection(self):
        rows = read_source(Path(__file__).with_name('source.csv'))
        self.assertEqual(len(rows), 3)
        db = connect()
        self.addCleanup(db.close)
        ingest(db, 'csv-1', fingerprint(rows), rows)
        self.assertEqual(report(db)['staged'], 3)
        self.assertEqual(report(db)['sum'], 10)
        self.assertEqual(report(db)['rejected'], 1)

    def test_missing_file_is_not_empty_success(self):
        with self.assertRaises(FileNotFoundError):
            read_source(Path(__file__).with_name('does-not-exist.csv'))

    def test_invalid_header_and_bad_amount_are_distinct_failures(self):
        with tempfile.TemporaryDirectory() as folder:
            source = Path(folder) / 'source.csv'
            source.write_text('id,total\na,10\n', encoding='utf-8')
            with self.assertRaises(ValueError):
                read_source(source)
            source.write_text('id,amount,schema_version\na,hello,1\nb,,1\nc,1,1,extra\n', encoding='utf-8')
            rows = read_source(source)
            db = connect()
            self.addCleanup(db.close)
            ingest(db, 'bad-csv', fingerprint(rows), rows)
            self.assertEqual(report(db)['rejected'], 3)

    def test_extraction_cli_reports_real_fixture_flow(self):
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            runpy.run_path(str(Path(__file__).with_name('extract_source.py')), run_name='__main__')
        self.assertIn("'staged': 3", output.getvalue())


if __name__ == '__main__':
    unittest.main()
