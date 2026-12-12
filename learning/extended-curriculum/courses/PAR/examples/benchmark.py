"""Bounded local CPU process benchmark. Writes JSON only to stdout."""
from time import perf_counter
import json
import platform
import sys
from parallel_words import count_words, parallel_count

def measure():
    texts = tuple(('ном AI Ө Ү ' * 128 for _ in range(128)))
    expected = count_words(texts)
    rows = []
    for workers in (0, 1, 2):
        for chunk in (8, 32) if workers else (128,):
            for repetition in range(3):
                start = perf_counter()
                result = count_words(texts) if not workers else parallel_count(texts, workers, chunk)
                elapsed = perf_counter() - start
                if result != expected:
                    raise AssertionError('output mismatch')
                rows.append({'workers': workers, 'chunk': chunk, 'repeat': repetition, 'seconds': elapsed, 'correct': True})
    return {'python': sys.version, 'platform': platform.platform(), 'documents': len(texts), 'tokensPerDocument': 512, 'boundary': 'count end-to-end including pool start, serialization, merge and shutdown; excludes input generation', 'warmup': 'serial oracle only; each process-pool run is deliberately cold', 'runs': rows, 'expected': expected}
if __name__ == '__main__':
    print(json.dumps(measure(), ensure_ascii=False, indent=2))
