import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { credentials, redact, childEnvironment, sanitizeArtifacts, runChild } from './qa-redaction.mjs';

// Never-issued synthetic strings, not database or production credentials.
const tokens = ['fixture_A_'.padEnd(43, 'a'), 'fixture_B_'.padEnd(43, 'b')];

test('redaction removes both complete credentials and preserves diagnostic context', () => {
  const text = `before fill('${tokens[0]}')\nafter ${tokens[1]} repeated ${tokens[0]} end`;
  assert.equal(redact(text, tokens), "before fill('[REDACTED_QA_TOKEN]')\nafter [REDACTED_QA_TOKEN] repeated [REDACTED_QA_TOKEN] end");
  const overlapping = ['x'.repeat(32),'x'.repeat(33)];
  assert.equal(redact(overlapping.join(' '),overlapping),'[REDACTED_QA_TOKEN] [REDACTED_QA_TOKEN]');
});

test('runtime credentials must be distinct URL-safe32..128 strings', () => {
  assert.deepEqual(credentials({BRIDGE_TOKEN_A:tokens[0], BRIDGE_TOKEN_B:tokens[1]}), tokens);
  for (const bad of [undefined, '', 'short', 'x'.repeat(129), 'x'.repeat(32)+'+', 'x'.repeat(32)+'/', 'x'.repeat(32)+' ']) {
    assert.throws(() => credentials({BRIDGE_TOKEN_A:bad, BRIDGE_TOKEN_B:tokens[1]}));
  }
  assert.throws(() => credentials({BRIDGE_TOKEN_A:tokens[0], BRIDGE_TOKEN_B:tokens[0]}));
});

test('browser worker environment does not inherit database credentials or node injection', () => {
  const result = childEnvironment({Path:'runtime-path', SystemRoot:'runtime-system',
    PGPASSWORD:'never-issued-db-canary', PGPASSFILE:'private-file', BRIDGE_DB_URL:'private-dsn',
    NODE_OPTIONS:'unsafe-injection', BRIDGE_BASE_URL:'http://127.0.0.1:8290'}, tokens);
  assert.equal(result.Path, 'runtime-path');
  assert.equal(result.BRIDGE_TOKEN_A, tokens[0]);
  for (const key of ['PGPASSWORD','PGPASSFILE','BRIDGE_DB_URL','NODE_OPTIONS']) assert.equal(result[key], undefined);
});

test('owned text artifacts are redacted; junction targets are untouched; binary output is removed', async () => {
  const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'bridge-redact-'));
  const output = path.join(temporary, 'test-results');
  const outside = path.join(temporary, 'outside');
  try {
    await fs.mkdir(path.join(output, 'case'), {recursive:true});
    await fs.mkdir(outside);
    for (const name of ['error.md','report.txt','result.json']) await fs.writeFile(path.join(output,'case',name), `context ${tokens[0]} ${tokens[1]} end`);
    await fs.writeFile(path.join(outside,'private.txt'), tokens[0]);
    await fs.symlink(outside,path.join(output,'link'),process.platform==='win32'?'junction':'dir');
    await fs.writeFile(path.join(output,'trace.zip'), 'forbidden binary artifact');
    const result = await sanitizeArtifacts(output,tokens);
    assert.equal(result.links,1);assert.equal(result.removed,1);
    for (const name of ['error.md','report.txt','result.json']) assert.equal(await fs.readFile(path.join(output,'case',name),'utf8'),'context [REDACTED_QA_TOKEN] [REDACTED_QA_TOKEN] end');
    assert.equal(await fs.readFile(path.join(outside,'private.txt'),'utf8'),tokens[0]);
    await assert.rejects(fs.stat(path.join(output,'trace.zip')));
  } finally {
    const absoluteTemporary = await fs.realpath(temporary);
    const absoluteTempRoot = await fs.realpath(os.tmpdir());
    if (path.dirname(absoluteTemporary) !== absoluteTempRoot
        || !path.basename(absoluteTemporary).startsWith('bridge-redact-')) {
      throw new Error('Refusing cleanup outside the exact generated temporary directory');
    }
    await fs.rm(absoluteTemporary,{recursive:true,force:true});
  }
});

test('child output joins split chunks before redaction and preserves failing exit code', async () => {
  const script = `process.stdout.write('before '+process.env.BRIDGE_TOKEN_A.slice(0,8)); setTimeout(()=>{process.stdout.write(process.env.BRIDGE_TOKEN_A.slice(8)+' end');process.stderr.write('error '+process.env.BRIDGE_TOKEN_B+' context');process.exitCode=2},10)`;
  const result=await runChild(process.execPath,['-e',script],{cwd:process.cwd(),env:childEnvironment(process.env,tokens),tokens,timeoutMs:5000,maxBytes:2048});
  assert.equal(result.code,2);
  assert.equal(result.output,'before [REDACTED_QA_TOKEN] end\nerror [REDACTED_QA_TOKEN] context');
  assert.ok(tokens.every(token=>!result.output.includes(token)));
});

test('excessive output and deadline failures discard raw partial output', async () => {
  const options={cwd:process.cwd(),env:childEnvironment(process.env,tokens),tokens,maxBytes:128,timeoutMs:5000};
  const overflow=await runChild(process.execPath,['-e',"process.stdout.write(process.env.BRIDGE_TOKEN_A+'x'.repeat(4096))"],options);
  assert.equal(overflow.code,1);assert.match(overflow.output,/output limit/i);
  const timeout=await runChild(process.execPath,['-e',"process.stdout.write(process.env.BRIDGE_TOKEN_A.slice(0,8));setInterval(()=>{},1000)"],{...options,timeoutMs:100});
  assert.equal(timeout.code,1);assert.match(timeout.output,/deadline/i);
  assert.ok(!timeout.output.includes(tokens[0].slice(0,8)));
});
