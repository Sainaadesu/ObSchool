from statistics import mean, median


def describe(values: tuple[int, ...]) -> dict[str, float | int]:
    if not values:
        raise ValueError("at least one observation is required")
    return {"count": len(values), "mean": mean(values), "median": median(values), "range": max(values) - min(values)}


def probability(successes: int, trials: int) -> float:
    if type(successes) is not int or type(trials) is not int or trials <= 0 or not 0 <= successes <= trials:
        raise ValueError("need 0 <= successes <= trials and trials > 0")
    return successes / trials


if __name__ == "__main__":
    print(describe((2, 3, 3, 4, 38)))
    print(f"P(late)={probability(3, 10):.2f}")
    print(f"P(late | rainy)={probability(2, 4):.2f}")
