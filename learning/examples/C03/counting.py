def count_accepted(scores: list[int]) -> tuple[int, int]:
    accepted = 0
    for score in scores:
        if type(score) is not int or not 0 <= score <= 100:
            raise ValueError("score must be an integer from 0 to 100")
        accepted = accepted + int(score >= 60)
    return accepted, len(scores)


if __name__ == "__main__":
    accepted, total = count_accepted([50, 60, 90, 0])
    percent = None if total == 0 else accepted / total * 100
    print(f"accepted={accepted}; total={total}; percent={percent}")
