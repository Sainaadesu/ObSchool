import unittest
from pathlib import Path
import subprocess
import sys
from catalog import parse_stock
from fees import late_fee, total_fees


class FeeTests(unittest.TestCase):
    def test_normal_and_boundary(self):
        self.assertEqual([late_fee(n) for n in [0, 2, 3, 5]], [0, 0, 100, 300])

    def test_empty(self):
        self.assertEqual(total_fees([]), 0)

    def test_total_multiple_books(self):
        self.assertEqual(total_fees([0, 2, 3, 5]), 400)

    def test_invalid_types_and_negative(self):
        for value in [-1, 1.5, "3", True]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                late_fee(value)


class CatalogTests(unittest.TestCase):
    def test_unicode_quoted_csv(self):
        self.assertEqual(parse_stock('book,count\n"Монгол, түүх",2\n'), {"Монгол, түүх": 2})

    def test_empty_table(self):
        self.assertEqual(parse_stock("book,count\n"), {})

    def test_invalid_csv(self):
        for text in ["", "book,count\na,2\na,3\n", "book,count\na,-2\n", "book,count\na,x\n", "book,count\na\n", "book,count\na,2,3\n"]:
            with self.subTest(text=text), self.assertRaises(ValueError):
                parse_stock(text)


class CliTests(unittest.TestCase):
    def test_importing_cli_does_not_parse_test_runner_arguments(self):
        from importlib import import_module
        from unittest.mock import patch
        with patch.object(sys, "argv", ["runner", "--not-a-course-option"]):
            module = import_module("cli")
        self.assertTrue(callable(module.main))

    def test_valid_verbose_and_invalid_arguments(self):
        script = Path(__file__).with_name("cli.py")
        result = subprocess.run([sys.executable, str(script), "5", "--verbose"], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout.strip(), "300")
        self.assertIn("fee calculation started", result.stderr)
        for arguments in [[], ["-1"], ["x"], ["2.5"], ["3", "extra"]]:
            with self.subTest(arguments=arguments):
                result = subprocess.run([sys.executable, str(script), *arguments], capture_output=True, text=True, encoding="utf-8")
                self.assertEqual(result.returncode, 2)
                self.assertEqual(result.stdout, "")
                self.assertIn("usage:", result.stderr)

    def test_worked_examples_cli(self):
        folder = Path(__file__).parent
        fees = subprocess.run([sys.executable, str(folder / "fees.py")], capture_output=True, text=True, check=True)
        self.assertEqual(fees.stdout.splitlines(), ["[0, 0, 100, 300]", "total=400"])
        catalog = subprocess.run([sys.executable, "-X", "utf8", str(folder / "catalog.py")], capture_output=True, text=True, encoding="utf-8", check=True)
        import json
        lines = catalog.stdout.splitlines()
        self.assertEqual(json.loads(lines[0]), {"Монгол, түүх": 2, "Өгүүллэг": 0})
        self.assertEqual(lines[1], "original=0; revised=1")


if __name__ == "__main__":
    unittest.main()
