import json
import os
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        started = time.perf_counter()
        path = urlsplit(self.path).path
        if path == '/health/live':
            code, payload = 200, {'status': 'alive'}
        elif path == '/health/ready':
            ready = os.environ.get('COURSE_READY', 'yes') == 'yes'
            code, payload = (200, {'status': 'ready'}) if ready else (503, {'status': 'not-ready'})
        else:
            code, payload = 404, {'error': 'Олдсонгүй'}
        body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)
        print(json.dumps({'path': path, 'status': code,
                          'duration_ms': round((time.perf_counter()-started)*1000, 2)}), flush=True)

    def log_message(self, format, *args):
        pass  # Structured log above excludes query parameters and request credentials.


if __name__ == '__main__':
    host = os.environ.get('COURSE_HOST', '127.0.0.1')
    port = int(os.environ.get('COURSE_PORT', '8181'))
    with ThreadingHTTPServer((host, port), Handler) as server:
        print(f'Listening on {host}:{server.server_port}', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print('Stopped', flush=True)
