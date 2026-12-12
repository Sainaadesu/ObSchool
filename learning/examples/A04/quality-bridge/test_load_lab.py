"""Behavioral tests for the small, loopback-only teaching load generator."""
import math
from contextlib import redirect_stderr, redirect_stdout
from io import StringIO
import json
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from unittest.mock import patch

from load_lab import Observation, demo_server, main, run_load, summarize, validate_target
from urllib.error import URLError
from urllib.request import ProxyHandler, build_opener


class TargetTests(unittest.TestCase):
    def test_literal_loopback_with_explicit_port(self):
        self.assertEqual(validate_target("http://127.0.0.1:8123/items?n=1"),
                         "http://127.0.0.1:8123/items?n=1")

    def test_remote_ambiguous_credentialed_targets_are_rejected(self):
        targets = ["https://example.com", "http://localhost:80/",
                   "http://127.0.0.1/", "http://127.0.0.1:0/",
                   "http://u:p@127.0.0.1:80/", "file:///tmp/a",
                   "http://127.0.0.1:80/#x", "http://127.0.0.1:80/\n",
                   "http://127.0.0.1:65536/", "http://[::1]:80/", None]
        for target in targets:
            with self.subTest(target=target), self.assertRaises(ValueError):
                validate_target(target)


class SummaryTests(unittest.TestCase):
    def test_errors_are_not_hidden_in_latency_or_throughput(self):
        rows = (Observation(10, 200, None), Observation(30, 503, "http_status"),
                Observation(80, None, "timeout"))
        result = summarize(rows, 2)
        self.assertEqual(result["attempts"], 3)
        self.assertEqual(result["successes"], 1)
        self.assertEqual(result["errors"], 2)
        self.assertEqual(result["completed_attempts_per_second"], 1.5)
        self.assertEqual(result["successful_requests_per_second"], 0.5)
        self.assertEqual(result["all_attempts_ms"]["p95"], 80)
        self.assertEqual(result["success_ms"]["p95"], 10)
        self.assertEqual(result["error_kinds"], {"http_status": 1, "timeout": 1})

    def test_nearest_rank_and_no_success_are_explicit(self):
        rows = tuple(Observation(n, 500, "http_status") for n in range(1, 21))
        result = summarize(rows, 1)
        self.assertEqual(result["all_attempts_ms"]["p95"], 19)
        self.assertIsNone(result["success_ms"])

    def test_invalid_measurements_are_rejected(self):
        for elapsed in [0, -1, math.inf, math.nan, True]:
            with self.subTest(elapsed=elapsed), self.assertRaises(ValueError):
                summarize((Observation(1, 200, None),), elapsed)
        for ms in [-1, math.nan, math.inf, True]:
            with self.subTest(ms=ms), self.assertRaises(ValueError):
                summarize((Observation(ms, 200, None),), 1)
        with self.assertRaises(ValueError):
            summarize((), 1)


class FixtureHandler(BaseHTTPRequestHandler):
    redirected_hits = 0

    def do_GET(self):
        if self.path == "/redirect":
            self.send_response(302)
            self.send_header("Location", "/redirected")
            self.end_headers()
            return
        if self.path == "/redirected":
            type(self).redirected_hits += 1
        status = 503 if self.path == "/fail" else 200
        body = b"x" * 65537 if self.path == "/large" else b'{"ok":true}'
        self.send_response(status)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *_args):
        pass


class RealHttpTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), FixtureHandler)
        cls.thread = Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.base = f"http://127.0.0.1:{cls.server.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=2)

    def test_real_http_counts_and_finite_latencies(self):
        result = run_load(self.base + "/ok", requests=12, workers=3, timeout=1)
        self.assertEqual(result["attempts"], 12)
        self.assertEqual(result["successes"], 12)
        self.assertEqual(result["workers"], 3)
        self.assertEqual(result["arrival_model"], "closed_loop")
        self.assertGreater(result["elapsed_seconds"], 0)
        self.assertTrue(all(math.isfinite(row["duration_ms"])
                            for row in result["observations"]))

    def test_http_errors_are_attempts(self):
        result = run_load(self.base + "/fail", requests=2, workers=1, timeout=1)
        self.assertEqual(result["errors"], 2)
        self.assertEqual(result["error_kinds"], {"http_status": 2})

    def test_redirect_is_not_followed(self):
        FixtureHandler.redirected_hits = 0
        result = run_load(self.base + "/redirect", requests=1, workers=1, timeout=1)
        self.assertEqual(FixtureHandler.redirected_hits, 0)
        self.assertEqual(result["errors"], 1)
        self.assertEqual(result["observations"][0]["status"], 302)

    def test_report_does_not_echo_path_or_query_values(self):
        result = run_load(self.base + "/synthetic-private-path?token=synthetic-only",
                          requests=1, workers=1, timeout=1)
        rendered = json.dumps(result)
        self.assertNotIn("synthetic-private-path", rendered)
        self.assertNotIn("synthetic-only", rendered)
        self.assertEqual(result["target"], self.base)

    def test_response_size_is_bounded(self):
        result = run_load(self.base + "/large", requests=1, workers=1, timeout=1)
        self.assertEqual(result["error_kinds"], {"response_too_large": 1})

    def test_transport_failure_is_recorded(self):
        with patch("load_lab.fetch_once", return_value=Observation(12, None, "transport")):
            result = run_load(self.base + "/ok", requests=2, workers=1, timeout=1)
        self.assertEqual(result["error_kinds"], {"transport": 2})

    def test_socket_timeout_and_protocol_failure_have_separate_counts(self):
        for failure, expected in [(URLError(TimeoutError()), "timeout"),
                                  (OSError("fixture"), "transport")]:
            with self.subTest(expected=expected), patch("load_lab.build_opener") as builder:
                builder.return_value.open.side_effect = failure
                result = run_load(self.base + "/ok", requests=1, workers=1, timeout=0.1)
            self.assertEqual(result["error_kinds"], {expected: 1})

    def test_invalid_budget_never_dispatches(self):
        budgets = [dict(requests=0), dict(requests=True), dict(requests=101),
                   dict(workers=0), dict(workers=9), dict(workers=True),
                   dict(timeout=math.nan), dict(timeout=0), dict(timeout=3)]
        for budget in budgets:
            with self.subTest(budget=budget), patch("load_lab.fetch_once") as fetch:
                with self.assertRaises(ValueError):
                    run_load(self.base + "/ok", **budget)
                fetch.assert_not_called()


class CliTests(unittest.TestCase):
    def test_owned_demo_exposes_http_failure_and_wrong_business_result(self):
        with demo_server() as target:
            base = target.removesuffix("/summary")
            failed = run_load(base + "/fail", requests=1, workers=1, timeout=1)
            self.assertEqual(failed["errors"], 1)
            wrong = run_load(base + "/wrong", requests=1, workers=1, timeout=1)
            self.assertEqual(wrong["successes"], 1)
            with build_opener(ProxyHandler({})).open(base + "/wrong", timeout=1) as response:
                payload = json.load(response)
            self.assertNotEqual(payload["count"], 3)
            slow = run_load(base + "/slow", requests=2, workers=1, timeout=1)
            self.assertEqual(slow["successes"], 2)
            missing = run_load(base + "/missing", requests=1, workers=1, timeout=1)
            self.assertEqual(missing["observations"][0]["status"], 404)

    def test_default_cli_uses_real_owned_fixture_and_json_output(self):
        output = StringIO()
        with redirect_stdout(output):
            code = main(["--requests", "3", "--workers", "1"])
        result = json.loads(output.getvalue())
        self.assertEqual(code, 0)
        self.assertEqual(result["successes"], 3)
        self.assertTrue(result["target"].startswith("http://127.0.0.1:"))

    def test_cli_invalid_target_has_no_dispatch(self):
        with redirect_stderr(StringIO()), patch("load_lab.fetch_once") as fetch:
            with self.assertRaises(SystemExit) as stopped:
                main(["--url", "http://example.com:80/", "--requests", "1"])
        self.assertEqual(stopped.exception.code, 2)
        fetch.assert_not_called()


if __name__ == "__main__":
    unittest.main()
