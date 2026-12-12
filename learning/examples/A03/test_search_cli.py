import contextlib
import io
from pathlib import Path
import runpy
import unittest
from unittest.mock import patch


class SearchCliTests(unittest.TestCase):
    def test_default_dev_command(self):
        output = io.StringIO()
        with patch('sys.argv', ['search_eval.py']), contextlib.redirect_stdout(output):
            runpy.run_path(str(Path(__file__).with_name('search_eval.py')), run_name='__main__')
        self.assertIn('d1 ', output.getvalue())
        self.assertIn('live_api=False', output.getvalue())

    def test_heldout_requires_explicit_freeze_reminder(self):
        error = io.StringIO()
        with patch('sys.argv', ['search_eval.py','--split','heldout']), contextlib.redirect_stderr(error):
            with self.assertRaises(SystemExit) as result:
                runpy.run_path(str(Path(__file__).with_name('search_eval.py')), run_name='__main__')
        self.assertEqual(result.exception.code, 2)
        self.assertIn('freeze design first', error.getvalue())

    def test_regression_command(self):
        output = io.StringIO()
        with patch('sys.argv', ['search_eval.py','--split','regression']), contextlib.redirect_stdout(output):
            runpy.run_path(str(Path(__file__).with_name('search_eval.py')), run_name='__main__')
        self.assertIn('r1 ', output.getvalue())


if __name__ == '__main__':
    unittest.main()
