"""Loopback-only fixture, no personal files and no production deployment."""
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from time import sleep
from urllib.request import ProxyHandler, build_opener
import json


def open_local(url: str, timeout: float):
    """Fixture requests connect directly; do not alter the global URL opener."""
    return build_opener(ProxyHandler({})).open(url, timeout=timeout)


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/slow":
            sleep(0.3)
        status = 404 if self.path == "/missing" else 200
        content_type = "text/plain" if self.path == "/bad" else "application/json"
        body = b"not-json" if self.path == "/bad" else json.dumps({"message": "Өглөөний мэнд"}, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", f"{content_type}; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            # Timeout дасгалд client аль хэдийн хаасан байж болно.
            return

    def log_message(self, format, *args):
        # Тусгаарласан fixture-ийн дуу чимээг багасгана; бодит service-д лог хэрэгтэй.
        return


@contextmanager
def local_server():
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    worker = Thread(target=server.serve_forever, daemon=True)
    worker.start()
    try:
        yield f"http://127.0.0.1:{server.server_port}"
    finally:
        server.shutdown()
        server.server_close()
        worker.join()


if __name__ == "__main__":
    with local_server() as base:
        with open_local(base + "/ok", timeout=2) as response:
            print(f"status={response.status}; type={response.headers.get_content_type()}")
            print(json.loads(response.read().decode("utf-8")))
