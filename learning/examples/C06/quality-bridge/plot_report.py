"""Synthetic daily energy report; no customer data, prices, or causal inference."""
import argparse
import csv
from dataclasses import dataclass
from datetime import date, timedelta
from hashlib import sha256
from math import fsum, isfinite, nan
from pathlib import Path
import json


@dataclass(frozen=True)
class Reading:
    day: date
    room: str
    energy_kwh: float | None


def parse_reading(row, position):
    if set(row) != {'day', 'room', 'energy_kwh'} or any(v is None for v in row.values()):
        raise ValueError(f'row {position}: exactly three columns required')
    day = date.fromisoformat(row['day'])
    if day.isoformat() != row['day']:
        raise ValueError(f'row {position}: YYYY-MM-DD required')
    room = row['room'].strip()
    if not 1 <= len(room) <= 40:
        raise ValueError(f'row {position}: room must have 1..40 characters')
    text = row['energy_kwh'].strip()
    energy = None if text == '' else float(text)
    if energy is not None and (not isfinite(energy) or not 0 <= energy <= 1000):
        raise ValueError(f'row {position}: finite energy in 0..1000 kWh required')
    return Reading(day, room, energy)


def read_rows(path):
    with Path(path).open(encoding='utf-8', newline='') as stream:
        reader = csv.DictReader(stream)
        if reader.fieldnames != ['day', 'room', 'energy_kwh']:
            raise ValueError('header/unit must be day,room,energy_kwh')
        rows = tuple(parse_reading(row, i) for i, row in enumerate(reader, start=2))
    if len({(r.day, r.room) for r in rows}) != len(rows):
        raise ValueError('duplicate day/room; choose a source correction policy')
    return rows


def summarise(rows):
    def group(room):
        selected = tuple(r for r in rows if r.room == room)
        known = tuple(r.energy_kwh for r in selected if r.energy_kwh is not None)
        return {'room': room, 'known': len(known), 'missing': len(selected) - len(known),
                'known_kwh': fsum(known) if known else None}
    return tuple(group(room) for room in sorted({r.room for r in rows}))


def build_figures(rows):
    if not rows:
        raise ValueError('no observations to plot')
    first, last = min(r.day for r in rows), max(r.day for r in rows)
    if (last - first).days > 366:
        raise ValueError('daily teaching plot supports at most 367 calendar days')
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    from matplotlib import dates as mdates
    # Matplotlib's default DejaVu Sans contains the Cyrillic text in this fixture.
    summary = summarise(rows)
    totals, ax = plt.subplots(figsize=(8, 4.8), layout='constrained')
    values = [g['known_kwh'] if g['known_kwh'] is not None else nan for g in summary]
    ax.bar([g['room'] for g in summary], values, color='#246b8e')
    ax.set(title='Мэдэгдсэн өдрүүдийн цахилгаан хэрэглээ', xlabel='Өрөө', ylabel='Мэдэгдсэн нийлбэр, кВт·ц', ylim=(0, None))
    for i, group in enumerate(summary):
        y = group['known_kwh'] if group['known_kwh'] is not None else 0
        ax.annotate(f"n={group['known']}; дутуу={group['missing']}", (i, y), xytext=(0, 6), textcoords='offset points', ha='center')
    totals.supxlabel('Зохиомол эх. Дутуу утга 0 болоогүй; бүтэн хэрэглээ/шалтгааныг батлахгүй.', fontsize=9)
    room = summary[0]['room']
    days = tuple(first + timedelta(days=i) for i in range((last - first).days + 1))
    lookup = {r.day: r.energy_kwh for r in rows if r.room == room}
    series, line = plt.subplots(figsize=(8, 4.8), layout='constrained')
    line.plot(days, [lookup.get(day) if lookup.get(day) is not None else nan for day in days], marker='o', color='#8c4727')
    line.set(title=f'{room}: өдөр бүрийн хэрэглээ', xlabel='Хуанлийн өдөр', ylabel='Тухайн өдрийн кВт·ц', ylim=(0, None))
    line.set_xticks(days)
    line.xaxis.set_major_formatter(mdates.DateFormatter('%m-%d'))
    line.grid(axis='y', alpha=.25)
    series.supxlabel('Шугамын завсар = хэмжилтгүй өдөр; чиг хандлага/нөлөө тогтоосонгүй.', fontsize=9)
    return (totals, series)


def export(source, target):
    rows = read_rows(source)
    figures = build_figures(rows)
    target = Path(target)
    import matplotlib.pyplot as plt
    try:
        target.mkdir(parents=True, exist_ok=False)
        for name, figure in zip(('known-total', 'daily-reading'), figures):
            for extension in ('png', 'svg'):
                figure.savefig(target / f'{name}.{extension}', dpi=150, bbox_inches='tight')
        report = {'synthetic': True, 'unit': 'kWh per room per calendar day',
                  'source_sha256': sha256(Path(source).read_bytes()).hexdigest(),
                  'summary': summarise(rows), 'causal_claim': False}
        (target / 'summary.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
        return report
    finally:
        for figure in figures:
            plt.close(figure)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, default=Path(__file__).with_name('energy.csv'))
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    print(json.dumps(export(args.source, args.out), ensure_ascii=False))
