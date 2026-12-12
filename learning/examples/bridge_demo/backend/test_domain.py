import secrets
import pytest

from domain import token_digest
from limits import RequestCap
from seed import main, seed
from storage import PgRepository, training_dsn


def test_training_address_cannot_be_redirected_by_dsn_or_environment(monkeypatch):
    from psycopg.conninfo import conninfo_to_dict
    base = 'host=127.0.0.1 port=55443 dbname=course_bridge_demo user=lesson_student'
    for extra in ('hostaddr=203.0.113.9', 'service=other', "options='-c search_path=other'"):
        with pytest.raises(ValueError):
            training_dsn(base + ' ' + extra)
    monkeypatch.setenv('PGHOSTADDR', '203.0.113.9')
    result = conninfo_to_dict(training_dsn(base))
    assert result['hostaddr'] == '127.0.0.1'
    assert result['user'] == 'lesson_student'


def test_invalid_credentials_and_training_targets_are_rejected(monkeypatch):
    for value in (None, '', 'short', 'ө' * 40, 'x' * 129):
        assert token_digest(value) is None
    assert len(token_digest(secrets.token_urlsafe(32))) == 64
    for dsn in ('host=remote port=55443 dbname=course_bridge_demo user=lesson_student',
                'host=127.0.0.1 port=5432 dbname=course_bridge_demo user=lesson_student',
                'host=127.0.0.1 port=55443 dbname=postgres user=lesson_student',
                'host=127.0.0.1 port=55443 dbname=course_bridge_demo user=postgres',
                'host=127.0.0.1 port=55443 dbname=course_bridge_demo user=lesson_student password=not-a-real-secret'):
        with pytest.raises(ValueError):
            training_dsn(dsn)
    monkeypatch.delenv('BRIDGE_DB_URL', raising=False)
    with pytest.raises(ValueError, match='required'):
        PgRepository.from_env()


def test_request_cap_recovers_after_window_and_rejects_bad_limit():
    now = [0]
    cap = RequestCap(1, clock=lambda: now[0])
    assert cap.allow() is True
    assert cap.allow() is False
    now[0] = 61
    assert cap.allow() is True
    with pytest.raises(ValueError):
        RequestCap(True)


def test_seed_requires_distinct_valid_tokens_and_environment(monkeypatch):
    token = secrets.token_urlsafe(32)
    with pytest.raises(ValueError):
        seed('', token, token)
    with pytest.raises(ValueError):
        seed('', 'short', token)
    for name in ('BRIDGE_DB_URL', 'BRIDGE_TOKEN_A', 'BRIDGE_TOKEN_B'):
        monkeypatch.delenv(name, raising=False)
    with pytest.raises(ValueError, match='temporary'):
        main()
