"""Publish completed lesson metadata, preserving all pre-existing catalog entries.

This is a task-specific document migration, not a learner-progress writer.
Run only after every planned source and its course support files exist.
"""
from pathlib import Path
import hashlib
import json
import os
import re
import sys
import uuid

VAULT = Path(__file__).resolve().parents[3]
BASE = VAULT / 'learning/extended-curriculum'
BACKUP = VAULT / '.obsidian/library-audit/extended-lessons-2026-11-12'
DATE = '2026-11-13'
SHELF_TITLE = 'Өргөтгөсөн сургалт'
GROUPS = {
    'thinking': 'Сэтгэн бодох арга', 'computer-science': 'Компьютерын шинжлэх ухаан',
    'mind-language': 'Тархи, зан үйл, хэл', 'philosophy-society': 'Философи ба нийгэм',
    'practical-life': 'Судалгаа ба амьдрал', 'ai-web': 'AI-тай веб бүтээх',
}


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def planned_rows(code):
    text = (BASE / f'courses/{code}/PLAN.md').read_text(encoding='utf-8-sig')
    return [[value.strip() for value in line.split('|')[1:-1]]
            for line in text.splitlines() if re.match(rf'^\|\s*{code}-\d+\s*\|', line)]


def publish(dry_run=False):
    before_hashes = read_json(BACKUP / 'before-hashes.json')

    def check_learner_files():
        for name in ['PROGRESS.md', 'Library/Personal/READING.md']:
            assert hashlib.sha256((VAULT / name).read_bytes()).hexdigest() == before_hashes[name], name

    check_learner_files()
    inventory = read_json(BASE / 'course-index.json')
    old_catalog = read_json(BACKUP / 'before/Library/System/catalog.json')
    catalog_path = VAULT / 'Library/System/catalog.json'
    original_catalog_bytes = catalog_path.read_bytes()
    catalog = read_json(catalog_path)
    old_entries = old_catalog['entries']
    # Re-running this migration is allowed, editing/removing prior catalog rows is not.
    assert catalog['entries'][:len(old_entries)] == old_entries, 'Pre-existing catalog changed: reconcile first'
    planned_sequence = [row[0] for course in inventory['courses'] for row in planned_rows(course['code'])]
    planned_ids = set(planned_sequence)
    assert len(planned_sequence) == len(planned_ids) == inventory['plannedUnits'] == 288, 'planned ID collision or count mismatch'
    old_ids = {entry['id'] for entry in old_entries}
    assert old_ids.isdisjoint(planned_ids), 'planned/registered ID collision'
    allowed_ids = old_ids | planned_ids
    assert all(entry['id'] in allowed_ids for entry in catalog['entries']), 'Unrelated new catalog rows found: preserve/reconcile first'
    overviews_path = VAULT / 'Library/System/course-overviews.json'
    original_overview_bytes = overviews_path.read_bytes()
    overviews = read_json(overviews_path)
    planned_keys = {f"06:{course['code']}" for course in inventory['courses']}
    assert all(item['key'] in planned_keys for item in overviews['courses'] if item['shelf'] == '06'), 'Unrelated shelf06overview found'
    preexisting = [c for c in overviews['courses'] if c['shelf'] != '06']
    new_entries, new_overviews, written = [], [], []
    outputs = {}

    def prepare_output(target, content):
        assert target.resolve().is_relative_to(VAULT.resolve()), target
        assert target not in outputs, f'duplicate output path collision: {target}'
        outputs[target] = content.encode('utf-8')

    order = max(entry['order'] for entry in old_entries)
    for course in inventory['courses']:
        code = course['code']
        folder = BASE / 'courses' / code
        support = ['README.md', 'SESSIONS.md', 'CHECKPOINT.md', 'BUILD_STATUS.md', 'lesson-manifest.json']
        assert all((folder / name).is_file() for name in support), f'{code}: support incomplete'
        rows = planned_rows(code)
        assert len(rows) == course['units'], code
        manifest = read_json(folder / 'lesson-manifest.json')
        listed = manifest.get('entries', manifest.get('lessons', []))
        assert {x['id'] for x in listed} == {row[0] for row in rows}, f'{code}: manifest mismatch'
        for row in rows:
            uid, topic = row[:2]
            source = folder / 'lessons' / f'{uid}.md'
            text = source.read_text(encoding='utf-8-sig')
            assert re.search(rf'^# {uid}\s*[·—–-]', text, re.M), f'{uid}: H1 missing'
            assert len(text) > 2500, f'{uid}: inspect unusually short source'
            order += 1
            title = re.search(r'^# (.+)$', text, re.M).group(1)
            path = source.relative_to(VAULT).as_posix()
            root = f'learning/extended-curriculum/courses/{code}'
            entry = {'id': uid, 'unitId': uid, 'title': title, 'path': path,
                     'course': code, 'courseTitle': course['title'], 'shelf': '06',
                     'shelfTitle': SHELF_TITLE, 'topics': [GROUPS.get(course['group'], course['title'])],
                     'order': order, 'primaryRoute': False,
                     'materialStatus': 'material_ready',
                     'sessions': f'{root}/SESSIONS.md', 'checkpoint': f'{root}/CHECKPOINT.md',
                     'materialEvidence': f'{root}/BUILD_STATUS.md',
                     'catalogPath': f'Library/Catalog/{uid}.md'}
            new_entries.append(entry)
            q = lambda value: json.dumps(value, ensure_ascii=False)
            source_link = path[:-3]
            frontmatter = f'''---
kind: course-entry
entry_id: {uid}
unit_id: {uid}
title: {q(title)}
course: {code}
course_title: {q(course['title'])}
shelf: "06"
shelf_title: {q(SHELF_TITLE)}
topics:
  - {q(entry['topics'][0])}
lesson: {q('[[' + source_link + ']]')}
lesson_path: {path}
source_path: {path}
material_status: {entry['materialStatus']}
material_evidence: {root}/BUILD_STATUS.md
order: {order}
primary_route: false
sessions: {q('[[' + root + '/SESSIONS]]')}
checkpoint: {q('[[' + root + '/CHECKPOINT]]')}
learning_status: Бүртгэлгүй
review_date:
study_minutes: 0
progress_projection: true
---
# {title}

[[{source_link}|Хичээлийг нээх →]]

[[{root}/SESSIONS|Суулт ба давтлага]] · [[{root}/CHECKPOINT|Шалгуур]] · [[{root}/BUILD_STATUS|Шалгасан хүрээ]]

[[Library/06 Өргөтгөсөн сургалтын төлөвлөгөө|← Тавиур]] · [[AI Course Library|Суралцах төв]]

Бүтэн сургалтын материал; албан эх/бодит runtime-ийн хязгаарыг бэлтгэлийн тайлангаас унш.
Суралцагчийн бодит ахиц [[PROGRESS]]-д; материал бэлтгэсэн нь суралцсан гэсэн үг биш.
'''
            prepare_output(VAULT / entry['catalogPath'], frontmatter)
            written.append(entry['catalogPath'])
        key = f'06:{code}'
        new_overviews.append({'key': key, 'shelf': '06', 'course': code, 'title': course['title'],
                              'audience': 'Өмнөх шаардлагатай жижиг чадвараа тулгаад энэ чиглэлээр суурь/хэрэглээний мэдлэг байгуулах уншигч.',
                              'outcomes': [rows[i][3] for i in sorted({0, len(rows)//2, len(rows)-1})],
                              'prerequisite': '; '.join(course['prerequisites']),
                              'route': ('Албан эхийн сонгосон заалттай8хичээлийг README/SESSIONS-аар үзнэ. Хууль/огноо/баримт/нөхцөлийг тулгана; бодит маргааны хуульчийн үйлчилгээ биш, хэрэглэх үед эхийг дахин нягтална.'
                                        if code == 'LAW' else
                                        'README-ийн бодит хичээлүүдийг PLAN-ийн дарааллаар, SESSIONS-ийн нэг жижиг ажлаар үзнэ. CHECKPOINT-д өөрчилсөн ажил/зайлшгүй нөхцөлийг нотолно. Runtime хязгаар BUILD_STATUS-д; материал бэлэн нь learner mastery биш.'),
                              'sourceRefs': [f'learning/extended-curriculum/courses/{code}/{file}'
                                             for file in ['README.md', 'PLAN.md', 'CHECKPOINT.md', 'BUILD_STATUS.md']]})
        entrance = VAULT / f'Library/Courses/06-{code}.md'
        prepare_output(entrance, f'''---
cssclasses:
  - library-dashboard
  - library-shelf
kind: course-entrance
course_key: "{key}"
---
# Курсийн танилцуулга

[[AI Course Library|← Суралцах төв]] · [[Library/Курсууд|Бүх курс]] · [[learning/extended-curriculum/courses/{code}/README|Энгийн хичээлийн индекс]]

```dataviewjs
await dv.view("Library/System/discover", {{mode:"courses",courseKey:"{key}"}});
```
''')
        written.append(entrance.relative_to(VAULT).as_posix())
    assert len(new_entries) == inventory['plannedUnits'] == 288
    assert len({e['id'] for e in old_entries + new_entries}) == len(old_entries) + len(new_entries)
    catalog = {**catalog, 'generated': DATE, 'entries': old_entries + new_entries}
    overviews = {**overviews, 'courses': preexisting + new_overviews}
    prepare_output(catalog_path, json.dumps(catalog, ensure_ascii=False, indent=2)+'\n')
    prepare_output(overviews_path, json.dumps(overviews, ensure_ascii=False, indent=2)+'\n')
    for target, content in outputs.items():
        if target not in [catalog_path, overviews_path] and target.exists():
            assert target.read_bytes() == content, f'Existing output differs; preserve/reconcile: {target}'
    check_learner_files()
    report = {'date': DATE, 'oldEntries': len(old_entries), 'newEntries': len(new_entries),
              'totalEntries': len(catalog['entries']), 'newCourses': len(new_overviews),
              'readyNewEntries': sum(e['materialStatus'] == 'material_ready' for e in new_entries),
              'sourceLimitedReferenceEntries': 0, 'oldEntriesByteEquivalentAsObjects': True,
              'rootProgressUnchanged': True, 'personalReadingUnchanged': True,
              'preflightAllSourcesBeforeWrites': True, 'atomicPerFilePublish': True,
              'writtenPaths': written}
    if dry_run:
        print({**{k: v for k, v in report.items() if k != 'writtenPaths'}, 'dryRun': True})
        return report
    # Stage only after every source, ID, output collision and protected record passed.
    staging = BACKUP / 'staged' / uuid.uuid4().hex
    for target, content in outputs.items():
        staged = staging / target.relative_to(VAULT)
        staged.parent.mkdir(parents=True, exist_ok=True)
        staged.write_bytes(content)
    assert catalog_path.read_bytes() == original_catalog_bytes, 'Catalog changed during preflight'
    assert overviews_path.read_bytes() == original_overview_bytes, 'Overview registry changed during preflight'
    check_learner_files()
    for target in outputs:
        target.parent.mkdir(parents=True, exist_ok=True)
        os.replace(staging / target.relative_to(VAULT), target)
    check_learner_files()
    (BASE / 'research-notes/library-integration.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    print({k: v for k, v in report.items() if k != 'writtenPaths'})


if __name__ == '__main__':
    publish(dry_run='--check' in sys.argv)
