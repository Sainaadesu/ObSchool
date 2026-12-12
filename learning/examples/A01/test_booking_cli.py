import contextlib
import io
from pathlib import Path
import runpy
import unittest


class BookingCliTests(unittest.TestCase):
    def test_demo_exposes_unsafe_schedule_and_honest_runtime_limit(self):
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            runpy.run_path(str(Path(__file__).with_name('booking.py')), run_name='__main__')
        self.assertIn('unsafe remaining, confirmations: (0, 2)', output.getvalue())
        self.assertIn('real_db_concurrency=False', output.getvalue())


if __name__ == '__main__':
    unittest.main()
