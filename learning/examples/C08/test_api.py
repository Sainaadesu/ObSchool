from fastapi.testclient import TestClient
from api import app


def test_quote_normal_and_boundary():
    with TestClient(app) as client:
        assert client.post('/quote', json={'pages': 2}).json() == {'amount': 200}
        assert client.post('/quote', json={'pages': 1}).status_code == 200
        assert client.post('/quote', json={'pages': 100}).json() == {'amount': 10000}


def test_quote_invalid_and_unavailable():
    with TestClient(app) as client:
        for value in [0, 101, '2', True, None]:
            assert client.post('/quote', json={'pages': value}).status_code == 422
        assert client.get('/printers/2').status_code == 404
        assert client.get('/printers/1').json() == {'id': 1, 'name': 'Сургалтын принтер'}
