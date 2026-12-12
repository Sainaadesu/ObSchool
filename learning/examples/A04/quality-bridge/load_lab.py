"""Small closed-loop HTTP teaching harness. Only literal 127.0.0.1 targets.

This is not a production load tool, open-loop arrival model, or benchmark claim.
No proxy, credentials, redirects, request body, or retries are supported.
"""
from __future__ import annotations

import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from dataclasses import asdict, dataclass
from http.client import HTTPException
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import math
from threading import Thread
from time import perf_counter, sleep
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, ProxyHandler, build_opener


@dataclass(frozen=True)
class Observation:
    duration_ms: float
    status: int | None
    error: str | None


def validate_target(target: str) -> str:
    if not isinstance(target, str) or not target or len(target) > 2048:
        raise ValueError("Use a short literal loopback HTTP URL.")
    if any(ord(char) < 33 or ord(char) == 127 for char in target):
        raise ValueError("Whitespace/control characters are not allowed in the URL.")
    try:
        parts = urlsplit(target)
        port = parts.port
    except ValueError as exc:
        raise ValueError("Invalid URL or port.") from exc
    if (parts.scheme != "http" or parts.hostname != "127.0.0.1"
            or port is None or not 1 <= port <= 65535
            or parts.username is not None or parts.password is not None
            or parts.fragment):
        raise ValueError("Only http://127.0.0.1:PORT/path without credentials or fragment.")
    return target


def _finite_number(value: object, lower: float, upper: float) -> bool:
    return (type(value) in (int, float) and math.isfinite(value)
            and lower <= value <= upper)


def _budget(requests: int, workers: int, timeout: float) -> None:
    if type(requests) is not int or not 1 <= requests <= 100:
        raise ValueError("requests must be an integer in 1..100.")
    if type(workers) is not int or not 1 <= workers <= 8:
        raise ValueError("workers must be an integer in 1..8.")
    if not _finite_number(timeout, 0.05, 2):
        raise ValueError("timeout must be finite, 0.05..2 seconds per blocking operation.")


class _NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def fetch_once(target: str, timeout: float) -> Observation:
    validate_target(target)
    start = perf_counter()
    status, error = None, None
    try:
        opener = build_opener(ProxyHandler({}), _NoRedirect())
        with opener.open(target, timeout=timeout) as response:
            status = response.status
            body = response.read(65537)
            if len(body) > 65536:
                error = "response_too_large"
    except HTTPError as exc:
        status, error = exc.code, "http_status"
        exc.close()
    except (URLError, OSError, HTTPException) as exc:
        cause = getattr(exc, "reason", exc)
        error = "timeout" if isinstance(cause, TimeoutError) else "transport"
    return Observation((perf_counter() - start) * 1000, status, error)


def _distribution(values: tuple[float, ...]) -> dict | None:
    if not values:
        return None
    ordered = sorted(values)
    return {"mean": sum(values) / len(values),
            "p50": ordered[math.ceil(len(values) * 0.50) - 1],
            "p95": ordered[math.ceil(len(values) * 0.95) - 1],
            "max": ordered[-1], "percentile_method": "nearest_rank"}


def summarize(rows: tuple[Observation, ...], elapsed: float) -> dict:
    if not rows or not _finite_number(elapsed, 1e-12, float("inf")):
        raise ValueError("Nonempty measurements and positive finite elapsed time required.")
    if any(not isinstance(row, Observation)
           or not _finite_number(row.duration_ms, 0, float("inf")) for row in rows):
        raise ValueError("Observation durations must be nonnegative finite numbers.")
    success = tuple(row for row in rows if row.error is None
                    and row.status is not None and 200 <= row.status < 300)
    failures = tuple(row for row in rows if row not in success)
    return {"attempts": len(rows), "successes": len(success), "errors": len(failures),
            "elapsed_seconds": elapsed,
            "completed_attempts_per_second": len(rows) / elapsed,
            "successful_requests_per_second": len(success) / elapsed,
            "all_attempts_ms": _distribution(tuple(row.duration_ms for row in rows)),
            "success_ms": _distribution(tuple(row.duration_ms for row in success)),
            "error_kinds": dict(sorted(Counter(row.error or "http_status"
                                               for row in failures).items()))}


def run_load(target: str, *, requests: int = 20, workers: int = 2,
             timeout: float = 1) -> dict:
    target = validate_target(target)
    _budget(requests, workers, timeout)
    started = perf_counter()
    with ThreadPoolExecutor(max_workers=workers) as pool:
        rows = tuple(pool.map(lambda _n: fetch_once(target, timeout), range(requests)))
    origin = f"http://127.0.0.1:{urlsplit(target).port}"
    return {**summarize(rows, perf_counter() - started), "target": origin,
            "workers": workers, "arrival_model": "closed_loop",
            "observations": [asdict(row) for row in rows],
            "limits": ["Literal loopback only; no proxy, redirects, userinfo or auth headers.",
                       "Reported target is origin only; paths and query values are omitted.",
                       "Latency excludes client executor queue; throughput includes whole run.",
                       "HTTP error durations stop at status failure detection, not body completion.",
                       "Socket timeout is not an end-to-end wall-clock deadline.",
                       "HTTP GET completion does not establish business correctness."]}


class _DemoHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        status = 200
        if self.path == "/slow":
            sleep(0.05)
        if self.path == "/fail":
            status, payload = 503, {"error": "synthetic_unavailable"}
        elif self.path in ("/summary", "/slow", "/wrong"):
            payload = {"source": "synthetic teaching fixture",
                       "count": 4 if self.path == "/wrong" else 3}
        else:
            status, payload = 404, {"error": "synthetic_not_found"}
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *_args):
        pass


@contextmanager
def demo_server():
    server = ThreadingHTTPServer(("127.0.0.1", 0), _DemoHandler)
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield f"http://127.0.0.1:{server.server_port}/summary"
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=2)


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", help="Owned local read-only test endpoint; otherwise own fixture.")
    parser.add_argument("--requests", type=int, default=20)
    parser.add_argument("--workers", type=int, default=2)
    parser.add_argument("--timeout", type=float, default=1)
    args = parser.parse_args(argv)
    try:
        _budget(args.requests, args.workers, args.timeout)
        if args.url:
            result = run_load(args.url, requests=args.requests, workers=args.workers,
                              timeout=args.timeout)
        else:
            with demo_server() as target:
                result = run_load(target, requests=args.requests, workers=args.workers,
                                  timeout=args.timeout)
    except ValueError as exc:
        parser.error(str(exc))
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
