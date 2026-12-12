"""Bounded real process fixture; tokenization is whitespace split, case-sensitive."""
from concurrent.futures import ProcessPoolExecutor

def chunks(values, size):
    if type(size) is not int or size <= 0:
        raise ValueError('positive integer chunk size required')
    values = tuple(values)
    return tuple((values[i:i + size] for i in range(0, len(values), size)))

def count_words(texts):
    result = {}
    for text in texts:
        if not isinstance(text, str):
            raise TypeError('text must be str')
        for word in text.split():
            result = {**result, word: result.get(word, 0) + 1}
    return result

def merge(results):
    total = {}
    for result in results:
        for word, count in result.items():
            total = {**total, word: total.get(word, 0) + count}
    return total

def parallel_count(texts, workers=2, chunk_size=2):
    if type(workers) is not int or not 1 <= workers <= 4:
        raise ValueError('workers must be 1..4')
    parts = chunks(texts, chunk_size)
    with ProcessPoolExecutor(max_workers=workers) as executor:
        return merge(executor.map(count_words, parts))
