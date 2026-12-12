"""Repair navigation after snapshots were moved intact into the hidden audit.

Historical receipt paths remain historical; finish-backup-relocation.json maps
them to current paths and proves unchanged snapshot bytes.
"""
from pathlib import Path
import re

VAULT = Path(__file__).resolve().parents[3]
BASE = VAULT / 'learning/extended-curriculum'
NOTES = BASE / 'research-notes'
HIDDEN = '.obsidian/library-audit/extended-lessons-2026-11-12/editorial-before/'
NAMES = ['finish-human-before', 'finish-human-full-a-before', 'finish-human-full-b-before',
         'finish-philosophy-before', 'finish-soc-hsci-before']
changed = []
for path in [*NOTES.glob('*.md'), *BASE.glob('courses/*/BUILD_STATUS.md')]:
    text = path.read_text(encoding='utf-8-sig')
    updated = text
    for name in NAMES:
        relative_prefix = '../../../' if path.parent == NOTES else '../../../../'
        updated = updated.replace(f']({name}/', f']({relative_prefix}{HIDDEN}{name}/')
        updated = updated.replace(f'../../research-notes/{name}/', f'../../../../{HIDDEN}{name}/')
        updated = updated.replace(f'`{name}/', f'`{HIDDEN}{name}/')
    if updated != text:
        path.write_text(updated, encoding='utf-8')
        changed.append(str(path.relative_to(VAULT)))
print(f'Updated navigation in {len(changed)} evidence documents; no lesson or learner records written')
