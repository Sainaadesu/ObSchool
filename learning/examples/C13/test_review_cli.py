import contextlib
import io
from pathlib import Path
import runpy
import unittest


class ReviewCliTests(unittest.TestCase):
    def test_demo_does_not_claim_real_review(self):
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            runpy.run_path(str(Path(__file__).with_name('review_case.py')), run_name='__main__')
        self.assertIn("'failure'", output.getvalue())
        self.assertIn('real_user_review=False', output.getvalue())


if __name__ == '__main__':
    unittest.main()
