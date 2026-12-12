import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

function validate(markdown) {
  const fixture = mkdtempSync(join(tmpdir(), 'course-links-'));
  try {
    mkdirSync(join(fixture, 'scripts'));
    for (const name of ['validate-curriculum.mjs', 'markdown-code.mjs']) {
      copyFileSync(new URL(name, import.meta.url), join(fixture, 'scripts', name));
    }
    writeFileSync(join(fixture, 'README.md'), '# Fixture\nvirtual-systems-services\n');
    writeFileSync(join(fixture, 'notes.md'), markdown);
    const result = spawnSync(process.execPath, [join(fixture, 'scripts/validate-curriculum.mjs')],
      { encoding: 'utf8', timeout: 10000 });
    assert.ifError(result.error);
    return result;
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
}

test('CLI ignores example links in fenced and inline code', () => {
  const result = validate('# Note\n\n```powershell\n$a[$index]($value)\n```\n\n`[fake](absent.md)`\n');
  assert.equal(result.status, 0, result.stderr);
});

test('CLI reports a real broken link at its original line after code masking', () => {
  const result = validate('# Note\n\n```text\n[fake](absent.md)\n```\n\n[actual](missing.md)\n');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /notes\.md:7:.*missing\.md/);
  assert.doesNotMatch(result.stderr, /absent\.md/);
});

test('CLI still scans fenced code for forbidden token storage', () => {
  const result = validate('# Note\n\n```javascript\nlocalStorage.setItem("token", value);\n```\n');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /notes\.md:4:.*localStorage/);
});

test('CLI catches broken prose links beside escaped ticks and in a later paragraph', () => {
  for (const markdown of ['# Note\n\nliteral \\` and [real](missing.md) then \\`\n',
    '# Note\n\nliteral `unmatched\n\n[real](missing.md) and `later`\n']) {
    const result = validate(markdown);
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, /missing\.md/);
  }
});
