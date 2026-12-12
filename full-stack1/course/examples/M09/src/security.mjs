import { randomBytes, createHash } from 'node:crypto';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';

export const credentialsSchema = z.strictObject({ email: z.email().max(254).transform((value) => value.toLowerCase()), password: z.string().min(1).max(128) });
export const registerSchema = credentialsSchema.extend({ password: z.string().min(15).max(128) });
export const passwordChangeSchema = z.strictObject({ currentPassword: z.string().min(1).max(128), newPassword: z.string().min(15).max(128) });
export const createTaskSchema = z.strictObject({ title: z.string().trim().min(1).max(80) });
export const patchTaskSchema = z.strictObject({ title: z.string().trim().min(1).max(80).optional(), done: z.boolean().optional() }).refine((value) => Object.keys(value).length > 0);
export const idSchema = z.string().regex(/^[1-9]\d*$/).transform(Number).refine((value) => Number.isSafeInteger(value) && value <= 2147483647);

export function fail(response, status, code, message) { return response.status(status).json({ success: false, data: null, error: { code, message }, pagination: null }); }
export function ok(response, data, status = 200) { return response.status(status).json({ success: true, data, error: null, pagination: null }); }
export function parse(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) { const error = new Error('Оролтын хэлбэр эсвэл утга буруу.'); error.status = 400; error.code = 'INVALID_INPUT'; throw error; }
  return result.data;
}

export function createLimits({ globalLimit = 120, authLimit = 20, accountLimit = 8 } = {}) {
  const common = { windowMs: 60_000, standardHeaders: 'draft-8', legacyHeaders: false,
    handler: (_req, res) => fail(res, 429, 'RATE_LIMIT', 'Түр хүлээгээд дахин оролдоно уу.') };
  return {
    global: rateLimit({ ...common, limit: globalLimit }),
    authIp: rateLimit({ ...common, limit: authLimit }),
    account: rateLimit({ ...common, limit: accountLimit, keyGenerator: (request) => createHash('sha256').update(
      typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : 'invalid-input',
    ).digest('hex') }),
  };
}

export function createConfig(env = process.env) {
  const production = env.NODE_ENV === 'production';
  let origin;
  try { origin = new URL(env.APP_ORIGIN ?? 'http://127.0.0.1:5179'); } catch { throw new Error('APP_ORIGIN-ийн бичиглэл буруу.'); }
  if (!['http:', 'https:'].includes(origin.protocol) || origin.origin !== origin.href.replace(/\/$/, '') || (production && origin.protocol !== 'https:')) throw new Error('APP_ORIGIN нь зөв origin, production-д HTTPS байх ёстой.');
  if ((production && !env.SESSION_SECRET) || (env.SESSION_SECRET && Buffer.byteLength(env.SESSION_SECRET) < 32)) throw new Error('SESSION_SECRET нь шаардлагатай үед 32 byte-аас багагүй байна.');
  if (env.TRUST_PROXY && env.TRUST_PROXY !== 'loopback') throw new Error('Demo TRUST_PROXY зөвхөн тодорхой loopback proxy дэмжинэ.');
  return { production, origin: origin.origin, secret: env.SESSION_SECRET || randomBytes(48).toString('base64url'),
    trustProxy: env.TRUST_PROXY === 'loopback' ? 'loopback' : false,
    cookieName: production ? '__Host-m09.sid' : 'm09.sid', idleMs: 15 * 60_000, absoluteMs: 8 * 60 * 60_000 };
}
