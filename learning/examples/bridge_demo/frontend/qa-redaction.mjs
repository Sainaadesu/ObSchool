import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const SAFE_ENV = new Set(['PATH','PATHEXT','SYSTEMROOT','WINDIR','COMSPEC','TEMP','TMP',
  'USERPROFILE','LOCALAPPDATA','APPDATA','HOME','PLAYWRIGHT_BROWSERS_PATH']);
const TEXT = new Set(['.md','.txt','.json','.log']);

export function credentials(env) {
  const tokens = [env.BRIDGE_TOKEN_A, env.BRIDGE_TOKEN_B];
  if (!tokens.every(token => typeof token === 'string' && /^[A-Za-z0-9_-]{32,128}$/.test(token))
      || tokens[0] === tokens[1]) throw new Error('Use two distinct URL-safe QA tokens,32..128 characters');
  return tokens;
}

export function redact(text, tokens) {
  return [...tokens].sort((a,b) => b.length-a.length)
    .reduce((result, token) => result.replaceAll(token, '[REDACTED_QA_TOKEN]'), text);
}

function commonEnvironment(env) {
  return Object.fromEntries(Object.entries(env).filter(([key]) => SAFE_ENV.has(key.toUpperCase())));
}

export function childEnvironment(env, tokens) {
  return { ...commonEnvironment(env), FORCE_COLOR:'0', BRIDGE_TOKEN_A:tokens[0], BRIDGE_TOKEN_B:tokens[1],
    ...(env.BRIDGE_BASE_URL === undefined ? {} : {BRIDGE_BASE_URL:env.BRIDGE_BASE_URL}) };
}

async function sanitizeEntry(root, entry, tokens) {
  const relative = path.relative(root, entry);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Outside owned QA output');
  const stat = await fs.lstat(entry);
  if (stat.isSymbolicLink()) return {links:1, removed:0};
  if (stat.isDirectory()) {
    const results = [];
    for (const name of await fs.readdir(entry)) results.push(await sanitizeEntry(root, path.join(entry,name),tokens));
    return results.reduce((sum,item) => ({links:sum.links+item.links,removed:sum.removed+item.removed}),{links:0,removed:0});
  }
  if (!stat.isFile()) return {links:1,removed:0};
  if (!TEXT.has(path.extname(entry).toLowerCase()) || stat.size > 2*1024*1024) {
    await fs.unlink(entry); // One verified owned generated file; never follow a link or recursive delete.
    return {links:0,removed:1};
  }
  const source = await fs.readFile(entry,'utf8');
  const safe = redact(source,tokens);
  if (safe !== source) await fs.writeFile(entry,safe,'utf8');
  return {links:0,removed:0};
}

export async function sanitizeArtifacts(directory, tokens) {
  const root = path.resolve(directory);
  try { return await sanitizeEntry(root,root,tokens); }
  catch (error) { if (error.code === 'ENOENT') return {links:0,removed:0}; throw error; }
}

function stopOwned(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  if (process.platform === 'win32') {
    const executable = path.join(process.env.SystemRoot ?? process.env.SYSTEMROOT ?? 'C:\\Windows','System32','taskkill.exe');
    spawnSync(executable,['/PID',String(child.pid),'/T','/F'],{
      windowsHide:true,stdio:'ignore',timeout:2000,env:commonEnvironment(process.env),
    });
  } else {
    try { process.kill(-child.pid,'SIGKILL'); } catch { /* Child may already be terminal. */ }
  }
  try { child.kill('SIGKILL'); } catch { /* Close event can race the owned cleanup. */ }
}

export function runChild(command, args, {cwd,env,tokens,timeoutMs=88000,maxBytes=2*1024*1024}) {
  return new Promise(resolve => {
    const child = spawn(command,args,{cwd,env,shell:false,windowsHide:true,
      detached:process.platform!=='win32',stdio:['ignore','pipe','pipe']});
    const chunks = {stdout:[],stderr:[]};
    let bytes = 0, settled = false;
    const finish = (code, reason) => {
      if (settled) return;
      settled = true; clearTimeout(timer);
      child.stdout.destroy(); child.stderr.destroy(); child.unref();
      const output = reason ?? redact(Buffer.concat(chunks.stdout).toString('utf8')+'\n'+Buffer.concat(chunks.stderr).toString('utf8'),tokens);
      resolve({code,output});
    };
    const stop = reason => { stopOwned(child); finish(1,reason); };
    const timer = setTimeout(() => stop('QA deadline exceeded; raw partial output discarded.'),timeoutMs);
    for (const channel of ['stdout','stderr']) child[channel].on('data',chunk => {
      if (settled) return;
      bytes += chunk.length;
      if (bytes > maxBytes) stop('QA output limit exceeded; raw partial output discarded.');
      else chunks[channel].push(chunk);
    });
    child.once('error',() => finish(1,'Could not start the local QA process.'));
    child.once('close',code => finish(code ?? 1));
  });
}
