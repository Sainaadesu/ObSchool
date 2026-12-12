"""Driver contract tests; actual DB/constraint/restore evidence is recorded separately."""
from contextlib import redirect_stdout
from io import StringIO
import os
from pathlib import Path
import subprocess
import sys
import unittest
from unittest.mock import patch
import psycopg
import parameterized


class BindingTests(unittest.TestCase):
    def test_missing_connection_configuration_fails_before_connect(self):
        with patch.dict(os.environ, {}, clear=True), patch("parameterized.psycopg.connect") as connect:
            with self.assertRaisesRegex(SystemExit, "isolated local course database"):
                parameterized.main()
            connect.assert_not_called()

    def test_query_text_and_values_remain_separate_and_rolled_back(self):
        title = "O'Reilly; DROP TABLE course_title; --"
        with patch.dict(os.environ, {"COURSE_TEST_DSN": "host=127.0.0.1 dbname=isolated_fixture"}), patch("parameterized.psycopg.connect") as connect:
            connection = connect.return_value.__enter__.return_value
            cursor = connection.cursor.return_value.__enter__.return_value
            cursor.fetchone.return_value = (title,)
            output = StringIO()
            with redirect_stdout(output):
                parameterized.main()
            insert_query, insert_values = cursor.execute.call_args_list[1].args
            self.assertNotIn(title, insert_query)
            self.assertEqual(insert_values, (1, title))
            self.assertIn("VALUES (%s, %s)", insert_query)
            connection.rollback.assert_called_once()
            self.assertEqual(output.getvalue().strip(), "PASS: punctuation remained data")
            connection.cursor.return_value.__exit__.assert_called_once()
            connect.return_value.__exit__.assert_called_once()

    def test_connection_error_is_not_silently_successful(self):
        with patch.dict(os.environ, {"COURSE_TEST_DSN": "host=127.0.0.1 dbname=isolated_fixture"}), patch("parameterized.psycopg.connect", side_effect=psycopg.OperationalError("fixture unavailable")):
            with self.assertRaisesRegex(psycopg.OperationalError, "fixture unavailable"):
                parameterized.main()

    def test_cli_missing_dsn_has_useful_error_and_nonzero_status(self):
        env = {key: value for key, value in os.environ.items() if key != "COURSE_TEST_DSN"}
        result = subprocess.run([sys.executable, str(Path(__file__).with_name("parameterized.py"))], env=env, capture_output=True, text=True, encoding="utf-8")
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "")
        self.assertIn("Set COURSE_TEST_DSN", result.stderr)


if __name__ == "__main__":
    unittest.main()
