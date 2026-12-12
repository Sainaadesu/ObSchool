"""Checks presence only; cannot judge real usefulness or approve a project."""
FIELDS = ('actor', 'given', 'when', 'then', 'failure')


def check_acceptance(criterion):
    if not isinstance(criterion, dict):
        raise TypeError('criterion must be a dictionary')
    return tuple(field for field in FIELDS
                 if not isinstance(criterion.get(field), str) or not criterion[field].strip())


if __name__ == '__main__':
    print('missing:', check_acceptance({'actor':'member', 'then':'works well'}))
    print('presence is not quality; real_user_review=False')
