"""pytest runner шаардлагатай; standard-library unittest-ээс тусдаа."""
import pytest
from fees import late_fee, total_fees


@pytest.mark.parametrize(("days", "expected"), [(0, 0), (2, 0), (3, 100), (5, 300)])
def test_fee(days, expected):
    assert late_fee(days) == expected


def test_empty_total():
    assert total_fees([]) == 0


def test_negative_days():
    with pytest.raises(ValueError, match="non-negative"):
        late_fee(-1)
