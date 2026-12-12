import assert from 'node:assert/strict';
import { test } from 'node:test';
import { maskMarkdownCode } from './markdown-code.mjs';

test('PowerShell code is not a Markdown link and offsets/newlines survive', () => {
  const text = '# Heading\r\n```powershell\r\n$a[$index]($value)\r\n```\r\n[real](README.md)';
  const prose = maskMarkdownCode(text);
  assert.equal(prose.length, text.length);
  assert.equal(prose.indexOf('[real]'), text.indexOf('[real]'));
  assert.equal(prose.match(/\r\n/g).length, text.match(/\r\n/g).length);
  assert.ok(!prose.includes('$a'));
  assert.ok(prose.includes('[real](README.md)'));
});

test('fence marker length and character must match; four ticks contain three', () => {
  const text = '````txt\n[fake](missing)\n```\n~~~\n[also fake](missing)\n````\n[real](target)';
  const prose = maskMarkdownCode(text);
  assert.ok(!prose.includes('[fake]'));
  assert.ok(!prose.includes('[also fake]'));
  assert.ok(prose.includes('[real]'));
});

test('tilde fences and an unclosed fence are masked', () => {
  assert.ok(!maskMarkdownCode('~~~text\n[fake](x)\n~~~').includes('[fake]'));
  assert.ok(!maskMarkdownCode('```js\n[fake](x)').includes('[fake]'));
});

test('inline code supports exact tick runs and multiline spans', () => {
  const text = '`[fake](x)` then ``[other](y) `literal`\nspan`` and [real](z)';
  const prose = maskMarkdownCode(text);
  assert.equal(prose.length, text.length);
  assert.ok(!prose.includes('[fake]'));
  assert.ok(!prose.includes('[other]'));
  assert.ok(prose.includes('[real](z)'));
  assert.equal(prose.split('\n').length, text.split('\n').length);
});

test('unmatched inline ticks do not hide prose links', () => {
  assert.ok(maskMarkdownCode('literal ` and [real](missing)').includes('[real]'));
  assert.ok(maskMarkdownCode('`` unmatched ` [real](missing)').includes('[real]'));
});

test('ordinary prose and Markdown links remain unchanged', () => {
  const text = '[real](a.md) and ![image](b.png)\nPlain text';
  assert.equal(maskMarkdownCode(text), text);
  assert.equal(maskMarkdownCode(''), '');
});

test('escaped opening ticks remain prose; escapes inside a code span stay literal', () => {
  const text = 'literal \\` and [real](missing.md) then \\`';
  assert.ok(maskMarkdownCode(text).includes('[real](missing.md)'));
  assert.ok(!maskMarkdownCode('\\\\`[fake](x)`').includes('[fake]'));
  assert.ok(!maskMarkdownCode('`[fake](x)\\`').includes('[fake]'));
});

test('an unmatched tick cannot swallow links from a new paragraph or block', () => {
  for (const separator of ['\n\n', '\r\n \t\r\n', '\n# Heading ', '\n- ']) {
    const text = 'literal `unmatched' + separator + '[real](missing.md) and `later`';
    assert.ok(maskMarkdownCode(text).includes('[real](missing.md)'), separator);
  }
});
