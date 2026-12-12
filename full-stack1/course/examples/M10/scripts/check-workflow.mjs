import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { parseDocument } from "yaml";
const document = parseDocument(await readFile(new URL("../ci/github-actions.example.yml", import.meta.url), "utf8"));
assert.deepEqual(document.errors, []);
const workflow = document.toJS();
assert.equal(workflow.permissions.contents, "read");
assert.ok(workflow.on.includes("pull_request"));
assert.equal(workflow.jobs.verify["runs-on"], "ubuntu-latest");
assert.deepEqual(workflow.jobs.verify.services.postgres.ports, ["127.0.0.1:55437:5432"]);
const steps = workflow.jobs.verify.steps;
const commands = steps.map((step) => step.run ?? "").join("\n");
for (const script of ["npm ci", "npm run lint", "npm run typecheck", "npm run test:coverage", "npm run test:api", "npm run build", "npm run test:e2e"]) {
  assert.ok(commands.includes(script), `Missing CI stage: ${script}`);
}
assert.ok(commands.indexOf("npm ci") < commands.indexOf("npm run test:coverage"));
assert.ok(commands.indexOf("npm run build") < commands.indexOf("npm run test:e2e"));
assert.ok(steps.some((step) => step.uses?.startsWith("actions/upload-artifact@") && step.if === "always()"));
assert.ok(!steps.some((step) => step["continue-on-error"] === true));
console.log("PASS example YAML syntax and required stages; no GitHub workflow was executed.");
