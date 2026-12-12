"""Split combined guided/independent sessions, preserving lesson source and IDs.

Task-specific document migration. Reuses each existing artifact and criterion;
never creates learner records. Exact pre-edit bytes live in the hidden audit.
"""
from pathlib import Path
import hashlib
import json
import re

VAULT = Path(__file__).resolve().parents[3]
BASE = VAULT / 'learning/extended-curriculum'
BACKUP = VAULT / '.obsidian/library-audit/extended-lessons-2026-11-12/editorial-before/finish-session-before'
prepared = []
for code in ['SYS', 'DEC', 'GAME', 'CAUS', 'PROB', 'MENT']:
    path = BASE / f'courses/{code}/SESSIONS.md'
    original = path.read_bytes()
    text = original.decode('utf-8-sig')
    lines = []
    for line in text.splitlines():
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        if re.fullmatch(rf'{code}-\d+ B', cells[0]) if cells else False:
            assert len(cells) == 7, (code, cells)
            uid = cells[0].split()[0]
            assert cells[2] == 'Хоёр ажлыг дарааллаар оролдох', (uid, 'Already split or unexpected input; inspect first')
            title = f'[{uid}](lessons/{uid}.md)'
            guided = [f'{uid} B', f'{title}: «Чиглүүлэгтэй дадлага» → мөн гарчгийн төгсгөл',
                      'Зөвхөн чиглүүлэгтэй нэг ажлыг оролдох', 'Өөрийн оролдлого ба авсан hint',
                      'Эхлээд өөрөө; гацвал нэг hint', 'Оролдлого/гаралт ба тусламж ил; эхний дутуу алхам нэртэй', 'C']
            independent = [f'{uid} C', f'{title}: «Бие даасан өөрчилсөн ажил» → мөн гарчгийн төгсгөл',
                           'Шинэ нөхцөлд аргаа сонгож нэг бүтээл гаргах', cells[3],
                           'Бэлэн шийдэлгүй; тусламж хэрэглэсэн бол нэрлэнэ', cells[5], 'D']
            lines.extend('| ' + ' | '.join(row) + ' |' for row in [guided, independent])
        elif re.fullmatch(rf'{code}-\d+ C', cells[0]) if cells else False:
            lines.append(line.replace(cells[0], cells[0][:-1] + 'D', 1))
        else:
            lines.append(line)
    replacement = '\n'.join(lines) + '\n'
    unit_ids = re.findall(rf'^\|\s*({code}-\d+)\s+A\s*\|', replacement, re.M)
    for uid in unit_ids:
        phases = re.findall(rf'^\|\s*{uid}\s+([A-D])\s*\|', replacement, re.M)
        assert phases == ['A', 'B', 'C', 'D'], (uid, phases)
        lesson = (BASE / f'courses/{code}/lessons/{uid}.md').read_text(encoding='utf-8-sig')
        headings = re.findall(r'^## (.+)$', lesson, re.M)
        for row in replacement.splitlines():
            if re.match(rf'^\|\s*{uid} [A-D]\s*\|', row):
                for heading in re.findall(r'«([^»]+)»', row.split('|')[2]):
                    assert heading in headings, (uid, heading)
    prepared.append((path, original, replacement, len(unit_ids)))

BACKUP.mkdir(parents=True, exist_ok=True)
receipts = []
for path, original, replacement, units in prepared:
    saved = BACKUP / f'{path.parent.name}-SESSIONS.md'
    assert not saved.exists(), f'Existing snapshot; do not overwrite: {saved}'
    saved.write_bytes(original)
    path.write_text(replacement, encoding='utf-8')
    receipts.append({'course': path.parent.name, 'units': units, 'rows': units * 4,
                     'beforeSha256': hashlib.sha256(original).hexdigest(),
                     'afterSha256': hashlib.sha256(path.read_bytes()).hexdigest()})
(BASE / 'research-notes/finish-session-split.json').write_text(json.dumps({'date': '2026-11-14', 'courses': receipts, 'totalUnits': sum(x['units'] for x in receipts), 'learnerRecordsWritten': False}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'Split {sum(x["units"] for x in receipts)} units into four distinct session purposes; original bytes preserved')
