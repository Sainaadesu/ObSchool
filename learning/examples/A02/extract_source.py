"""Fixed local CSV adapter; not a streaming API or a general dialect detector."""
import csv
from pathlib import Path


def integer_or_raw(value):
    try:
        return int(value)
    except (ValueError, TypeError):
        return value


def read_source(path):
    with Path(path).open(encoding='utf-8', newline='') as source:
        reader = csv.DictReader(source)
        if reader.fieldnames != ['id', 'amount', 'schema_version']:
            raise ValueError('unexpected CSV header')
        return tuple({'id':row.get('id'), 'amount':integer_or_raw(row.get('amount')),
                      'schema_version':integer_or_raw(row.get('schema_version'))}
                     if set(row) == {'id','amount','schema_version'}
                     else {'raw_fields':tuple(row.items())}
                     for row in reader)


if __name__ == '__main__':
    from contextlib import closing
    from pipeline import connect, fingerprint, ingest, report
    rows = read_source(Path(__file__).with_name('source.csv'))
    with closing(connect()) as db:
        ingest(db, 'csv-1', fingerprint(rows), rows)
        print('CSV -> staging -> SQL:', report(db))
