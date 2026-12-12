"""Small finite-distribution and prefix-code teacher fixtures."""
from math import isfinite, log2, isclose

def distribution(values):
    values = tuple(values)
    if not values or any((not isfinite(x) or x < 0 for x in values)) or (not isclose(sum(values), 1, abs_tol=1e-09)):
        raise ValueError('finite nonnegative normalized distribution required')
    return values

def entropy(values):
    return -sum((p * log2(p) for p in distribution(values) if p > 0))

def joint(table):
    table = tuple((tuple(row) for row in table))
    if not table or not table[0] or any((len(row) != len(table[0]) for row in table)):
        raise ValueError('nonempty rectangular joint table required')
    distribution((x for row in table for x in row))
    return table

def conditional_entropy(table):
    table = joint(table)
    total = 0.0
    for column in zip(*table):
        p = sum(column)
        if p > 0:
            total += p * entropy((x / p for x in column))
    return total

def mutual_information(table):
    table = joint(table)
    return entropy((sum(row) for row in table)) - conditional_entropy(table)

def codebook(book):
    words = tuple(book.values())
    if not words or any((not word or set(word) - {'0', '1'} for word in words)):
        raise ValueError('nonempty binary codewords required')
    for i, a in enumerate(words):
        if any((i != j and b.startswith(a) for j, b in enumerate(words))):
            raise ValueError('not a prefix code')
    return {word: symbol for symbol, word in book.items()}

def encode(text, book):
    codebook(book)
    if any((symbol not in book for symbol in text)):
        raise ValueError('unknown symbol')
    return ''.join((book[symbol] for symbol in text))

def decode(bits, book):
    reverse = codebook(book)
    output = prefix = ''
    for bit in bits:
        if bit not in '01':
            raise ValueError('invalid bit')
        prefix += bit
        if prefix in reverse:
            output += reverse[prefix]
            prefix = ''
        elif not any((word.startswith(prefix) for word in reverse)):
            raise ValueError('invalid codeword')
    if prefix:
        raise ValueError('truncated codeword')
    return output

def parity(bits):
    if set(bits) - {'0', '1'}:
        raise ValueError('invalid bit')
    return bits + str(bits.count('1') % 2)

def majority(bits):
    if len(bits) != 3 or set(bits) - {'0', '1'}:
        raise ValueError('three binary bits required')
    return '1' if bits.count('1') >= 2 else '0'
