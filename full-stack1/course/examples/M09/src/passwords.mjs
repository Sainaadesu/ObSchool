import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const cost = Object.freeze({ N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 });
let activeHashes = 0;

async function derive(password, salt) {
  if (typeof password !== 'string' || Buffer.byteLength(password, 'utf8') > 512) {
    throw new TypeError('Invalid password input');
  }
  if (activeHashes >= 2) {
    const error = new Error('Password worker busy');
    error.status = 503;
    error.code = 'AUTH_BUSY';
    throw error;
  }
  activeHashes += 1;
  try { return await scrypt(password, salt, 32, cost); }
  finally { activeHashes -= 1; }
}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await derive(password, salt);
  return { algorithm: 'scrypt', N: cost.N, r: cost.r, p: cost.p, salt, hash: key.toString('hex') };
}

export async function verifyPassword(password, record) {
  if (!record || record.algorithm !== 'scrypt' || record.N !== cost.N || record.r !== cost.r || record.p !== cost.p
    || !/^[a-f0-9]{32}$/.test(record.salt) || !/^[a-f0-9]{64}$/.test(record.hash)) return false;
  const actual = await derive(password, record.salt);
  const expected = Buffer.from(record.hash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
