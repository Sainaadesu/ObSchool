"""Номын хоцролтын зохиомол жижиг дүрэм; W1-ийн шийдэл биш."""


def late_fee(days: int) -> int:
    if type(days) is not int or days < 0:
        raise ValueError("days must be a non-negative integer")
    if days <= 2:
        return 0
    return (days - 2) * 100


def total_fees(delays: list[int]) -> int:
    total = 0
    for days in delays:
        total = total + late_fee(days)
    return total


if __name__ == "__main__":
    print([late_fee(days) for days in [0, 2, 3, 5]])
    print(f"total={total_fees([0, 2, 3, 5])}")
