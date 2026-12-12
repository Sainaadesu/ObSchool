"""AI-ийн жишээ: түр хавтас дахь UTF-8 файлыг уншаад тоолно."""
from pathlib import Path
from tempfile import TemporaryDirectory


def inspect_text(text: str) -> tuple[int, int]:
    return len(text), len(text.encode("utf-8"))


def main() -> None:
    with TemporaryDirectory(prefix="c01_") as folder:
        path = Path(folder) / "нэр.txt"
        path.write_text("Өү", encoding="utf-8")
        text = path.read_text(encoding="utf-8")
        characters, bytes_count = inspect_text(text)
        print(f"text={text}; characters={characters}; bytes={bytes_count}")
        print(f"absolute={path.is_absolute()}; exists={path.exists()}")
    print(f"after_cleanup={path.exists()}")


if __name__ == "__main__":
    main()
