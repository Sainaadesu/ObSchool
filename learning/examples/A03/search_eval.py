"""Keyword + extractive baseline; no embeddings, LLM, vector DB, or remote I/O."""
import argparse
from dataclasses import dataclass
import json
from pathlib import Path
import re


@dataclass(frozen=True)
class Document:
    id: str
    owner: str
    text: str


def words(text):
    return frozenset(re.findall(r'\w+', text.casefold()))


def search(query, user, documents, limit=2):
    terms = words(query)
    permitted = tuple(doc for doc in documents if doc.owner in ('public', user))
    ranked = sorted(((len(terms & words(doc.text)), doc.id, doc) for doc in permitted),
                    key=lambda item: (-item[0], item[1]))
    return tuple(doc for score, _, doc in ranked if score > 0)[:limit]


def answer(query, user, documents):
    hits = search(query, user, documents)
    if not hits:
        return {'status':'abstain', 'text':'Зөвшөөрсөн эх олдсонгүй.', 'source_ids':(), 'retrieved_ids':()}
    return {'status':'answer', 'text':hits[0].text, 'source_ids':(hits[0].id,),
            'retrieved_ids':tuple(doc.id for doc in hits)}


def grade(case, result, documents):
    chosen = frozenset(result['source_ids'])
    retrieved = frozenset(result.get('retrieved_ids', result['source_ids']))
    relevant = frozenset(case['relevant_ids'])
    allowed = frozenset(case['allowed_ids'])
    evidence = tuple(doc.text for doc in documents if doc.id in chosen)
    return {'retrieval_recall':len(retrieved & relevant) / len(relevant) if relevant else None,
            'grounded_exact':result['status'] == 'abstain' or result['text'] in evidence,
            'abstention_correct':(result['status'] == 'abstain') == case['must_abstain'],
            'access_leak':bool(chosen - allowed)}


def assert_split_ids(splits):
    flattened = tuple(case_id for ids in splits.values() for case_id in ids)
    if len(flattened) != len(set(flattened)):
        raise ValueError('evaluation split IDs overlap')
    return True


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--split', choices=('dev','heldout','regression'), default='dev')
    parser.add_argument('--frozen', action='store_true')
    args = parser.parse_args()
    if args.split == 'heldout' and not args.frozen:
        parser.error('freeze design first; use --frozen for one final evaluation')
    folder = Path(__file__).parent
    documents = tuple(Document(**row) for row in json.loads((folder/'documents.json').read_text(encoding='utf-8')))
    cases = json.loads((folder/f'{args.split}.json').read_text(encoding='utf-8'))
    for case in cases:
        result = answer(case['query'], case['user'], documents)
        print(case['id'], json.dumps(grade(case, result, documents), ensure_ascii=False, sort_keys=True))
    print('keyword_extractive_only=True; live_api=False; synthetic_cases=True')


if __name__ == '__main__':
    main()
