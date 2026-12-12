"""Meaningful package checks: broken links, fenced examples, and exact ID scope."""

import tempfile
import unittest
import json
import contextlib
import io
from unittest.mock import patch
from pathlib import Path

from verify_course import expected_units, supplemental_ids, local_links, audit_links, included_files, audit_course, main


def complete_fixture(folder):
    entries = []
    for unit in sorted(expected_units()):
        module = unit.split("-")[0]
        path = folder / "lessons" / module / f"{unit}.md"
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(f"# {unit}\n\n[Checkpoint](CHECKPOINT.md)\n[Sessions](SESSIONS.md#{unit.lower()})\n", encoding="utf-8")
        (path.parent / "CHECKPOINT.md").write_text("# Checkpoint\n", encoding="utf-8")
        plan = path.parent / 'SESSIONS.md'
        with plan.open('a', encoding='utf-8') as stream:
            stream.write(f'## {unit}\n\n')
        examples = folder / "examples" / module
        examples.mkdir(parents=True, exist_ok=True)
        (examples / "README.md").write_text("# Setup\n", encoding="utf-8")
        entries.append({"id": unit, "path": f"lessons/{module}/{unit}.md",
                        'sessions': f'lessons/{module}/SESSIONS.md#{unit.lower()}'})
    (folder / "manifest.json").write_text(json.dumps({"units": entries}), encoding="utf-8")
    return entries


class CourseAuditTests(unittest.TestCase):
    def test_numeric_supplement_ids_do_not_depend_on_integer_conversion(self):
        large = 'C06-' + '1' * 5000
        self.assertEqual(supplemental_ids({'supplemental_units': [large]}), ([large], []))
        for zero_or_non_ascii in ['C06-000', 'C06-٠٤']:
            self.assertTrue(supplemental_ids({'supplemental_units': [zero_or_non_ascii]})[1])

    def test_explicit_supplemental_unit_is_accepted_without_removing_baseline(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            entries = complete_fixture(folder)
            unit = 'C06-100'
            lesson = folder / f'lessons/C06/{unit}.md'
            lesson.write_text(f'# {unit}\n[Sessions](SESSIONS.md#{unit.lower()})\n', encoding='utf-8')
            with (folder / 'lessons/C06/SESSIONS.md').open('a', encoding='utf-8') as stream:
                stream.write(f'## {unit}\n')
            entries.append({'id': unit, 'path': f'lessons/C06/{unit}.md',
                            'sessions': f'lessons/C06/SESSIONS.md#{unit.lower()}'})
            (folder / 'manifest.json').write_text(json.dumps({
                'units': entries, 'supplemental_units': [unit]}), encoding='utf-8')
            result = audit_course(folder)
            self.assertEqual(result['expected_units'], 53)
            self.assertEqual(result['actual_units'], 53)
            self.assertEqual(result['errors'], [])
            entries[:] = [entry for entry in entries if entry['id'] != 'C00-01']
            (folder / 'manifest.json').write_text(json.dumps({
                'units': entries, 'supplemental_units': [unit]}), encoding='utf-8')
            self.assertTrue(any('manifest' in e for e in audit_course(folder)['errors']))

    def test_supplemental_manifest_does_not_whitelist_malformed_or_duplicate_ids(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            entries = complete_fixture(folder)
            for bad in ['C06-04', [None], ['C06-01'], ['Z06-04'],
                        ['C06-04', 'C06-04'], ['../../other']]:
                (folder / 'manifest.json').write_text(json.dumps({
                    'units': entries, 'supplemental_units': bad}), encoding='utf-8')
                result = audit_course(folder)
                self.assertTrue(any('supplemental' in e for e in result['errors']), bad)

    def test_session_duplicate_ids_and_lesson_links_are_checked(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            entries = complete_fixture(folder)
            (folder / 'lessons/C01/SESSIONS.md').write_text('## C01-01\n## C01-01\n', encoding='utf-8')
            lesson = folder / 'lessons/C02/C02-01.md'
            lesson.write_text('# C02-01\n', encoding='utf-8')
            entries[0]['sessions'] = 'wrong.md'
            (folder / 'manifest.json').write_text(json.dumps({'units': entries}), encoding='utf-8')
            errors = audit_course(folder)['errors']
            for phrase in ('session plan unit IDs mismatch: C01', 'link its session plan exactly once', 'session path mismatch'):
                self.assertTrue(any(phrase in error for error in errors), phrase)

    def test_missing_session_plan_is_not_a_complete_course(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            complete_fixture(folder)
            (folder / 'lessons/C02/SESSIONS.md').unlink(missing_ok=True)
            errors = audit_course(folder)['errors']
            self.assertTrue(any('missing session plan: C02' in error for error in errors))

    def test_original_baseline_has_52_units(self):
        units = expected_units()
        self.assertEqual(len(units), 52)
        self.assertIn("C00-01", units)
        self.assertNotIn("C00-02", units)
        self.assertIn("A04-03", units)

    def test_fenced_and_inline_code_are_not_links(self):
        text = "[real](real.md)\n```js\n[x](fake.md)\n```\n`[y](fake2.md)`"
        self.assertEqual(local_links(text), ["real.md"])

    def test_remote_and_anchor_are_ignored(self):
        text = "[web](https://example.com) [jump](#one) [local](a.md#one)"
        self.assertEqual(local_links(text), ["a.md#one"])

    def test_missing_link_reports_source_and_target(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "lesson.md"
            source.write_text("[missing](nope.md)", encoding="utf-8")
            errors = audit_links(source)
            self.assertEqual(len(errors), 1)
            self.assertIn("nope.md", errors[0])
            self.assertIn("lesson.md", errors[0])

    def test_relative_existing_file_and_encoded_space_resolve(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            (folder / "demo file.py").write_text("pass", encoding="utf-8")
            source = folder / "lesson.md"
            source.write_text("[demo](demo%20file.py#unused)", encoding="utf-8")
            self.assertEqual(audit_links(source), [])

    def test_angle_bracket_link_keeps_spaces(self):
        self.assertEqual(local_links('[demo](<demo file.py> "title")'), ["demo file.py"])

    def test_dependency_and_qa_trees_are_excluded(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            for name in (".venv", "node_modules", ".qa", ".qa-venv"):
                nested = folder / name
                nested.mkdir()
                (nested / "not_course.py").write_text("broken (", encoding="utf-8")
            demo = folder / "demo.py"
            demo.write_text("print(1)", encoding="utf-8")
            self.assertEqual(included_files(folder), [demo])

    def test_missing_course_and_bad_python_are_reported_together(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            (folder / "broken.py").write_text("def broken(:", encoding="utf-8")
            report = audit_course(folder)
            self.assertEqual(report["actual_units"], 0)
            self.assertIn("missing lesson: C00-01", report["errors"])
            self.assertTrue(any("Python syntax" in error for error in report["errors"]))

    def test_malformed_manifest_is_reported_without_crashing(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            (folder / "manifest.json").write_text("not json", encoding="utf-8")
            report = audit_course(folder)
            self.assertTrue(any("manifest" in error for error in report["errors"]))

    def test_complete_package_is_accepted_and_cli_writes_json(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            complete_fixture(folder)
            (folder / "demo.py").write_text("print('Өү')\n", encoding="utf-8")
            output = folder / "report.json"
            with patch("sys.argv", ["verify", "--root", str(folder), "--json", str(output)]):
                with contextlib.redirect_stdout(io.StringIO()):
                    self.assertEqual(main(), 0)
            report = json.loads(output.read_text(encoding="utf-8"))
            self.assertEqual(report["actual_units"], 52)
            self.assertEqual(report["python_syntax"], 1)
            self.assertEqual(report["errors"], [])

    def test_partial_or_corrupt_package_fails_informatively(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            complete_fixture(folder)
            lesson = folder / "lessons/C01/C01-01.md"
            lesson.write_text("# bad\n\ufffd\n```python\n", encoding="utf-8")
            (folder / "lessons/C00/C00-01.md").unlink()
            (folder / "lessons/C00/C99-01.md").write_text("# unexpected", encoding="utf-8")
            (folder / "examples/C01/README.md").unlink()
            (folder / "lessons/C01/CHECKPOINT.md").unlink()
            report = audit_course(folder)
            for phrase in ("missing lesson: C00-01", "unexpected lesson ID", "replacement character", "unbalanced code fence", "missing checkpoint", "missing example setup"):
                self.assertTrue(any(phrase in error for error in report["errors"]), phrase)

    def test_manifest_schema_duplicates_and_path_tampering(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            entries = complete_fixture(folder)
            path = folder / "manifest.json"
            for invalid in ([], {"units": {}}, {"units": [None]}, {"units": [{"id": 1}]}):
                path.write_text(json.dumps(invalid), encoding="utf-8")
                self.assertTrue(any("manifest" in error for error in audit_course(folder)["errors"]))
            entries[0]["path"] = "../outside.md"
            entries.append(entries[0])
            path.write_text(json.dumps({"units": entries}), encoding="utf-8")
            errors = audit_course(folder)["errors"]
            self.assertTrue(any("duplicate" in error for error in errors))
            self.assertTrue(any("path mismatch" in error for error in errors))

    def test_duplicate_copy_in_wrong_module_is_not_silently_accepted(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            complete_fixture(folder)
            (folder / "lessons/C02/C01-01.md").write_text("# C01-01\n", encoding="utf-8")
            errors = audit_course(folder)["errors"]
            self.assertTrue(any("wrong lesson folder" in error for error in errors))

    def test_node_absence_is_explicit_not_silent_success(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            complete_fixture(folder)
            (folder / "sample.mjs").write_text("console.log(1)", encoding="utf-8")
            with patch("verify_course.shutil.which", return_value=None):
                report = audit_course(folder)
            self.assertTrue(any("Node" in warning for warning in report.get("warnings", [])))
            self.assertEqual(report["javascript_syntax"], 0)

    def test_title_id_must_match_filename(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            complete_fixture(folder)
            (folder / 'lessons/C01/C01-01.md').write_text('# C02-01 wrong unit\n', encoding='utf-8')
            self.assertTrue(any('lesson title ID' in error for error in audit_course(folder)['errors']))


if __name__ == "__main__":
    unittest.main()
