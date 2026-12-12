import unittest
from files_demo import inspect_text
from pathlib import Path
import subprocess
import sys


class BasicsTests(unittest.TestCase):
    def test_utf8_counts(self):
        self.assertEqual(inspect_text("Өү"), (2, 4))
        self.assertEqual(inspect_text("abc"), (3, 3))
        self.assertEqual(inspect_text(""), (0, 0))

    def test_cli_valid_and_invalid(self):
        script = Path(__file__).with_name("env_demo.py")
        good = subprocess.run([sys.executable, "-X", "utf8", str(script), "Нараа"], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(good.returncode, 0)
        self.assertIn("Нараа!", good.stdout)
        for arguments in [[" "], ["two", "names"]]:
            bad = subprocess.run([sys.executable, str(script), *arguments], capture_output=True)
            self.assertEqual(bad.returncode, 2)
            self.assertIn(b"usage:", bad.stderr)

    def test_file_roundtrip_cleanup_cli(self):
        script = Path(__file__).with_name("files_demo.py")
        result = subprocess.run([sys.executable, "-X", "utf8", str(script)], capture_output=True, text=True, encoding="utf-8", check=True)
        self.assertEqual(result.stdout.splitlines(), ["text=Өү; characters=2; bytes=4", "absolute=True; exists=True", "after_cleanup=False"])

    def test_git_workflow_temporary_repository(self):
        script = Path(__file__).with_name("git_smoke.py")
        result = subprocess.run([sys.executable, "-X", "utf8", str(script)], capture_output=True, text=True, encoding="utf-8", check=True)
        self.assertIn("PASS: diff, commit, branch, unstage, restore; temporary repository only", result.stdout)

    def test_cli_environment_configuration(self):
        import os
        script = Path(__file__).with_name("env_demo.py")
        env = {**os.environ, "COURSE_GREETING": "Тавтай морил"}
        result = subprocess.run([sys.executable, "-X", "utf8", str(script), "Нараа"], env=env, capture_output=True, text=True, encoding="utf-8", check=True)
        self.assertTrue(result.stdout.startswith("Тавтай морил, Нараа!\n"))

    def test_reusable_modules_do_not_start_programs_on_import(self):
        from contextlib import redirect_stdout
        from importlib import import_module
        from io import StringIO
        output = StringIO()
        with redirect_stdout(output):
            modules = tuple(import_module(name) for name in ("env_demo", "git_smoke"))
        self.assertEqual(output.getvalue(), "")
        self.assertTrue(all(callable(module.main) for module in modules))


if __name__ == "__main__":
    unittest.main()
