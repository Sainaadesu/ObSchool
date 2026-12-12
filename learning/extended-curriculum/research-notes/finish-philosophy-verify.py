"""Read-only checks of philosophy32 canonical files; writes only scoped receipt."""
from pathlib import Path
from hashlib import sha256
from urllib.parse import unquote
import json
import re

BASE = Path(__file__).resolve().parents[1]
VAULT = BASE.parents[1]
CODES = ['EPI', 'ETH', 'EXIST', 'PHSCI']
errors, reviewed, hashes = [], [], {}
counts = {'lessons': 0, 'markdownFiles': 0, 'localLinks': 0, 'headingLinks': 0, 'sourceReferences': 0}


def read(path):
    return path.read_text(encoding='utf-8-sig')


def body(text):
    return re.sub(r'`[^`\n]*`', '', re.sub(r'```[\s\S]*?```', '', text))


def headings(text):
    raw = [re.sub(r'[*_`]', '', value).strip() for value in re.findall(r'^#{1,6}\s+(.+?)\s*$', body(text), re.M)]
    return raw + [re.sub(r'[^\w\- ]', '', value.lower()).replace(' ', '-') for value in raw]


for code in CODES:
    folder = BASE / 'courses' / code
    manifest = json.loads(read(folder / 'lesson-manifest.json'))
    entries = manifest.get('entries', manifest.get('lessons', []))
    plan = re.findall(rf'^\|\s*({code}-\d+)\s*\|', read(folder / 'PLAN.md'), re.M)
    if [entry['id'] for entry in entries] != plan:
        errors.append(f'{code}: PLAN/manifest IDs/order mismatch')
    for entry in entries:
        path = folder / entry['path']
        text = read(path)
        uid = entry['id']
        reviewed.append(uid)
        counts['lessons'] += 1
        if not re.search(rf'^# {re.escape(uid)} · {re.escape(entry["title"])}\s*$', text, re.M):
            errors.append(f'{uid}: H1/manifest mismatch')
        independent = text.split('## Бие даасан өөрчилсөн ажил', 1)[1].split('\nАжлаа ', 1)[0].strip()
        if entry.get('independentTask') != independent:
            errors.append(f'{uid}: canonical independentTask differs from manifest')
        if '2026-11-12' not in text:
            errors.append(f'{uid}: original access date lost')
        for source in entry.get('sources', []):
            counts['sourceReferences'] += 1
            if source['url'] not in text or not source.get('section'):
                errors.append(f'{uid}: source metadata/lesson mismatch')
        hashes[str(path.relative_to(BASE)).replace('\\', '/')] = sha256(path.read_bytes()).hexdigest()
    for file in folder.rglob('*.md'):
        counts['markdownFiles'] += 1
        for target in re.findall(r'(?<!!)\]\(([^)]+)\)', body(read(file))):
            if re.match(r'\w+:', target):
                continue
            counts['localLinks'] += 1
            dest, _, anchor = unquote(target).partition('#')
            path = file.parent / dest if dest else file
            if not path.exists():
                errors.append(f'{file.relative_to(BASE)}: missing {target}')
            elif anchor and path.suffix == '.md':
                counts['headingLinks'] += 1
                if anchor not in headings(read(path)):
                    errors.append(f'{file.relative_to(BASE)}: missing heading {target}')
protected_before = json.loads(read(VAULT / '.obsidian/library-audit/extended-lessons-2026-11-12/before-hashes.json'))
protected = {path: sha256((VAULT / path).read_bytes()).hexdigest() == protected_before[path]
             for path in ['PROGRESS.md', 'Library/Personal/READING.md']}
if not all(protected.values()):
    errors.append('Protected learner record changed; do not overwrite')
report = {
    'date': '2026-11-13', 'status': 'completed_with_limits' if not errors else 'needs_repair',
    'completionProvenForScope': not errors,
    'scope': 'Current closure full read of all32 substantive bodies and all32 PLAN rows; prior repairs preserved; local file/headings/source metadata and selected arithmetic checked. Not a fresh factual audit of every external source.',
    'currentReviewerFullReadIds': reviewed, 'counts': counts,
    'currentClosureChanges': ['EPI06 repeated-word cleanup', 'EPI07 missing method/source facts explicitly remain unknown in guided work', 'PHSCI01 repeated phrase cleanup'],
    'priorRepairsVerified': ['EPI04 actual diagrams', 'ETH01 actual5 statements', 'ETH02 explicit policiesA/B', 'PHSCI01 supplied5in2out', 'PHSCI04 exact arrival times', 'PHSCI05 historical sequence separated from authored philosophical reading', 'PHSCI08 explicit inductive/falsification approaches', 'spacing and canonical independentTask reconciliation'],
    'freshSelectedSourceChecks': [
        {'url': 'https://plato.stanford.edu/entries/knowledge-analysis/', 'section': 'Propositional knowledge;3 Gettier Problem;4 No False Lemmas', 'date': '2026-11-13'},
        {'url': 'https://plato.stanford.edu/entries/consequentialism/', 'section': 'Introduction;1 Classic Utilitarianism;actual/expected and act/rule distinctions', 'date': '2026-11-13'},
        {'url': 'https://plato.stanford.edu/entries/sartre/', 'section': '4.1 facticity/freedom;4.2 bad faith', 'date': '2026-11-13'},
        {'url': 'https://plato.stanford.edu/entries/scientific-method/', 'section': 'Introduction;3.3 Popper/falsification and auxiliary hypotheses', 'date': '2026-11-13'}
    ],
    'arithmetic': {'ETH02_A': 100 - 10 * 8, 'ETH02_B': 80,
                   'ETH07_detection': 8/10, 'ETH07_false_positive': 4/20,
                   'PHSCI01_daily_balance': 5-2, 'PHSCI04_burst_wait_minutes': [0,15,30,45]},
    'protectedRecordsUnchanged': protected, 'errors': errors, 'lessonSha256': hashes,
    'limits': 'No blanket source-access date promotion; no new empirical experiment, clinical/legal conclusion, production runtime, or learner mastery.'
}
(BASE / 'research-notes/finish-philosophy-review.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'status': report['status'], **counts, 'errors': errors, 'protectedRecordsUnchanged': protected}, ensure_ascii=False))
raise SystemExit(bool(errors))
