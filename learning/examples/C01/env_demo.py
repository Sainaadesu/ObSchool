"""Зөвхөн сургалтын тохиргоог харуулна; нийт env/secrets хэвлэхгүй."""
import os
import sys


def main() -> int:
    name = sys.argv[1] if len(sys.argv) == 2 else "Сайнаа"
    if len(sys.argv) > 2 or not name.strip():
        print("usage: env_demo.py [non-empty-name]", file=sys.stderr)
        return 2
    greeting = os.environ.get("COURSE_GREETING", "Сайн уу")
    print(f"{greeting}, {name}!")
    print(f"isolated={sys.prefix != sys.base_prefix}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
