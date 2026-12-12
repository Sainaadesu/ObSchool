"""Independent, read-only inventory/link/metadata checks for 112 authored units.

Reports today's checks without overwriting the author's Nov 12 evidence.
This script does not certify web content, clinical claims, native UI, or mastery.
"""
from datetime import date
from hashlib import sha256
from pathlib import Path
from statistics import mean
from urllib.parse import unquote
import json
import re

ROOT = Path(__file__).resolve().parents[1]
CODES = "NEURO SOCPSY BEHAV MIND LING RES NEG ECON MEDIA PRIV PHYS SLEEP AIWEB".split()
TODAY = date(2026, 11, 13)
errors = ()
stats = ()
source_refs = 0
link_count = 0
anchor_count = 0
hashes = {}


def plain_heading(text):
    return re.sub(r"[`*_]", "", text).strip()


def headings(text):
    outside = re.sub(r"```[\s\S]*?```", "", text)
    return [plain_heading(h) for h in re.findall(r"^#{1,6}\s+(.+?)\s*$", outside, re.M)]


def slug(text):
    return re.sub(r"[^\w\- ]", "", text.lower()).replace(" ", "-")


for code in CODES:
    folder = ROOT / "courses" / code
    plan = (folder / "PLAN.md").read_text(encoding="utf-8")
    manifest = json.loads((folder / "lesson-manifest.json").read_text(encoding="utf-8"))
    entries = manifest.get("lessons", manifest.get("entries", []))
    expected_count = 16 if code == "AIWEB" else 8
    expected_ids = [f"{code}-{n:02}" for n in range(1, expected_count + 1)]
    if [entry["id"] for entry in entries] != expected_ids:
        errors += (f"{code}: manifest ordered IDs",)
    if manifest["lessonCount"] != expected_count:
        errors += (f"{code}: lessonCount",)
    plan_rows = {}
    for line in plan.splitlines():
        cells = [c.strip() for c in line.strip("|").split("|")]
        if cells and cells[0] in expected_ids:
            plan_rows = {**plan_rows, cells[0]: cells[1]}
    if set(plan_rows) != set(expected_ids):
        errors += (f"{code}: PLAN IDs",)

    for entry in entries:
        unit_id = entry["id"]
        target = folder / entry["path"]
        content = target.read_text(encoding="utf-8")
        if f"# {unit_id} · {entry['title']}" not in content:
            errors += (f"{unit_id}: H1/manifest mismatch",)
        if plan_rows.get(unit_id) != entry["title"]:
            errors += (f"{unit_id}: title/PLAN mismatch",)
        for field, value in (("course_id", code), ("unit_id", unit_id), ("prepared_date", "2026-11-12")):
            if f"{field}: {value}" not in content:
                errors += (f"{unit_id}: frontmatter {field}",)
        for source in entry.get("sources", []):
            source_refs += 1
            if source["url"] not in content:
                errors += (f"{unit_id}: source URL missing in lesson",)
            if not source.get("section"):
                errors += (f"{unit_id}: no source section",)
            checked = source.get("checkedDate", "")
            try:
                if date.fromisoformat(checked) > TODAY:
                    errors += (f"{unit_id}: future source date",)
            except ValueError:
                errors += (f"{unit_id}: invalid source date {checked}",)
            if checked not in content:
                errors += (f"{unit_id}: source date absent from lesson",)
        hashes = {**hashes, str(target.relative_to(ROOT)).replace("\\", "/"): sha256(target.read_bytes()).hexdigest()}

    for file in folder.rglob("*.md"):
        text = file.read_text(encoding="utf-8")
        # Ignore teaching examples inside fenced/inline code, rather than treating
        # those literal examples as navigation links.
        visible = re.sub(r"```[\s\S]*?```", "", text)
        visible = re.sub(r"`[^`\n]*`", "", visible)
        for target in re.findall(r"(?<!!)\]\(([^)]+)\)", visible):
            if target.startswith(("http:", "https:", "mailto:")):
                continue
            dest, _, anchor = target.partition("#")
            dest = unquote(dest)
            path = file.parent / dest if dest else file
            link_count += 1
            if not path.exists():
                errors += (f"{file.relative_to(ROOT)}: missing link {target}",)
                continue
            if anchor and path.suffix.lower() == ".md":
                anchor_count += 1
                anchor = unquote(anchor)
                available = headings(path.read_text(encoding="utf-8"))
                if anchor not in available and anchor not in [slug(h) for h in available]:
                    errors += (f"{file.relative_to(ROOT)}: missing heading {target}",)
    stats += ({"course": code, "lessons": len(entries), "plannedTitlesMatched": len(plan_rows)},)

arithmetic = {
    "neuro_frequencies": 2 / 0.1 == 20 and 5 / 0.1 == 50,
    "behav_annual": 11 * 20 == 220 and 12 * 18 == 216,
    "econ_costs": 40 + 30 == 70 and (40 + 70) / 20 == 5.5,
    "econ_productivity": 20 / 4 == 5 and 30 / 8 == 3.75,
    "econ_step_cost": 40 + 50 + 100 == 190 and (190 - 110) / 10 == 8,
    "econ_nominal_real": 100 * 2 == 200 and 100 * 3 == 300,
    "econ_unemployment": 20 / (80 + 20) == 0.2,
    "media_percentages": 60 - 40 == 20 and (60 - 40) / 40 == 0.5,
    "research_means": mean([30, 40, 50]) == 40 and mean([20, 35, 65]) == 40,
    "phys_liters": 70 * 70 / 1000 == 4.9,
    "sleep_minutes": (8 * 60 + 30) - 20 - 30 == 7 * 60 + 40,
    "aiweb_sli_budget": 9920 / 10000 == 0.992 and 10000 - 9920 == 80 and 80 - 50 == 30,
}
errors += tuple(f"arithmetic: {name}" for name, passed in arithmetic.items() if not passed)
report = {
    "verificationDate": TODAY.isoformat(),
    "scope": "112 existing authored units: PLAN/title/H1/frontmatter, source metadata consistency, local files/headings, selected arithmetic; no blanket source audit",
    "sourceAccessDatePreserved": "2026-11-12; no date promotion from this local recheck",
    "courses": stats,
    "lessons": sum(item["lessons"] for item in stats),
    "sourceReferencesCheckedForMetadataOnly": source_refs,
    "localLinks": link_count,
    "localHeadingAnchors": anchor_count,
    "arithmetic": arithmetic,
    "lessonSha256": hashes,
    "errors": errors,
    "passed": not errors,
}
out = ROOT / "research-notes" / "finish-human-verification.json"
out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps({key: report[key] for key in ("lessons", "sourceReferencesCheckedForMetadataOnly", "localLinks", "localHeadingAnchors", "errors", "passed")}, ensure_ascii=False))
raise SystemExit(bool(errors))
