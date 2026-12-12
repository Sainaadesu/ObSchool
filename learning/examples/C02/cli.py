"""Жижиг CLI: бүх гаралт санах ойд, эх файл/санд хүрэхгүй."""
import argparse
import logging
from fees import late_fee


def nonnegative_int(text: str) -> int:
    try:
        value = int(text)
    except ValueError as error:
        raise argparse.ArgumentTypeError("days must be an integer") from error
    if value < 0:
        raise argparse.ArgumentTypeError("days must be non-negative")
    return value


def main() -> None:
    parser = argparse.ArgumentParser(description="Calculate a fictional book fee")
    parser.add_argument("days", type=nonnegative_int)
    parser.add_argument("--verbose", action="store_true")
    args = parser.parse_args()
    logging.basicConfig(level=logging.INFO if args.verbose else logging.WARNING)
    logging.info("fee calculation started")
    print(late_fee(args.days))


if __name__ == "__main__":
    main()
