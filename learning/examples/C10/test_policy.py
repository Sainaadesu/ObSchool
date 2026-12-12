import pytest
from policy import rename


@pytest.fixture
def record():
    return {'id': 1, 'owner_id': 'alice', 'title': 'Эх'}


def test_owner_normal_and_immutability(record):
    changed = rename(record, 'alice', ' Шинэ ')
    assert changed == {'id': 1, 'owner_id': 'alice', 'title': 'Шинэ'}
    assert record['title'] == 'Эх'


@pytest.mark.parametrize('title', ['', '  ', 'x' * 41, 1, None])
def test_invalid_title(record, title):
    with pytest.raises(ValueError, match='Гарчиг'):
        rename(record, 'alice', title)


def test_other_user_and_missing():
    with pytest.raises(PermissionError):
        rename({'owner_id': 'alice'}, 'bob', 'Халдах')
    with pytest.raises(LookupError):
        rename(None, 'alice', 'Шинэ')
