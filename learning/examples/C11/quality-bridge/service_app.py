"""Stdlib Linux-service exercise. Loopback only; NOT a production HTTP server."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import sys


def config(environment):
    path = environment.get('COURSE_CONFIG')
    if not path:
        raise ValueError('COURSE_CONFIG is required')
    settings = json.loads(Path(path).read_text(encoding='utf-8'))
    label, port = settings.get('label'), settings.get('port')
    if (not isinstance(label, str) or not 1 <= len(label) <= 40
            or type(port) is not int or not (port == 0 or 1024 <= port <= 65535)):
        raise ValueError('Expected label and an unprivileged port')
    return {'label': label, 'port': port}


def create_server(settings):
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            status = 200 if self.path == '/health/live' else 404
            body = json.dumps({'alive': status == 200, 'label': settings['label']}, ensure_ascii=False).encode()
            self.send_response(status)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, _format, *_args):
            # No request target, header, query, config contents, or credentials.
            print('request_completed', flush=True)

    return ThreadingHTTPServer(('127.0.0.1', settings['port']), Handler)


def main():
    try:
        server = create_server(config(os.environ))
    except (OSError, ValueError):
        print('config_error: check COURSE_CONFIG, file access and port', file=sys.stderr)
        return 2
    print(f'service_started port={server.server_port}', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        print('service_stopped', flush=True)
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
