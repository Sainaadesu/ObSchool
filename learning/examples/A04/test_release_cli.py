import contextlib
import io
from pathlib import Path
import runpy
import unittest


class ReleaseCliTests(unittest.TestCase):
    def test_demo_labels_synthetic_statistics(self):
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            runpy.run_path(str(Path(__file__).with_name('release_gate.py')), run_name='__main__')
        self.assertIn('p95_ms: 1000', output.getvalue())
        self.assertIn('real_load=False', output.getvalue())


if __name__ == '__main__':
    unittest.main()
