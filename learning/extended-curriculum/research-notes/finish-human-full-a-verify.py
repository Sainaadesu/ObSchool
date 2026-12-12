"""Scoped closure metadata/link receipt; no learner-data or lesson renderer."""
from pathlib import Path
from hashlib import sha256
from urllib.parse import unquote
import json
import re

BASE = Path(__file__).resolve().parents[1]
CODES = 'NEURO SOCPSY BEHAV MIND LING RES'.split()
IDS = 'NEURO-05 NEURO-08 SOCPSY-03 SOCPSY-05 SOCPSY-07 BEHAV-03 BEHAV-05 MIND-05 LING-04 LING-07 LING-08 RES-05 RES-06'.split()
NOTES = BASE / 'research-notes'
before = json.loads((NOTES / 'finish-human-full-a-before/before-hashes.json').read_text(encoding='utf-8-sig'))
source_additions = {
    'LING-04': {'name': 'Essentials of Linguistics 2e · 6.4 Constituency tests', 'url': 'https://ecampusontario.pressbooks.pub/essentialsoflinguistics2/chapter/identifying-phrases-constituency-tests/', 'section': 'Replacement tests; Answers to questions', 'checkedDate': '2026-11-13'},
    'LING-08': {'name': 'SEP · Indexicals', 'url': 'https://plato.stanford.edu/entries/indexicals/', 'section': 'Introduction; 1.1 context-sensitive reference; 4.4 Answering Machine Cases', 'checkedDate': '2026-11-13'},
    'RES-06': {'name': 'COS · Preregistration', 'url': 'https://www.cos.io/initiatives/prereg', 'section': 'What is Preregistration?; Planned/Unplanned Research; When Can You Preregister?; Transparent Changes', 'checkedDate': '2026-11-13'},
}
closure_hashes = {}
all_hashes = {}
errors = []
links = 0
for code in CODES:
    folder = BASE / 'courses' / code
    path = folder / 'lesson-manifest.json'
    manifest = json.loads(path.read_text(encoding='utf-8-sig'))
    lessons = manifest['lessons']
    updated = []
    for row in lessons:
        result = {**row,
            'independentReview': 'reported_full_text_pedagogical_review_with_scoped_closure',
            'independentReviewDate': '2026-11-13',
            'independentReviewScope': 'Previous finish_human_review_a worker reported full48 PLAN/body read; closure worker directly reread13 changed units and checked metadata/links of48, not a fresh full48 scientific audit',
            'independentReviewEvidence': '../../research-notes/finish-human-full-a.md'}
        sources = list(row['sources'])
        if row['id'] in source_additions:
            extra = source_additions[row['id']]
            sources = [source for source in sources if source['url'] != extra['url']] + [extra]
        if row['id'] in ['LING-07', 'RES-05']:
            sources = [{**source, 'lastRecheckedDate': '2026-11-13', 'recheckScope': 'Selected canonical section only; original access date retained'} for source in sources]
        result['sources'] = sources
        updated.append(result)
        lesson = folder / row['path']
        text = lesson.read_text(encoding='utf-8-sig')
        digest = sha256(lesson.read_bytes()).hexdigest()
        rel = str(lesson.relative_to(BASE)).replace('\\', '/')
        all_hashes[rel] = digest
        if row['id'] in IDS:
            closure_hashes[rel] = digest
        if not re.search(rf'^# {re.escape(row["id"])} · {re.escape(row["title"])}\s*$', text, re.M):
            errors.append(f'{row["id"]}: title mismatch')
        for source in sources:
            if source['url'] not in text:
                errors.append(f'{row["id"]}: source missing in canonical text')
    path.write_text(json.dumps({**manifest, 'lessons': updated}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    status = folder / 'BUILD_STATUS.md'
    text = status.read_text(encoding='utf-8-sig')
    heading = '## 2026-11-13 · Бүтэн уншлагын олдворын хаалт'
    if heading not in text:
        status.write_text(text.rstrip() + '\n\n' + heading + '\n\nӨмнөх worker-ийн нийт48 эхийн педагогикийн бүтэн уншлага ба дараах worker-ийн13 өөрчилсөн нэгжийн шууд хаалтын уншлагыг [тайланд](../../research-notes/finish-human-full-a.md) ялгасан. [JSON receipt](../../research-notes/finish-human-full-a.json)-д одоогийн файлын хэш, өөрчилсөн хүрээ, metadata/холбоосын дүн бий. Энэ нь бүх гадаад эхийн шинэ factual audit, хүний судалгаа эсвэл суралцагчийн эзэмшил биш. Анхны source access огноонуудыг бөөнөөр шинэчлээгүй.\n', encoding='utf-8')

for code in CODES:
    for file in (BASE / 'courses' / code).rglob('*.md'):
        text = file.read_text(encoding='utf-8-sig')
        visible = re.sub(r'```[\s\S]*?```', '', text)
        visible = re.sub(r'`[^`\n]*`', '', visible)
        for target in re.findall(r'(?<!!)\]\(([^)]+)\)', visible):
            if re.match(r'[a-z]+:', target):
                continue
            links += 1
            dest = unquote(target.split('#')[0])
            if not (file.parent / dest if dest else file).exists():
                # The report JSON is written immediately after this pass.
                if target != '../../research-notes/finish-human-full-a.json':
                    errors.append(f'{file.relative_to(BASE)}: missing {target}')

changed = {name: {'before': before.get(name), 'after': digest} for name, digest in all_hashes.items() if before.get(name) != digest}
receipt = {
    'date': '2026-11-13',
    'scope': 'Six courses/48 metadata entries and links; direct closure reading of13 changed lesson bodies. Previous worker full48 read is separately attributed in report.',
    'directClosureIds': IDS,
    'reportedPriorFullReadIds': [f'{code}-{n:02}' for code in CODES for n in range(1, 9)],
    'lessonSha256': all_hashes,
    'directClosureSha256': closure_hashes,
    'changedLessonSha256': changed,
    'localLinks': links,
    'errors': errors,
    'freshSourceScope': ['Essentials6.4 replacement/question-answer tests', 'Essentials2.1 social identity/casual style', 'SEP Indexicals introduction/1.1/4.4', 'HHS Belmont selected consent principles', 'COS preregistration selected sections'],
    'failedSourceAccessPreserved': ['Essentials6.3 HTTP403', 'Essentials8.11 HTTP403', 'Essentials10.2 HTTP403'],
    'noLearnerDataOrCatalogWrites': True,
}
(NOTES / 'finish-human-full-a.json').write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'lessons': len(all_hashes), 'directClosure': len(closure_hashes), 'changedLessons': len(changed), 'links': links, 'errors': errors}, ensure_ascii=False))
raise SystemExit(bool(errors))
