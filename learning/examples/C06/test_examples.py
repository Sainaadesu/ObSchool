import unittest
from pathlib import Path
import subprocess
import sys
import json
from report import grouped
from stats import describe, probability


class DataTests(unittest.TestCase):
    def test_statistics(self):
        self.assertEqual(describe((2, 3, 3, 4, 38)), {"count": 5, "mean": 10, "median": 3, "range": 36})
        self.assertEqual(describe((3,))["range"], 0)
        with self.assertRaises(ValueError):
            describe(())

    def test_probability(self):
        self.assertEqual(probability(2, 4), 0.5)
        for successes, trials in [(0, 0), (5, 4), (-1, 3), (True, 2)]:
            with self.subTest(successes=successes), self.assertRaises(ValueError):
                probability(successes, trials)

    def test_group_and_failures(self):
        self.assertEqual(grouped("shelf,copies\nA,2\nA,3\nB,1\n"), {"A": 5, "B": 1})
        for source in ["", "shelf,copies\n", "shelf,copies\nA,-1\n", "shelf,copies\nA,x\n"]:
            with self.subTest(source=source), self.assertRaises(ValueError):
                grouped(source)

    def test_malformed_rows_rejected(self):
        for source in ["shelf,copies\n,2\n", "shelf,copies\nA\n", "shelf,copies\nA,2,3\n"]:
            with self.subTest(source=source), self.assertRaises(ValueError):
                grouped(source)

    def test_cli_report_is_repeatable_and_has_defined_units(self):
        script = Path(__file__).with_name("report.py")
        first = subprocess.run([sys.executable, "-X", "utf8", str(script)], capture_output=True, text=True, encoding="utf-8", check=True)
        second = subprocess.run([sys.executable, "-X", "utf8", str(script)], capture_output=True, text=True, encoding="utf-8", check=True)
        self.assertEqual(first.stdout, second.stdout)
        self.assertEqual(json.loads(first.stdout.splitlines()[0]), {"A": 5, "B": 1})
        self.assertIn("One # = one copy", first.stdout)
        self.assertIn("no model trained", first.stdout)
        self.assertRegex(first.stdout, r"sha256=[0-9a-f]{64}")

    def test_statistics_cli_labels_distinguish_conditioning(self):
        result = subprocess.run([sys.executable, str(Path(__file__).with_name("stats.py"))], capture_output=True, text=True, check=True)
        self.assertIn("P(late)=0.30", result.stdout)
        self.assertIn("P(late | rainy)=0.50", result.stdout)


if __name__ == "__main__":
    unittest.main()
