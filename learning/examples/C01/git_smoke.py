"""Git workflow-ийн AI smoke жишээ; зөвхөн өөрийн түр repository."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess


def git(folder: Path, *arguments: str) -> str:
    result = subprocess.run(["git", "-C", str(folder), *arguments], check=True, capture_output=True, text=True, encoding="utf-8")
    return result.stdout.strip()


def main() -> None:
    with TemporaryDirectory(prefix="c01_git_") as temporary:
        folder = Path(temporary)
        git(folder, "init", "--quiet")
        git(folder, "config", "user.name", "Course Fixture")
        git(folder, "config", "user.email", "fixture@example.invalid")
        path = folder / "README.md"
        path.write_text("# Fixture\n", encoding="utf-8")
        git(folder, "add", "--", "README.md")
        git(folder, "-c", "commit.gpgsign=false", "commit", "--quiet", "-m", "docs: add fixture")
        git(folder, "switch", "-c", "docs-try")
        path.write_text("# Fixture\nTemporary line\n", encoding="utf-8")
        assert "Temporary line" in git(folder, "diff", "--", "README.md")
        git(folder, "add", "--", "README.md")
        git(folder, "restore", "--staged", "--", "README.md")
        assert "Temporary line" in path.read_text(encoding="utf-8")
        git(folder, "restore", "--", "README.md")
        assert path.read_text(encoding="utf-8") == "# Fixture\n"
        assert git(folder, "status", "--porcelain") == ""
        print("PASS: diff, commit, branch, unstage, restore; temporary repository only")


if __name__ == "__main__":
    main()
