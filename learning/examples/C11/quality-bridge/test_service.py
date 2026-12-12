import json
from pathlib import Path
import threading
import urllib.error
import urllib.request

import pytest

from service_app import config, create_server, main


def test_required_config_and_validation(tmp_path):
    with pytest.raises(ValueError, match='COURSE_CONFIG'):
        config({})
    target = tmp_path / 'service.json'
    target.write_text('{"label":"Номын сан","port":0}', encoding='utf-8')
    assert config({'COURSE_CONFIG': str(target)}) == {'label': 'Номын сан', 'port': 0}
    for bad in ['{}', '{"label":"x","port":true}', '{"label":"x","port":80}', 'invalid']:
        target.write_text(bad, encoding='utf-8')
        with pytest.raises((ValueError, json.JSONDecodeError)):
            config({'COURSE_CONFIG': str(target)})


def test_loopback_http_and_404():
    server = create_server({'label': 'Номын сан', 'port': 0})
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        assert server.server_address[0] == '127.0.0.1'
        base = f'http://127.0.0.1:{server.server_port}'
        with opener.open(base + '/health/live', timeout=2) as response:
            assert json.load(response)['label'] == 'Номын сан'
        with pytest.raises(urllib.error.HTTPError) as error:
            opener.open(base + '/unknown', timeout=2)
        assert error.value.code == 404
        error.value.close()
    finally:
        server.shutdown()
        thread.join(timeout=3)
        server.server_close()


def test_missing_unreadable_and_interrupt_are_bounded(monkeypatch, capsys):
    monkeypatch.delenv('COURSE_CONFIG', raising=False)
    assert main() == 2
    assert 'config_error' in capsys.readouterr().err
    monkeypatch.setenv('COURSE_CONFIG', '/unreadable/course.json')
    monkeypatch.setattr(Path, 'read_text', lambda *args, **kwargs: (_ for _ in ()).throw(PermissionError('private path')))
    assert main() == 2
    assert 'private path' not in capsys.readouterr().err


def test_main_closes_server_after_interrupt(monkeypatch):
    import service_app
    closed = []
    class Server:
        server_port = 8186
        def serve_forever(self):
            raise KeyboardInterrupt
        def server_close(self):
            closed.append(True)
    monkeypatch.setattr(service_app, 'config', lambda env: {})
    monkeypatch.setattr(service_app, 'create_server', lambda settings: Server())
    assert main() == 0 and closed == [True]
