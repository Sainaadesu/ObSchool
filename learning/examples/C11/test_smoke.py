import os
import subprocess
import sys
import unittest
import contextlib
import io
import runpy
import threading
from pathlib import Path


class HealthSmokeTests(unittest.TestCase):
    def test_http_error_responses_are_closed(self):
        result = subprocess.run(
            [sys.executable, '-W', 'always::ResourceWarning', str(Path(__file__).with_name('smoke.py'))],
            capture_output=True, text=True, encoding='utf-8', timeout=15,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertNotIn('ResourceWarning', result.stderr)
        self.assertIn('processes stopped', result.stdout)

    def test_child_configuration_is_local_and_does_not_change_parent(self):
        from unittest.mock import patch
        from smoke import make_env
        with patch.dict(os.environ, {'COURSE_HOST':'0.0.0.0', 'COURSE_PORT':'9999'}):
            result = make_env('no')
            self.assertEqual(result['COURSE_HOST'], '127.0.0.1')
            self.assertEqual(result['COURSE_PORT'], '0')
            self.assertEqual(os.environ['COURSE_HOST'], '0.0.0.0')
        with self.assertRaises(ValueError):
            make_env('maybe')

    def test_handler_over_real_local_http(self):
        from unittest.mock import patch
        from http.server import ThreadingHTTPServer
        from health import Handler
        from smoke import fetch
        for ready, status in [('yes', 200), ('no', 503)]:
            with self.subTest(ready=ready), patch.dict(os.environ, {'COURSE_READY':ready}):
                with contextlib.redirect_stdout(io.StringIO()):
                    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
                        thread = threading.Thread(target=server.serve_forever, daemon=True)
                        thread.start()
                        base = f'http://127.0.0.1:{server.server_port}'
                        try:
                            self.assertEqual(fetch(base, '/health/live', 200), {'status':'alive'})
                            self.assertEqual(fetch(base, '/health/ready', status)['status'], 'ready' if ready == 'yes' else 'not-ready')
                            self.assertEqual(fetch(base, '/missing', 404), {'error':'Олдсонгүй'})
                        finally:
                            server.shutdown()
                            thread.join(timeout=2)
                        self.assertFalse(thread.is_alive())

    def test_entrypoint_announces_bound_port_and_handles_keyboard_interrupt(self):
        from unittest.mock import patch, MagicMock
        server = MagicMock()
        server.__enter__.return_value = server
        server.server_port = 43210
        server.serve_forever.side_effect = KeyboardInterrupt
        captured = io.StringIO()
        with patch.dict(os.environ, {'COURSE_HOST':'127.0.0.1','COURSE_PORT':'0'}):
            with patch('http.server.ThreadingHTTPServer', return_value=server) as factory:
                with contextlib.redirect_stdout(captured):
                    runpy.run_path(str(Path(__file__).with_name('health.py')), run_name='__main__')
        self.assertEqual(factory.call_args.args[0], ('127.0.0.1', 0))
        self.assertIn('127.0.0.1:43210', captured.getvalue())
        self.assertIn('Stopped', captured.getvalue())
        server.__exit__.assert_called_once()

    def test_local_probes_ignore_inherited_http_proxy(self):
        from unittest.mock import patch
        from smoke import run_check
        with patch.dict(os.environ, {'http_proxy':'http://127.0.0.1:9','no_proxy':''}):
            with patch('urllib.request._opener', None):
                run_check('yes')


if __name__ == '__main__':
    unittest.main()
