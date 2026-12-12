"""Verify teacher CS fixtures; write evidence only under research-notes/TEMP."""
from datetime import datetime
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / 'research-notes'
WORKSPACE = ROOT.parents[1]
PYTHON = WORKSPACE / 'learning/course-quality-review/.qa-venv/Scripts/python.exe'
CODES = ('COMP', 'PLT', 'DIST', 'INFO', 'PAR', 'ARCH', 'REV')
SOURCES = ','.join(str(ROOT / 'courses' / code / 'examples') for code in CODES)
DATA = REPORT / 'finish-cs.coverage'


def run(name, command, cwd=WORKSPACE, expected=0):
    result = subprocess.run(
        [str(part) for part in command], cwd=cwd, capture_output=True,
        text=True, encoding='utf-8', errors='replace', timeout=90,
    )
    for stream in ('stdout', 'stderr'):
        (REPORT / f'finish-cs-{name}-{stream}.txt').write_text(
            getattr(result, stream), encoding='utf-8',
        )
    entry = {
        'name': name, 'date': datetime.now().isoformat(),
        'command': [str(part) for part in command], 'cwd': str(cwd),
        'exitCode': result.returncode, 'expectedExitCode': expected,
    }
    if result.returncode != expected:
        raise RuntimeError(f'{name}: {result.returncode}, expected {expected}')
    print(name, result.returncode, flush=True)
    return entry


def main():
    commands = (
        ('tests', [PYTHON, '-X', 'utf8', '-m', 'coverage', 'run', '--branch',
                   f'--data-file={DATA}', f'--source={SOURCES}',
                   REPORT / 'build-cs-run-tests.py']),
        ('demos', [PYTHON, '-X', 'utf8', REPORT / 'build-cs-runtime-demos.py']),
        ('benchmark', [PYTHON, '-X', 'utf8', '-m', 'coverage', 'run', '--append',
                       '--branch', f'--data-file={DATA}', f'--source={SOURCES}',
                       ROOT / 'courses/PAR/examples/benchmark.py']),
        ('coverage', [PYTHON, '-m', 'coverage', 'json', f'--data-file={DATA}',
                      '--omit=*/test_*.py', '-o', REPORT / 'finish-cs-coverage.json']),
    )
    runs = [run(name, command) for name, command in commands]
    jar = Path(os.environ['TEMP']) / 'ai-course-tla2tools-1.7.4.jar'
    digest = hashlib.sha1(jar.read_bytes()).hexdigest()
    if digest != 'bee4a54f3ee3d4afc347c3240ec2d9e93b075104':
        raise ValueError('TLC artifact identity mismatch')
    stamp = datetime.now().strftime('%Y%m%d%H%M%S')
    for module, expected in (('ReservationBroken', 12), ('Reservation', 0)):
        command = ['java', '-Xmx256m', '-XX:+UseParallelGC', '-cp', jar,
                   'tlc2.TLC', '-workers', '1', '-metadir',
                   Path(os.environ['TEMP']) / f'ai-course-tlc-{stamp}-{module}',
                   '-config', 'Reservation.cfg', module]
        runs.append(run(module, command, ROOT / 'courses/FORM/examples', expected))
    report = {
        'runs': runs,
        'nativeCommands': {name: shutil.which(name) for name in
                           ('clang', 'clang-cl', 'llc', 'llvm-config', 'cl', 'gcc')},
        'jarSHA1': digest, 'jarSHA256': hashlib.sha256(jar.read_bytes()).hexdigest(),
        'coverageScope': 'All eight teacher Python source files, tests omitted; '
                         'includes parent-executed functions and benchmark. '
                         'Spawned child coverage is not automatically collected.',
    }
    (REPORT / 'finish-cs-runtime-commands.json').write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8',
    )
    coverage = json.loads((REPORT / 'finish-cs-coverage.json').read_text())
    tests = (REPORT / 'finish-cs-tests-stderr.txt').read_text(encoding='utf-8')
    assert 'Ran 27 tests' in tests and '\nOK\n' in tests
    assert 'skipped' not in tests.lower()
    benchmark = json.loads((REPORT / 'finish-cs-benchmark-stdout.txt').read_text(encoding='utf-8'))
    assert len(benchmark['runs']) == 15
    assert all(row['correct'] for row in benchmark['runs'])
    assert {row['workers'] for row in benchmark['runs']} == {0, 1, 2}
    for name, record in coverage['files'].items():
        percentage = record['summary']['percent_statements_covered']
        if percentage < 80:
            raise AssertionError(f'{name}: source coverage {percentage} < 80')
    broken = (REPORT / 'finish-cs-ReservationBroken-stdout.txt').read_text()
    fixed = (REPORT / 'finish-cs-Reservation-stdout.txt').read_text()
    assert 'Invariant SingleOwner is violated.' in broken
    assert 'owners = {A, B}' in broken
    assert '3 distinct states found, 0 states left on queue' in fixed
    assert 'No error has been found.' in fixed
    print('Per-file coverage >=80%; expected invariant failure and fixed model checked.')


if __name__ == '__main__':
    main()
