"""Refresh parent-owned review metadata from current canonical lessons.

Does not render lessons, touch catalog routing, or write learner records.
Original manifests are in vault .obsidian/library-audit/
extended-lessons-2026-11-12/editorial-before/finish-parent-before.
"""
from pathlib import Path
import json
import re

BASE = Path(__file__).resolve().parents[1]
SECTIONS = [
    ['How Involving Users Early Helps; Combine User Involvement with Standards', 'System Modeling'],
    ['How to Involve Users throughout Your Project; Getting a Range of Users; Working with Users', 'Learning outcomes'],
    ['Conformance Requirements', 'Evaluation overview: tools and human evaluation', 'Choosing SLIs and SLOs'],
    ['System Modeling; Data Flow Diagrams', 'Primary Keys; Foreign Keys', 'Least Privileges; Validate Permissions on Every Request'],
    ['SSDF1.1 abstract: secure practices integrated into lifecycle', 'Threat Response; Threat Assessment'],
    ['Using TestClient', 'TestClient reference', 'Transactions: BEGIN; COMMIT; ROLLBACK'],
    ['Unique Constraints; Foreign Keys', 'Transactions', 'Read Committed; serialization failures'],
    ['Deny by Default; Validate Permissions on Every Request; Create Unit and Integration Test Cases', '8.1.1; V8.2', '6.1.1'],
    ['Server-side validation; allowlist validation', 'Output encoding; HTML sanitization', 'Cookie credentials and request-forgery mitigation', 'V4 API and Web Service selected request requirements'],
    ['Associating labels with form controls', '2.1.1 Keyboard: Intent', '2.4.11 Focus Not Obscured (Minimum): Intent', '1.4.3 Contrast (Minimum): Intent', '1.4.10 Reflow: Intent', '3.3.1 Error Identification: Intent', '4.1.3 Status Messages: Intent', '3.3.8 Accessible Authentication (Minimum): Intent'],
    ['Learning outcomes', 'Learning outcomes', 'Learning outcomes', 'Headings and page structure', 'Form error and success notifications', 'Custom properties definition; var()', 'rem and ch definitions'],
    ['Using TestClient', 'Create Unit and Integration Test Cases', 'Evaluation tools and human assessment'],
    ['Serialization failures and retry', 'Indicator and measurement choices'],
    ['Secure lifecycle abstract; document history', 'Restoring the Dump'],
    ['SLI/SLO; Documenting the SLO and Error Budget Policy', 'Restoring the Dump'],
    ['Automated and human assessment', 'Purpose and verification requirements', 'Measurement limits'],
]

for code in ['AIWEB', 'LAW', 'SOC', 'DEC', 'GAME', 'CAUS', 'HSCI', 'SYS', 'PROB', 'MENT']:
    path = BASE / f'courses/{code}/lesson-manifest.json'
    manifest = json.loads(path.read_text(encoding='utf-8-sig'))
    rows = manifest.get('entries', manifest.get('lessons'))
    updated = []
    for index, entry in enumerate(rows):
        text = (BASE / f'courses/{code}/lessons/{entry["id"]}.md').read_text(encoding='utf-8-sig')
        task = re.search(r'^## (?:Бие даасан өөрчилсөн ажил|Өөрчилсөн бие даасан ажил)\s*\n([\s\S]*?)(?=^## |\Z)', text, re.M)
        result = dict(entry)
        if 'independentTask' in entry and task:
            result['independentTask'] = task.group(1).split('\n\nАжлаа ')[0].strip()
        if code == 'AIWEB':
            assert len(entry['sources']) == len(SECTIONS[index]), entry['id']
            result['sources'] = [{**source, 'section': section} for source, section in zip(entry['sources'], SECTIONS[index])]
            result.update(independentReview='full_text_pedagogical_review_completed', independentReviewDate='2026-11-13', independentReviewEvidence='../../research-notes/finish-human-review.md', independentReviewScope='All16 full lesson bodies and PLAN alignment; fresh runtime evidence is separately reported, not learner or AT certification')
        elif code == 'LAW':
            result.update(independentReview='selected_scope_full_text_review_completed', independentReviewDate='2026-11-13', independentReviewEvidence='../../research-notes/finish-soc-law-review.md', independentReviewScope='All8 lesson bodies and selected official statutory snapshots/date locators; not human lawyer certification or all case law')
        elif code == 'SOC':
            result.update(independentReview='full_text_pedagogical_review_completed', independentReviewDate='2026-11-13', independentReviewEvidence='../../research-notes/finish-soc-independent-review.md', independentReviewScope='SOC04 parent full read; remaining7 independently read; author second audit separate; no empirical study or mastery')
        elif code == 'HSCI':
            result.update(independentReview='parent_full_text_pedagogical_review_completed', independentReviewDate='2026-11-13', independentReviewEvidence='../../research-notes/finish-parent-review.md', independentReviewScope='All8 substantive bodies read against PLAN; 06/07/08 worked output strengthened; selected primary-text rechecks, not all historical editions or empirical reproduction')
            if entry['id'] == 'HSCI-06':
                result['sources'] = [{**source, **({'lastRecheckedDate': '2026-11-13', 'recheckedSection': '1880 title page (Carlos, Rivingtons); 1610 dedication (Cosmo de Medici II)'} if 'gutenberg.org' in source['url'] else {})} for source in entry['sources']]
            if entry['id'] == 'HSCI-07':
                result['sources'] = [{**source, **({'lastRecheckedDate': '2026-11-13'} if 'darwinproject.ac.uk' in source['url'] and ('abstract-darwin' in source['url'] or source['url'].endswith('/origin-species')) else {})} for source in entry['sources']]
        elif code in ['SYS', 'PROB', 'MENT']:
            result.update(independentReview='full_text_pedagogical_review_completed', independentReviewDate='2026-11-14', independentReviewEvidence='../../research-notes/finish-thinking-review.md', independentReviewScope='All24 SYS/PROB/MENT substantive bodies read; seven findings closed after repairs; conceptual arithmetic and stated source/runtime limits, not empirical study or mastery')
        elif code in ['DEC', 'GAME', 'CAUS']:
            result.update(editorialReview='parent_full_text_and_selected_independent_review', editorialReviewEvidence=['../../research-notes/finish-parent-review.md', '../../research-notes/finish-cs-thinking-review.md'], reviewFinalizedDate='2026-11-14')
        updated.append(result)
    key = 'entries' if 'entries' in manifest else 'lessons'
    path.write_text(json.dumps({**manifest, key: updated}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Refreshed parent10 manifests; preserved source dates and canonical lessons')
