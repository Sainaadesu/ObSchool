"""Read-only acceptance checks of all planned sources and their Library routes.

Metadata/link checks cannot certify every scientific statement or learner mastery.
Only the dated JSON evidence report is written; protected records are read only.
"""
from pathlib import Path
from datetime import date
from urllib.parse import unquote
import hashlib
import json
import re

VAULT = Path(__file__).resolve().parents[3]
BASE = VAULT / 'learning/extended-curriculum'
NOTES = BASE / 'research-notes'
BACKUP = VAULT / '.obsidian/library-audit/extended-lessons-2026-11-12'
TODAY = date.today().isoformat()
errors = []
stats = {'courses': 0, 'lessons': 0, 'sourceReferences': 0,
         'markdownFiles': 0, 'localLinks': 0, 'headingLinks': 0, 'wikiLinks': 0,
         'sessionUnitPackages': 0, 'sessionQuotedHeadings': 0}
hashes = {}


def read(path):
    return path.read_text(encoding='utf-8-sig')


def data(path):
    return json.loads(read(path))


def require(condition, message):
    if not condition:
        errors.append(message)


def visible(text):
    return re.sub(r'`[^`\n]*`', '', re.sub(r'```[\s\S]*?```', '', text))


def headings(path):
    titles = re.findall(r'^#{1,6}\s+(.+?)\s*$', visible(read(path)), re.M)
    plain = [re.sub(r'[*_`]', '', x).strip() for x in titles]
    slugs = [re.sub(r'[^\w\- ]', '', x.lower()).replace(' ', '-') for x in plain]
    return plain + slugs


def check_target(source, target, wiki=False):
    destination, _, anchor = unquote(target).partition('#')
    path = VAULT / destination if wiki else source.parent / destination
    if not destination:
        path = source
    if wiki and not path.exists() and not path.suffix:
        path = path.with_suffix('.md')
    require(path.exists(), f'{source.relative_to(VAULT)}: missing target {target}')
    if anchor and path.is_file() and path.suffix == '.md':
        stats['headingLinks'] += 1
        require(anchor in headings(path), f'{source.relative_to(VAULT)}: missing heading {target}')


inventory = data(BASE / 'course-index.json')
catalog = data(VAULT / 'Library/System/catalog.json')['entries']
old_entries = data(BACKUP / 'before/Library/System/catalog.json')['entries']
overviews = data(VAULT / 'Library/System/course-overviews.json')['courses']
planned_ids = []
files = set(BASE.glob('*.md'))
files.update(NOTES.glob('finish-*.md'))
files.add(NOTES / 'README.md')
for course in inventory['courses']:
    code = course['code']
    folder = BASE / 'courses' / code
    stats['courses'] += 1
    plan_ids = re.findall(rf'^\|\s*({code}-\d+)\s*\|', read(folder / 'PLAN.md'), re.M)
    planned_ids.extend(plan_ids)
    manifest = data(folder / 'lesson-manifest.json')
    entries = manifest.get('entries', manifest.get('lessons', []))
    require([e['id'] for e in entries] == plan_ids, f'{code}: manifest IDs/order differ from PLAN')
    require(len(entries) == course['units'], f'{code}: unit count')
    require(course.get('writtenUnits') == len(entries), f'{code}: inventory written count')
    for name in ['README.md', 'SESSIONS.md', 'CHECKPOINT.md', 'BUILD_STATUS.md']:
        require((folder / name).is_file(), f'{code}: missing {name}')
    session_text = read(folder / 'SESSIONS.md')
    session_ids = set(re.findall(rf'{code}-\d+', session_text))
    require(set(plan_ids) <= session_ids, f'{code}: session unit coverage')
    stats['sessionUnitPackages'] += len(set(plan_ids) & session_ids)
    current_unit = None
    for line in session_text.splitlines():
        match = re.search(rf'{code}-\d+', line)
        if match and match.group() in plan_ids:
            current_unit = match.group()
        if not current_unit:
            continue
        range_text = line.split('|')[2] if line.startswith('|') and len(line.split('|')) > 3 else line.split('Ажил:')[0]
        for heading in re.findall(r'«([^»]+)»', range_text):
            stats['sessionQuotedHeadings'] += 1
            require(heading in headings(folder / f'lessons/{current_unit}.md'), f'{current_unit}: quoted session heading missing: {heading}')
    files.update(folder.rglob('*.md'))
    for entry in entries:
        uid = entry['id']
        path = VAULT / entry['path'] if entry['path'].startswith('learning/') else folder / entry['path']
        text = read(path)
        stats['lessons'] += 1
        require(len(text) >= 2500, f'{uid}: inspect unusually short source')
        require(re.search(rf'^# {re.escape(uid)} · {re.escape(entry["title"])}\s*$', text, re.M), f'{uid}: H1 mismatch')
        # Courses deliberately use different headings and either inline hints,
        # blockquotes, or disclosure sections. Do not impose one HTML layout.
        require(len(re.findall(r'^## ', text, re.M)) >= 6, f'{uid}: incomplete teaching structure')
        require(bool(re.search(r'hint|чиглүүлэг|Сануулга|Эхний сэжүүр', text, re.I)), f'{uid}: no hint/teaching support')
        require(bool(entry.get('sources')), f'{uid}: no source metadata')
        for source in entry.get('sources', []):
            stats['sourceReferences'] += 1
            require(source.get('url', '').startswith(('http://', 'https://')), f'{uid}: source URL')
            require(source.get('url', '') in text, f'{uid}: source not linked in canonical lesson')
            require(bool(source.get('section')), f'{uid}: exact source locator missing')
            checked = source.get('checkedDate', entry.get('sourceCheckedDate', manifest.get('preparedDate', manifest.get('preparedOn'))))
            require(bool(checked) and checked <= TODAY, f'{uid}: source date missing/future')
        hashes[str(path.relative_to(VAULT)).replace('\\', '/')] = hashlib.sha256(path.read_bytes()).hexdigest()
        files.add(VAULT / f'Library/Catalog/{uid}.md')
    files.add(VAULT / f'Library/Courses/06-{code}.md')

files.update(VAULT / path for path in [
    'AGENTS.md', 'Library/AI_WORKSPACE_GUIDE.md', 'Library/OBSIDIAN_AI_RUNBOOK.md', 'Library/Хичээлийн каталог.md',
    'Library/06 Өргөтгөсөн сургалтын төлөвлөгөө.md'])
for file in sorted(files):
    if not file.is_file():
        errors.append(f'missing navigation file {file}')
        continue
    stats['markdownFiles'] += 1
    text = visible(read(file))
    for target in re.findall(r'(?<!!)\]\(([^)]+)\)', text):
        target = target.strip().strip('<>')
        if re.match(r'[a-zA-Z][a-zA-Z0-9+.-]*:', target):
            continue
        stats['localLinks'] += 1
        check_target(file, target)
    for target in re.findall(r'\[\[([^\]|]+)(?:\|[^\]]*)?\]\]', text):
        stats['wikiLinks'] += 1
        check_target(file, target, wiki=True)

require(len(planned_ids) == len(set(planned_ids)) == 288, 'planned IDs count/collision')
require(stats['courses'] == 34 and stats['lessons'] == 288, 'scope count')
new_entries = [entry for entry in catalog if entry['shelf'] == '06']
require({e['id'] for e in new_entries} == set(planned_ids), 'catalog new IDs differ')
require(len(catalog) == 629 and len(overviews) == 95, 'global catalog/course count')
require(catalog[:len(old_entries)] == old_entries, 'old catalog objects/order changed')
require(len({e['id'] for e in catalog}) == len(catalog), 'catalog ID collision')
protected = data(BACKUP / 'before-hashes.json')
record_checks = {name: hashlib.sha256((VAULT / name).read_bytes()).hexdigest() == protected[name]
                 for name in ['PROGRESS.md', 'Library/Personal/READING.md']}
for name, unchanged in record_checks.items():
    require(unchanged, f'protected record changed: {name}')
report = {'date': TODAY, 'scope': 'all34/all288 canonical metadata, local file/headings/wiki routes, old catalog and protected-record invariants; no blanket factual/runtime certification',
          'stats': stats, 'catalogEntries': len(catalog), 'courseOverviews': len(overviews),
          'oldEntriesPreserved': catalog[:len(old_entries)] == old_entries,
          'protectedRecordsUnchanged': record_checks, 'errors': errors, 'lessonSha256': hashes}
(NOTES / 'finish-global-verification.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({**stats, 'errors': errors, 'protectedRecordsUnchanged': record_checks}, ensure_ascii=False))
raise SystemExit(bool(errors))
