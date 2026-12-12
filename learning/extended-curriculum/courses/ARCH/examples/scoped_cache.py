"""Synthetic cache prototype: reauthorize against current source before cache use."""
from math import isfinite

def capacity(rate, average_seconds):
    if any((not isfinite(x) or x < 0 for x in (rate, average_seconds))):
        raise ValueError('finite nonnegative inputs required')
    return rate * average_seconds

def get_note(notes, cache, user, note_id, now, ttl):
    if not isfinite(ttl) or ttl < 0:
        raise ValueError('nonnegative finite TTL required')
    if note_id not in notes or notes[note_id][0] != user:
        raise PermissionError('not accessible')
    key = (user, note_id)
    hit = cache.get(key)
    if hit and now < hit[0]:
        return (hit[1], dict(cache))
    text = notes[note_id][1]
    return (text, {**cache, key: (now + ttl, text)})
