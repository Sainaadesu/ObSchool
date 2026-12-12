"""A tiny evidence checklist; no actual load generator, CI, or deployment."""
import math


def finite_number(value):
    return type(value) is int or type(value) is float and math.isfinite(value)


def percentile(values, fraction):
    if not isinstance(values, (tuple, list)) or not values:
        raise ValueError('observations must be a nonempty list or tuple')
    if not finite_number(fraction) or not 0 < fraction <= 1:
        raise ValueError('finite fraction in (0,1] required')
    if any(not finite_number(value) or value < 0 for value in values):
        raise ValueError('observations must be finite nonnegative numbers, not bool')
    ordered = sorted(values)
    return ordered[math.ceil(len(ordered) * fraction) - 1]


def gate(evidence, target_ms):
    if not finite_number(target_ms) or target_ms < 0:
        raise ValueError('target must be a finite nonnegative number, not bool')
    checks = ('tests', 'restore', 'permission', 'budget_ok')
    missing = tuple(name for name in checks if evidence.get(name) is not True)
    coverage = evidence.get('coverage')
    latency = evidence.get('p95_ms')
    coverage_bad = not finite_number(coverage) or not .8 <= coverage <= 1
    latency_bad = not finite_number(latency) or not 0 <= latency <= target_ms
    return missing + (('coverage',) if coverage_bad else ()) + (('p95_ms',) if latency_bad else ())


if __name__ == '__main__':
    samples = tuple([10] * 18 + [1000, 1000])
    print('synthetic mean_ms:', sum(samples)/len(samples), 'p95_ms:', percentile(samples, .95))
    print('missing evidence:', gate({'tests':True}, 200))
    print('synthetic_only=True; real_load=False; live_ci=False; deployment=False')
