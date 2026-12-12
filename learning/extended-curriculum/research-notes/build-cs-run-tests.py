"""Run only the seven new teacher-owned Python fixture suites."""
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
CODES = ("COMP", "PLT", "DIST", "INFO", "PAR", "ARCH", "REV")

def suite():
    result = unittest.TestSuite()
    for code in CODES:
        folder = ROOT / "courses" / code / "examples"
        sys.path.insert(0, str(folder))
        result.addTests(unittest.TestLoader().discover(str(folder), pattern="test_*.py"))
    return result

if __name__ == "__main__":
    outcome = unittest.TextTestRunner(verbosity=2).run(suite())
    raise SystemExit(0 if outcome.wasSuccessful() else 1)
