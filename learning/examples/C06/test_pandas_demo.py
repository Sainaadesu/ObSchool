"""Тусгаарласан pandas орчинд ажиллуулах; стандарт сангийн тестээс тусдаа."""
import unittest
from pathlib import Path
import subprocess
import sys
import pandas as pd
from pandas.testing import assert_frame_equal
from pandas_demo import sample_tables, summarize


class PandasTests(unittest.TestCase):
    def test_summary_and_source_unchanged(self):
        raw, labels = sample_tables()
        original = raw.copy(deep=True)
        joined, summary = summarize(raw, labels)
        self.assertEqual(len(joined), 3)
        self.assertEqual(int(joined["copies"].isna().sum()), 1)
        self.assertEqual(dict(zip(summary["label"], summary["copies"])), {"Түүх": 2.0, "Уран зохиол": 3.0})
        self.assertEqual(joined["at"].dt.tz_convert("Asia/Ulaanbaatar").iloc[0].hour, 8)
        assert_frame_equal(raw, original)

    def test_bad_counts(self):
        raw, labels = sample_tables()
        for bad in ("x", "-1", "1.5"):
            revised = raw.assign(copies=[bad, "", "", "3"])
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                summarize(revised, labels)

    def test_missing_all_values_does_not_become_zero(self):
        raw, labels = sample_tables()
        _, summary = summarize(raw.assign(copies=""), labels)
        self.assertTrue(summary["copies"].isna().all())

    def test_invalid_keys_and_times(self):
        raw, labels = sample_tables()
        variants = (
            raw.iloc[:0],
            raw.drop(columns="copies"),
            raw.assign(id=[None, 2, 2, 3]),
            raw.assign(shelf=None),
            raw.assign(copies=["2", "1", "2", "3"]),
            raw.assign(shelf="unknown"),
            raw.assign(at="2026-11-01T00:00:00"),
        )
        for revised in variants:
            with self.subTest(rows=len(revised)), self.assertRaises(ValueError):
                summarize(revised, labels)
        with self.assertRaises(pd.errors.MergeError):
            summarize(raw, pd.concat([labels, labels.iloc[:1]], ignore_index=True))

    def test_cli_reports_missing_denominator_and_explicit_timezone(self):
        result = subprocess.run([sys.executable, "-X", "utf8", str(Path(__file__).with_name("pandas_demo.py"))], capture_output=True, text=True, encoding="utf-8", check=True)
        self.assertIn("missing=1; rows=3", result.stdout)
        self.assertIn("2026-11-01T08:00:00+08:00", result.stdout)


if __name__ == "__main__":
    unittest.main()
