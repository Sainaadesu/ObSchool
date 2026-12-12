import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { credentials, childEnvironment, runChild, sanitizeArtifacts } from './qa-redaction.mjs';

const directory = path.dirname(fileURLToPath(import.meta.url));
try {
  if (process.argv.length !== 2) throw new Error('QA command accepts no reporter/trace overrides');
  const tokens = credentials(process.env);
  const output = path.join(directory,'test-results');
  const before = await sanitizeArtifacts(output,tokens);
  if (before.links) throw new Error('Refusing linked QA output; no link target was changed');
  const require = createRequire(import.meta.url);
  const cli = path.join(path.dirname(require.resolve('@playwright/test')),'cli.js');
  const result = await runChild(process.execPath,[cli,'test'],{
    cwd:directory,env:childEnvironment(process.env,tokens),tokens,
  });
  const after = await sanitizeArtifacts(output,tokens);
  process.stdout.write(result.output+'\n');
  if (before.removed || after.removed || after.links) {
    process.stderr.write('Unsupported or linked QA artifact rejected; binary/oversized generated files removed.\n');
  }
  process.exitCode = result.code || (before.removed || after.removed || after.links ? 1 : 0);
} catch {
  // No raw error object, environment, credential value or token-bearing stack is printed.
  process.stderr.write('Safe QA runner stopped: check distinct URL-safe32..128 QA keys, local target, and unlinked output.\n');
  process.exitCode = 1;
}
