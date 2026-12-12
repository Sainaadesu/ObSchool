import unittest
from unittest.mock import patch
from pathlib import Path
import subprocess
import sys
import os
from urllib.error import URLError
from diagnose import check
from local_http import local_server


class NetworkTests(unittest.TestCase):
    def test_binary_size_and_missing_path(self):
        from tempfile import TemporaryDirectory
        from resources import read_size
        with TemporaryDirectory(prefix="c04_test_") as temporary:
            path = Path(temporary) / "bytes.bin"
            path.write_bytes(b"\xff\x00")
            self.assertEqual(read_size(path), 2)
            with self.assertRaises(FileNotFoundError):
                read_size(path.with_name("missing.bin"))

    def test_actual_loopback_responses(self):
        with local_server() as base:
            self.assertEqual(check(base + "/ok"), "ok")
            self.assertEqual(check(base + "/missing"), "http:404")
            self.assertEqual(check(base + "/bad"), "invalid-data")
            self.assertEqual(check(base + "/slow", 0.05), "timeout")

    def test_local_examples_ignore_inherited_http_proxy(self):
        with patch.dict(os.environ, {"http_proxy": "http://127.0.0.1:9", "no_proxy": ""}):
            with patch("urllib.request._opener", None), local_server() as base:
                self.assertEqual(check(base + "/ok"), "ok")
                self.assertEqual(check(base + "/missing"), "http:404")
            for filename, expected in (("local_http.py", "status=200"), ("diagnose.py", "/ok: ok")):
                result = subprocess.run(
                    [sys.executable, "-X", "utf8", str(Path(__file__).with_name(filename))],
                    capture_output=True, text=True, encoding="utf-8", timeout=10, check=True,
                )
                self.assertIn(expected, result.stdout)

    def test_connection_and_wrapped_timeout_are_distinct(self):
        for error, expected in [(URLError("connection refused"), "connection"), (URLError(TimeoutError("deadline")), "timeout")]:
            with self.subTest(expected=expected), patch("diagnose.open_local", side_effect=error):
                self.assertEqual(check("http://127.0.0.1:1"), expected)

    def test_unexpected_programming_errors_propagate(self):
        with patch("diagnose.open_local", side_effect=RuntimeError("fixture bug")):
            with self.assertRaisesRegex(RuntimeError, "fixture bug"):
                check("http://127.0.0.1:1")

    def test_resource_and_http_cli(self):
        folder = Path(__file__).parent
        resources = subprocess.run([sys.executable, "-X", "utf8", str(folder / "resources.py")], capture_output=True, text=True, encoding="utf-8", check=True)
        self.assertIn("sizes=(4, 3); total=7", resources.stdout)
        self.assertIn("cleaned=True", resources.stdout)
        http = subprocess.run([sys.executable, "-X", "utf8", str(folder / "local_http.py")], capture_output=True, text=True, encoding="utf-8", check=True)
        self.assertIn("status=200; type=application/json", http.stdout)
        self.assertIn("Өглөөний мэнд", http.stdout)

    def test_diagnosis_cli_has_separate_failure_categories(self):
        result = subprocess.run([sys.executable, "-X", "utf8", str(Path(__file__).with_name("diagnose.py"))], capture_output=True, text=True, encoding="utf-8", check=True)
        self.assertEqual(result.stdout.splitlines()[:4], ["/ok: ok", "/missing: http:404", "/bad: invalid-data", "/slow: timeout"])
        self.assertIn(result.stdout.splitlines()[4], ["closed-server: connection", "closed-server: timeout"])


if __name__ == "__main__":
    unittest.main()
