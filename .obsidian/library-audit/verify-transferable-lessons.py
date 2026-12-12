"""Static document audit; it does not evaluate teaching quality or learner mastery."""
from pathlib import Path
import argparse
from datetime import datetime
import hashlib
import json
import re
from urllib.parse import unquote


ROOT = Path(__file__).resolve().parents[2]
BASE = ROOT / "learning/transferable-skills"


def plain(text):
    text = re.sub(r"^```[^\n]*\n.*?^```[^\n]*$", "", text, flags=re.M | re.S)
    return re.sub(r"`[^`\n]+`", "", text)


def slug(text):
    text = re.sub(r"[*_`\[\]]", "", unquote(text)).strip().lower()
    return re.sub(r"[^\w\s-]", "", text).replace(" ", "-")


def headings(path):
    if path.suffix != ".md":
        return set()
    text = plain(path.read_text(encoding="utf-8-sig"))
    found = re.findall(r"^#{1,6}\s+(.+?)\s*#*\s*$", text, flags=re.M)
    return {value.casefold() for h in found for value in (h, slug(h))}


def resolve_link(source, target, wiki=False):
    target = unquote(target.strip().strip("<>"))
    if re.match(r"^(?:https?|mailto|obsidian|data):", target):
        return None
    name, _, fragment = target.partition("#")
    if wiki:
        path = ROOT / name if name else source
        if name and path.suffix == "":
            path = path.with_suffix(".md")
    else:
        path = source.parent / name if name else source
    path = path.resolve()
    if not path.is_file():
        return f"missing file: {target}"
    if fragment and fragment.casefold() not in headings(path):
        if slug(fragment).casefold() not in headings(path):
            return f"missing heading: {target}"
    return "ok"


def document_links(path):
    text = plain(path.read_text(encoding="utf-8-sig"))
    for target in re.findall(r"\[\[([^\]]+)\]\]", text):
        yield target.split("|", 1)[0], True
    for target in re.findall(r"(?<!!)\[[^\]\n]*\]\(([^)\n]+)\)", text):
        yield target, False


def session_ranges(courses, errors):
    rows_checked = endpoints = covered = 0
    for course in courses:
        session_file = BASE / course["id"] / "SESSIONS.md"
        if not session_file.is_file():
            continue
        text = session_file.read_text(encoding="utf-8-sig")
        for unit in course["units"]:
            path = BASE / unit["lesson_path"]
            titles = re.findall(r"^## (.+)$", path.read_text(encoding="utf-8-sig"), re.M)
            pattern = r"^\| " + re.escape(unit["id"]) + r"/(?:S)?[123][^|]*\|([^|]+)\|"
            ranges = re.findall(pattern, text, re.M)
            if len(ranges) != 3:
                errors.append({"id": unit["id"], "error": "expected three session rows"})
            indexes = []
            for bounds in ranges:
                names = re.findall(r"\*\*([^*]+)\*\*", bounds)
                if not names:
                    names = re.findall(r"\[([^\]]+)\]\([^)]*\)", bounds)
                if len(names) != 2 or any(name not in titles for name in names):
                    errors.append({"id": unit["id"], "error": "session endpoint does not match exact heading", "bounds": bounds.strip()})
                    continue
                start, end = (titles.index(name) for name in names)
                if end < start:
                    errors.append({"id": unit["id"], "error": "reversed session endpoints"})
                indexes.extend(range(start, end + 1))
                rows_checked += 1
                endpoints += 2
            if indexes != list(range(len(titles))):
                errors.append({"id": unit["id"], "error": "session ranges do not cover each H2 section exactly once"})
            covered += len(indexes)
    return {"session_rows_checked": rows_checked, "exact_heading_endpoints_checked": endpoints, "lesson_h2_sections_assigned": covered}


def run(final):
    manifest = json.loads((BASE / "manifest.json").read_text(encoding="utf-8-sig"))
    errors, rows = [], []
    units = [u for c in manifest["courses"] for u in c["units"]]
    assert len(units) == 48 and len({u["id"] for u in units}) == 48
    for unit in units:
        path = BASE / unit["lesson_path"]
        exists = path.is_file()
        if final and not exists:
            errors.append({"id": unit["id"], "error": "missing lesson"})
        if not exists:
            continue
        text = path.read_text(encoding="utf-8-sig")
        h2 = re.findall(r"^## (.+)$", text, flags=re.M)
        checks = {
            "id_in_title": bool(re.match(r"# " + re.escape(unit["id"]) + r"\b", text)),
            "eight_or_more_h2_sections": len(h2) >= 8,
            "source_url": bool(re.search(r"https://", text)),
            "source_check_date": "2026-11-09" in text,
            "practice_path": "practice/transferable-skills/" in text,
        }
        for check, passed in checks.items():
            if not passed:
                errors.append({"id": unit["id"], "error": check})
        rows.append({"id": unit["id"], "bytes": len(text.encode("utf-8")), "h2": len(h2), **checks})
        if final and (unit["lesson_exists"] != exists or unit["material_status"] != "material_ready"):
            errors.append({"id": unit["id"], "error": "manifest status mismatch"})
    for course in manifest["courses"]:
        for name in ("SESSIONS.md", "CHECKPOINT.md", "examples/README.md", "AUTHOR_REVIEW.md"):
            if final and not (BASE / course["id"] / name).is_file():
                errors.append({"course": course["id"], "error": "missing " + name})
    sessions = session_ranges(manifest["courses"], errors)
    docs = list(BASE.rglob("*.md")) + [
        ROOT / "AI Course Library.md",
        ROOT / "Library/05 Сэтгэлгээ ба амьдралын ур чадвар.md",
        ROOT / "Library/AI_WORKSPACE_GUIDE.md",
        ROOT / "Library/Ашиглах заавар.md",
    ]
    links = 0
    for path in docs:
        for target, wiki in document_links(path):
            result = resolve_link(path, target, wiki)
            if result is None:
                continue
            links += 1
            if result != "ok":
                errors.append({"file": path.relative_to(ROOT).as_posix(), "error": result})
    baseline = json.loads((ROOT / ".obsidian/library-audit/transferable-skills-before.json").read_text(encoding="utf-8-sig"))
    changed = []
    for name, expected in baseline.items():
        path = ROOT / name
        if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != expected.lower():
            changed.append(name)
    if changed:
        errors.append({"error": "protected documents changed", "paths": changed})
    report = {
        "date": datetime.now().astimezone().date().isoformat(),
        "scope": "lesson_files_and_local_links_only",
        "final_mode": final,
        "courses": len(manifest["courses"]),
        "expected_unique_unit_ids": len(units),
        "actual_lesson_files": len(rows),
        "markdown_documents_checked": len(docs),
        "local_file_and_heading_links_checked": links,
        **sessions,
        "protected_existing_documents_compared": len(baseline),
        "changed_or_missing_protected_documents": changed,
        "unit_structural_checks": rows,
        "pedagogical_quality_verified_by_this_script": False,
        "source_claim_support_verified_by_this_script": False,
        "learner_mastery_assessed": False,
        "obsidian_live_visual_check": "not_performed",
        "errors": errors,
    }
    (BASE / "static-checks.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({k: v for k, v in report.items() if k != "unit_structural_checks"}, ensure_ascii=False))
    return bool(errors)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--final", action="store_true")
    args = parser.parse_args()
    raise SystemExit(run(args.final))
