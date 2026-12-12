import secrets
import pytest
from fastapi.testclient import TestClient
from secure_api import create_app
from learning.examples.C08.tokens import issue_token


@pytest.fixture
def auth_client():
    key = secrets.token_hex(32)
    with TestClient(create_app(key)) as client:
        yield client, key


def test_owner_other_user_and_no_auth(auth_client):
    client, key = auth_client
    token = issue_token('alice', key)
    headers = {'Authorization': f'Bearer {token}'}
    assert client.patch('/demo-record', json={'title':'Шинэ'}, headers=headers).json()['title'] == 'Шинэ'
    bob = {'Authorization': f"Bearer {issue_token('bob', key)}"}
    assert client.patch('/demo-record', json={'title':'Халдах'}, headers=bob).status_code == 403
    assert client.patch('/demo-record', json={'title':'Шинэ'}).status_code == 401
    assert client.patch('/demo-record', json={'title':'Шинэ'},
                        headers={'Cookie': f'access_token={token}'}).status_code == 401
    assert client.patch('/demo-record', json={'title':'Шинэ'},
                        headers={'Authorization': f'Basic {token}'}).status_code == 401
    for title in ['', 'x' * 41]:
        assert client.patch('/demo-record', json={'title':title}, headers=headers).status_code == 422
    assert client.patch('/demo-record', json={'title':4}, headers=headers).status_code == 422
    assert client.patch('/demo-record', json={'title':'a', 'owner_id':'bob'}, headers=headers).status_code == 422


def test_logout_replay_and_expiry(auth_client):
    client, key = auth_client
    headers = {'Authorization': f"Bearer {issue_token('alice', key)}"}
    assert client.post('/logout', headers=headers).status_code == 204
    assert client.patch('/demo-record', json={'title':'Дахих'}, headers=headers).status_code == 401
    expired = {'Authorization': f"Bearer {issue_token('alice', key, -1)}"}
    assert client.post('/logout', headers=expired).status_code == 401
    assert client.post('/logout', headers={'Authorization':'Bearer broken'}).status_code == 401
