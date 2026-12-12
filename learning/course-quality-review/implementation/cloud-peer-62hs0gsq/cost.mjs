import assert from 'node:assert/strict';
const workload = { hours: 720, instances: 2, storageGB: 100, requests: 2_000_000, egressGB: 80, logsGB: 10, backupGB: 50 };
const common = w => w.storageGB * 0.10 + w.requests / 1_000_000 * 0.50
  + w.egressGB * 0.09 + w.logsGB * 0.50 + w.backupGB * 0.04 + 20;
const total = (w, computeRate, opsHours, wage) =>
  Number((common(w) + w.instances * w.hours * computeRate + opsHours * wage).toFixed(2));
assert.equal(total(workload, 0.040, 2, 15), 132.80);
assert.equal(total(workload, 0.065, 0.5, 15), 146.30);
const moreTransfer = { ...workload, egressGB: 800 };
assert.equal(total(moreTransfer, 0.040, 2, 15), 197.60);
assert.equal(total(moreTransfer, 0.065, 0.5, 15), 211.10);
assert.equal(total(workload, 0.040, 2, 24), total(workload, 0.065, 0.5, 24));
assert.ok(total(workload, 0.065, 0.5, 30) < total(workload, 0.040, 2, 30));
console.log('PASS: unit costs, transfer sensitivity and labor threshold');
