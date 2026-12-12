"""Audit course artifacts without installing dependencies or executing user exercises.

This checks package structure, readable text, relative links, and Python/JS syntax.
It deliberately does not claim runtime, pedagogical correctness, or learner mastery.
"""

import argparse
import ast
import json
import os
import re
import shutil
import subprocess
from pathlib import Path
from urllib.parse import unquote


EXCLUDED = {"node_modules", ".venv", ".qa-venv", "venv", "__pycache__", ".git", ".cache", ".qa", "dist", ".pytest_cache", "test-results", "playwright-report", "htmlcov"}


def expected_units(root=None):
    modules = [f"C{i:02d}" for i in range(14)] + [f"A{i:02d}" for i in range(1, 5)]
    baseline = {
        f"{module}-{unit:02d}"
        for module in modules
        for unit in range(1, 2 if module == "C00" else 4)
    }
    if root is None:
        return baseline
    try:
        data = json.loads((root / 'manifest.json').read_text(encoding='utf-8-sig'))
    except (OSError, ValueError):
        return baseline  # audit_manifest reports the original read/parse failure.
    supplements, _errors = supplemental_ids(data)
    return baseline | set(supplements)


def supplemental_ids(data):
    """An explicit extension list adds units; the original baseline stays mandatory."""
    if not isinstance(data, dict):
        return [], ['manifest: supplemental units require an object']
    values = data.get('supplemental_units', [])
    if not isinstance(values, list):
        return [], ['manifest: supplemental_units must be an array']
    baseline = expected_units()
    modules = {unit.split('-')[0] for unit in baseline}
    valid, errors = [], []
    for unit in values:
        if (not isinstance(unit, str) or not re.fullmatch(r'[CA][0-9]{2}-[0-9]{2,}', unit)
                or unit.split('-')[0] not in modules or not re.search(r'[1-9]', unit.split('-')[1])
                or unit in baseline or unit in valid):
            errors.append('manifest: invalid or duplicate supplemental unit ID')
        else:
            valid = valid + [unit]
    return valid, errors


def local_links(text):
    text = re.sub(r"(?ms)^\s*(`{3,}|~{3,})[^\n]*\n.*?^\s*\1\s*$", "", text)
    text = re.sub(r"(`+).*?\1", "", text, flags=re.S)
    matches = re.findall(r"\[[^\]\n]+\]\(\s*(?:<([^>\n]+)>|([^\s)]+))(?:\s+[^)]*)?\)", text)
    targets = [angle or plain for angle, plain in matches]
    return [
        value for value in targets
        if not value.startswith("#")
        and not re.match(r"[a-zA-Z][a-zA-Z0-9+.-]*:", value)
    ]


def audit_links(path):
    text = path.read_text(encoding="utf-8-sig")
    errors = []
    for target in local_links(text):
        clean = unquote(target.split("#", 1)[0].split("?", 1)[0])
        if clean and not (path.parent / clean).resolve().exists():
            errors.append(f"{path}: missing link target {target}")
    return errors


def included_files(root):
    paths = []
    for folder, dirs, files in os.walk(root, followlinks=False):
        dirs[:] = [name for name in dirs if name not in EXCLUDED]
        paths.extend(Path(folder) / name for name in files)
    return paths


def audit_manifest(root, units):
    path = root / "manifest.json"
    try:
        data = json.loads(path.read_text(encoding="utf-8-sig"))
    except (OSError, ValueError) as error:
        return [f"manifest: {error}"]
    if not isinstance(data, dict) or not isinstance(data.get("units"), list):
        return ["manifest: object with units array required"]
    entries = data["units"]
    if not all(isinstance(entry, dict) and isinstance(entry.get("id"), str) for entry in entries):
        return ["manifest: each unit needs an id string"]
    ids = [entry["id"] for entry in entries]
    errors = []
    _supplements, supplemental_errors = supplemental_ids(data)
    errors = errors + supplemental_errors
    if len(ids) != len(set(ids)) or set(ids) != units:
        errors.append("manifest: duplicate, missing, or unexpected unit IDs")
    for entry in entries:
        unit = entry["id"]
        expected = f"lessons/{unit.split('-')[0]}/{unit}.md"
        if entry.get("path") != expected:
            errors.append(f"manifest: path mismatch for {unit}")
        session_path = f"lessons/{unit.split('-')[0]}/SESSIONS.md#{unit.lower()}"
        if entry.get('sessions') != session_path:
            errors.append(f'manifest: session path mismatch for {unit}')
    return errors


def audit_sessions(root, modules, units):
    errors = []
    for module in modules:
        path = root / 'lessons' / module / 'SESSIONS.md'
        if not path.is_file():
            errors.append(f'missing session plan: {module}')
            continue
        ids = re.findall(r'^##\s+([CA]\d{2}-\d{2,})\s*$', path.read_text(encoding='utf-8-sig'), re.M)
        expected = {unit for unit in units if unit.startswith(module + '-')}
        if set(ids) != expected or len(ids) != len(set(ids)):
            errors.append(f'session plan unit IDs mismatch: {module}')
    return errors


def audit_files(root):
    errors = []
    warnings = []
    counts = {"markdown": 0, "python_syntax": 0, "javascript_syntax": 0}
    node = shutil.which("node")
    for path in included_files(root):
        if path.suffix.lower() == ".md":
            counts["markdown"] += 1
            text = path.read_text(encoding="utf-8-sig")
            if "\ufffd" in text:
                errors.append(f"replacement character: {path}")
            if len(re.findall(r"^```", text, re.M)) % 2:
                errors.append(f"unbalanced code fence: {path}")
            errors.extend(audit_links(path))
        if path.suffix == ".py":
            try:
                ast.parse(path.read_text(encoding="utf-8-sig"), filename=str(path))
                counts["python_syntax"] += 1
            except SyntaxError as error:
                errors.append(f"Python syntax: {path}:{error.lineno}: {error.msg}")
        if path.suffix in {".js", ".mjs", ".cjs"} and node:
            checked = subprocess.run(
                [node, "--check", str(path)], capture_output=True, text=True,
                encoding="utf-8", timeout=30, check=False,
            )
            if checked.returncode:
                errors.append(f"JS syntax: {path}: {checked.stderr.strip()}")
            else:
                counts["javascript_syntax"] += 1
        elif path.suffix in {".js", ".mjs", ".cjs"}:
            warnings = ["Node.js unavailable: plain-JS syntax was not checked."]
    return counts, errors, warnings


def audit_course(root):
    errors = []
    units = expected_units(root)
    errors.extend(audit_manifest(root, units))
    lesson_files = list((root / "lessons").glob("*/*-*.md"))
    actual = {path.stem for path in lesson_files}
    for path in lesson_files:
        text = path.read_text(encoding='utf-8-sig')
        if path.parent.name != path.stem.split("-", 1)[0]:
            errors.append(f"wrong lesson folder: {path}")
        if not re.search(r"^#\s+" + re.escape(path.stem) + r"\b", text, re.M):
            errors.append(f"lesson title ID does not match filename: {path}")
        if local_links(text).count(f'SESSIONS.md#{path.stem.lower()}') != 1:
            errors.append(f'lesson must link its session plan exactly once: {path}')
    for missing in sorted(units - actual):
        errors.append(f"missing lesson: {missing}")
    for extra in sorted(actual - units):
        errors.append(f"unexpected lesson ID: {extra}")
    modules = sorted({unit.split("-", 1)[0] for unit in units})
    errors.extend(audit_sessions(root, modules, units))
    for module in modules:
        if not (root / "lessons" / module / "CHECKPOINT.md").is_file():
            errors.append(f"missing checkpoint: {module}")
        if not (root / "examples" / module / "README.md").is_file():
            errors.append(f"missing example setup: {module}")
    counts, file_errors, warnings = audit_files(root)
    errors = errors + file_errors
    return {
        "expected_units": len(units), "actual_units": len(actual),
        "modules": len(modules), **counts, "errors": errors, "warnings": warnings,
        "limits": "Structure/links/Python and plain-JS syntax only; no TS/JSX build, dependency install, runtime or learner assessment.",
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--json", type=Path, help="Optional output report path")
    args = parser.parse_args()
    report = audit_course(args.root.resolve())
    output = json.dumps(report, ensure_ascii=False, indent=2)
    print(output)
    if args.json:
        args.json.write_text(output + "\n", encoding="utf-8")
    return 1 if report["errors"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
