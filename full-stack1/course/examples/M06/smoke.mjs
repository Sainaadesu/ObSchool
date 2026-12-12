import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { request } from "node:http";
import { fileURLToPath } from "node:url";
const cwd = fileURLToPath(new URL(".", import.meta.url));

async function start(file) {
  const child = spawn(process.execPath, [file], {
    cwd, env: { ...process.env, PORT: "0" }, stdio: ["ignore", "pipe", "pipe"],
  });
  const base = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => { child.kill(); reject(new Error(`Startup timeout: ${file}`)); }, 5000);
    child.once("error", (error) => { clearTimeout(timer); reject(error); });
    child.stdout.on("data", (chunk) => {
      const match = chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+/);
      if (match) { clearTimeout(timer); resolve(match[0]); }
    });
  });
  return { base, stop: () => new Promise((resolve) => { child.once("exit", resolve); child.kill(); }) };
}

const raw = await start("raw-server.mjs");
try {
  const response = await fetch(`${raw.base}/api/tasks`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).data.length, 1);
  assert.equal((await fetch(`${raw.base}/missing`)).status, 404);
  const invalidStatus = await new Promise((resolve, reject) => {
    const req = request(new URL(raw.base), { path: "http://[" }, (res) => {
      res.resume();
      resolve(res.statusCode);
    });
    req.on("error", reject);
    req.end();
  });
  assert.equal(invalidStatus, 400);
  console.log("PASS raw HTTP 200/404");
} finally { await raw.stop(); }

const basic = await start("02-express.mjs");
try {
  const response = await fetch(`${basic.base}/api/tasks`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).data.length, 1);
  assert.equal((await fetch(`${basic.base}/missing`)).status, 404);
  console.log("PASS basic Express 200/404");
} finally { await basic.stop(); }

const first = await start("server.mjs");
try {
  const created = await fetch(`${first.base}/api/tasks`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Smoke ажил" }),
  });
  assert.equal(created.status, 201);
  await created.json();
  assert.equal((await fetch(`${first.base}/api/tasks`).then((r) => r.json())).data.length, 3);
  console.log("PASS live process create/list");
} finally { await first.stop(); }
const restarted = await start("server.mjs");
try {
  assert.equal((await fetch(`${restarted.base}/api/tasks`).then((r) => r.json())).data.length, 2);
  console.log("PASS actual process restart resets memory to local seed");
} finally { await restarted.stop(); }
