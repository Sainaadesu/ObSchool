"""Verify source/plan/navigation preservation for this authoring change.

Content quality is evidenced separately by the recorded independent readings.
This script never writes learner state or catalog values.
"""
from pathlib import Path
from urllib.parse import unquote
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[3]
AUDIT = Path(__file__).resolve().parent
BASE = ROOT / 'learning/learning-thinking-teaching'
COUNTS = dict(SDL=8, READ=8, THINK=8, WORK=8, TEACH=12, EXPL=8, SPEAK=10, AIP=18)


def read(path):
    return path.read_text(encoding='utf-8-sig')


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def clean(text):
    text = re.sub(r'(?ms)^```[^\n]*\n.*?^```\s*$', '', text)
    return re.sub(r'`[^`\n]*`', '', text)


def anchors(path):
    text = read(path)
    explicit = set(re.findall(r'<a\s+id="([^"]+)"', text))
    headings = re.findall(r'^#{1,6}\s+(.+?)\s*$', text, re.M)
    slugs = {re.sub(r'[^\w\s-]', '', h.lower()).replace(' ', '-') for h in headings}
    return explicit | set(headings) | slugs


def main():
    errors = []
    def check(condition, message):
        if not condition:
            errors.append(message)
    before = json.loads(read(AUDIT / 'before.json'))
    catalog = json.loads(read(ROOT / 'Library/System/catalog.json'))
    overviews = json.loads(read(ROOT / 'Library/System/course-overviews.json'))
    old_catalog = json.loads(read(AUDIT / 'before/Library/System/catalog.json'))
    old_overviews = json.loads(read(AUDIT / 'before/Library/System/course-overviews.json'))
    entries = catalog['entries']
    by_id = {e['id']: e for e in entries}
    check(len(entries) == len(by_id) == 709, 'Catalog count or duplicate ID')
    check(entries[:629] == old_catalog['entries'], 'Old catalog entries changed')
    check(overviews['courses'][:95] == old_overviews['courses'], 'Old overviews changed')
    keys = [c['key'] for c in overviews['courses']]
    check(len(keys) == len(set(keys)) == 103, 'Overview count/keys')
    protected = {p: sha(ROOT / p) == before[p]
                 for p in ['PROGRESS.md', 'Library/Personal/READING.md']}
    for p, value in protected.items():
        check(value, f'Protected file changed: {p}')
    planned = {}
    for plan in ['PLAN.md', 'AI_WORK_PLAN.md']:
        for unit, title in re.findall(r'^\|\s*((?:SDL|READ|THINK|WORK|TEACH|EXPL|SPEAK|AIP)-\d+) · (.*?)\s*\|', read(BASE / plan), re.M):
            check(unit not in planned, f'Duplicate plan ID: {unit}')
            planned[unit] = unit + ' · ' + title
    check(len(planned) == 80, 'Plan inventory is not 80')
    lesson_rows = []
    for code, count in COUNTS.items():
        folder = BASE / 'courses' / code
        lessons = sorted((folder / 'lessons').glob('*.md'))
        expected_ids = [f'{code}-{n:02d}' for n in range(1, count + 1)]
        check([p.stem for p in lessons] == expected_ids, f'{code}: lesson inventory')
        for name in ['README.md', 'SOURCES.md', 'SESSIONS.md', 'CHECKPOINT.md', 'BUILD_STATUS.md']:
            check((folder / name).is_file(), f'{code}: missing {name}')
        for p in lessons:
            content = read(p)
            heading = re.search(r'^# (.+)$', content, re.M)
            heading = heading[1] if heading else ''
            check(heading == planned.get(p.stem), f'{p.stem}: H1 differs from plan')
            e = by_id.get(p.stem, {})
            check(e.get('title') == heading, f'{p.stem}: catalog title')
            check(e.get('path') == p.relative_to(ROOT).as_posix(), f'{p.stem}: catalog path')
            check(e.get('course') == code and e.get('shelf') == '05', f'{p.stem}: course/shelf')
            for field in ['sessions', 'checkpoint', 'materialEvidence', 'catalogPath']:
                check(bool(e.get(field)) and (ROOT / e.get(field, '')).is_file(), f'{p.stem}: {field}')
            card_path = ROOT / e.get('catalogPath', 'missing')
            if card_path.is_file():
                card = read(card_path)
                pairs = dict(entry_id=p.stem, unit_id=e['unitId'], source_path=e['path'],
                    lesson_path=e['path'], material_evidence=e['materialEvidence'], material_status=e['materialStatus'],
                    course=code, order=str(e['order']))
                for key, value in pairs.items():
                    check(re.search(r'^'+key+r': '+re.escape(value)+r'$', card, re.M) is not None,
                          f'{p.stem}: card {key}')
                quoted_pairs = dict(title=e['title'], course_title=e['courseTitle'],
                    shelf=e['shelf'], shelf_title=e['shelfTitle'],
                    lesson='[['+e['path'][:-3]+']]',
                    sessions='[['+e['sessions'][:-3]+']]',
                    checkpoint='[['+e['checkpoint'][:-3]+']]')
                for key, value in quoted_pairs.items():
                    found = re.search(r'^'+key+r': (.+)$', card, re.M)
                    check(found is not None and json.loads(found[1]) == value,
                          f'{p.stem}: quoted card {key}')
                topic_lines = re.search(r'^topics:\n((?:  - .+\n)+)', card, re.M)
                actual_topics = [json.loads(x[4:]) for x in topic_lines[1].splitlines()] if topic_lines else []
                check(actual_topics == e['topics'], f'{p.stem}: topic projection')
                check('primary_route: false' in card and 'review_date:\n' in card,
                      f'{p.stem}: route/date projection')
                check('learning_status: Бүртгэлгүй' in card and 'study_minutes: 0' in card,
                      f'{p.stem}: invented projection')
            check('2026-11-14' in content and re.search(r'https://', content), f'{p.stem}: source/date absent')
            lesson_rows.append(dict(id=p.stem, path=p.relative_to(ROOT).as_posix(),
                                    bytes=p.stat().st_size, sha256=sha(p)))
    files = list(BASE.rglob('*.md'))
    files += [ROOT / by_id[p]['catalogPath'] for p in planned]
    files += [ROOT / f'Library/Courses/05-{code}.md' for code in COUNTS]
    files += [ROOT / p for p in ['README.md', 'AI Course Library.md',
              'Library/05 Сэтгэлгээ ба амьдралын ур чадвар.md',
              'Library/AI_WORKSPACE_GUIDE.md', 'Library/OBSIDIAN_AI_RUNBOOK.md']]
    md_links = wiki_links = anchor_links = 0
    for p in files:
        text = clean(read(p))
        for target in re.findall(r'(?<!!)\[[^\]\n]*\]\(([^)\n]+)\)', text):
            target = unquote(target.strip('<>'))
            if re.match(r'^[a-zA-Z][\w+.-]*:', target):
                continue
            local, _, anchor = target.partition('#')
            dest = (p.parent / local).resolve() if local else p
            md_links += 1
            check(dest.is_file(), f'{p.relative_to(ROOT)}: missing MD link {target}')
            if anchor and dest.is_file() and dest.suffix == '.md':
                anchor_links += 1
                check(anchor in anchors(dest), f'{p.relative_to(ROOT)}: missing anchor {target}')
        for target in re.findall(r'\[\[([^\]\n]+)\]\]', text):
            local = target.split('|')[0].split('#')[0]
            if not local:
                continue
            dest = ROOT / local
            if not dest.suffix:
                dest = dest.with_suffix('.md')
            wiki_links += 1
            check(dest.is_file(), f'{p.relative_to(ROOT)}: missing wiki {local}')
    result = dict(date='2026-11-14', status='passed' if not errors else 'failed',
        planned=COUNTS, plannedTotal=len(planned), actualLessons=len(lesson_rows),
        catalogCount=len(entries), overviewCount=len(keys),
        oldEntriesPreserved=entries[:629] == old_catalog['entries'],
        oldOverviewsPreserved=overviews['courses'][:95] == old_overviews['courses'],
        protectedUnchanged=protected, markdownFilesChecked=len(files),
        localMarkdownLinks=md_links, anchorLinks=anchor_links, wikiLinks=wiki_links,
        lessons=lesson_rows, changedDocumentHashes={p.relative_to(ROOT).as_posix():sha(p) for p in files},
        errors=errors,
        limits=['static verification is not a content-quality proof; independent reviews recorded separately',
                'no learner mastery, retention, live AI calls, audio or human trial',
                'native app scope is recorded separately in native-check.json'])
    (AUDIT / 'verification-final.json').write_text(json.dumps(result, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print(json.dumps({k:v for k,v in result.items() if k not in ['lessons','changedDocumentHashes']}, ensure_ascii=False, indent=2))
    if errors:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
