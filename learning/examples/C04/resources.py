from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
import os


def read_size(path: Path) -> int:
    with path.open("rb") as source:
        return len(source.read())


def main() -> None:
    with TemporaryDirectory(prefix="c04_") as folder:
        paths = (Path(folder) / "a.txt", Path(folder) / "b.txt")
        for path, text in zip(paths, ("Өү", "abc")):
            path.write_text(text, encoding="utf-8")
        with ThreadPoolExecutor(max_workers=2) as executor:
            sizes = tuple(executor.map(read_size, paths))
        print(f"pid_positive={os.getpid() > 0}; sizes={sizes}; total={sum(sizes)}")
    print(f"cleaned={not Path(folder).exists()}")


if __name__ == "__main__":
    main()
