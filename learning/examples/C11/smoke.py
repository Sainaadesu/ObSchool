"""Local health smoke: own ephemeral-port child, closed responses, bounded cleanup."""
import json
import os
import queue
import subprocess
import sys
import threading
import urllib.error
import urllib.request
from pathlib import Path


def make_env(ready):
    if ready not in {'yes', 'no'}:
        raise ValueError('ready must be yes or no')
    return {**os.environ, 'COURSE_READY': ready,
            'COURSE_HOST': '127.0.0.1', 'COURSE_PORT': '0'}


def wait_for_port(proc):
    messages = queue.Queue()
    threading.Thread(target=lambda: messages.put(proc.stdout.readline()), daemon=True).start()
    try:
        line = messages.get(timeout=5)
    except queue.Empty as error:
        raise AssertionError('Service did not announce its bound port') from error
    prefix = 'Listening on 127.0.0.1:'
    if not line.startswith(prefix) or proc.poll() is not None:
        raise AssertionError('Child exited or announced an unexpected address')
    port = int(line[len(prefix):].strip())
    if not 1 <= port <= 65535:
        raise AssertionError('Child did not bind an ephemeral port')
    return port


def fetch(base, path, expected):
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        with opener.open(base + path, timeout=1) as response:
            assert response.status == expected
            return json.load(response)
    except urllib.error.HTTPError as error:
        with error:
            assert error.code == expected
            return json.load(error)


def run_check(ready):
    proc = subprocess.Popen(
        [sys.executable, str(Path(__file__).with_name('health.py'))], env=make_env(ready),
        stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding='utf-8',
    )
    try:
        port = wait_for_port(proc)
        base = f'http://127.0.0.1:{port}'
        assert fetch(base, '/health/live', 200) == {'status':'alive'}
        expected = 200 if ready == 'yes' else 503
        fetch(base, '/health/ready', expected)
        assert fetch(base, '/missing', 404) == {'error':'Олдсонгүй'}
        assert proc.poll() is None, 'Child exited during probes'
    finally:
        if proc.poll() is None:
            proc.terminate()
        try:
            proc.communicate(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.communicate(timeout=5)


if __name__ == '__main__':
    run_check('yes')
    run_check('no')
    print('PASS: live, ready, not-ready, 404; processes stopped')
