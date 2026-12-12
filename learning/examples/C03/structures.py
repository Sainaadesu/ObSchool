from bisect import bisect_left
from collections import deque


def contains_sorted(values: list[int], target: int) -> bool:
    index = bisect_left(values, target)
    return index < len(values) and values[index] == target


def duplicate_pairwise(values: list[str]) -> bool:
    return any(values[i] == values[j] for i in range(len(values)) for j in range(i))


def duplicate_set(values: list[str]) -> bool:
    return len(values) != len(set(values))


def sum_recursive(values: tuple[int, ...]) -> int:
    if not values:
        return 0
    return values[0] + sum_recursive(values[1:])


if __name__ == "__main__":
    print(f"found={contains_sorted([2, 4, 7, 9], 7)}")
    print(f"duplicate={duplicate_set(['a', 'b', 'a'])}")
    queue = deque(["эхний", "дараагийн"])
    print(f"queue={queue.popleft()}")
    stack = ("эхний", "сүүлийн")
    print(f"stack={stack[-1]}; recursive_sum={sum_recursive((2, 4, 7))}")
