import express from 'express';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { csrfSync } from 'csrf-sync';
import helmet from 'helmet';
import { randomBytes, createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { hashPassword, verifyPassword } from './passwords.mjs';
import { createRepository } from './repository.mjs';
import { initializeSchema } from './db.mjs';
import { createConfig, createLimits, credentialsSchema, registerSchema, passwordChangeSchema,
  createTaskSchema, patchTaskSchema, idSchema, parse, fail, ok } from './security.mjs';

function sessionOperation(request, method) {
  return new Promise((resolve, reject) => request.session[method]((error) => error ? reject(error) : resolve()));
}

export async function createSecurityDemo({ pool, config = createConfig(), now = Date.now,
  limitOptions, sessionTable = 'sessions', log = (event) => console.info(event) } = {}) {
  if (!pool) throw new Error('An explicit PostgreSQL pool is required.');
  if (!/^sessions(?:_test_[a-f0-9]{16})?$/.test(sessionTable)) throw new Error('Unsafe demo session table name.');
  await initializeSchema(pool);
  const repository = createRepository(pool);
  const dummyHash = await hashPassword(randomBytes(32).toString('base64url'));
  const Store = connectPgSimple(session);
  const store = new Store({ pool, schemaName: 'm09_demo', tableName: sessionTable, createTableIfMissing: true,
    pruneSessionInterval: 900, errorLog: () => log({ event: 'session_store_error' }) });
  const { csrfSynchronisedProtection, generateToken } = csrfSync();
  const limits = createLimits(limitOptions);
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);
  app.use(helmet({ strictTransportSecurity: config.production ? undefined : false,
    contentSecurityPolicy: { useDefaults: false, directives: {
      defaultSrc: ["'none'"], scriptSrc: ["'self'"], styleSrc: ["'self'"], connectSrc: ["'self'"],
      baseUri: ["'none'"], formAction: ["'self'"], frameAncestors: ["'none'"],
    } } }));
  app.use('/api', limits.global);
  app.use('/api', (request, response, next) => {
    response.set('Cache-Control', 'no-store');
    if (config.production && !request.secure) return fail(response, 400, 'HTTPS_REQUIRED', 'HTTPS шаардлагатай.');
    const unsafe = !['GET', 'HEAD', 'OPTIONS'].includes(request.method);
    if (unsafe && request.get('origin') !== config.origin) return fail(response, 403, 'BAD_ORIGIN', 'Хүсэлтийн эх зөвшөөрөгдөөгүй.');
    if (['POST', 'PUT', 'PATCH'].includes(request.method) && !request.is('application/json')) return fail(response, 415, 'JSON_REQUIRED', 'JSON хүсэлт шаардлагатай.');
    next();
  });
  app.use('/api', session({ name: config.cookieName, secret: config.secret, store,
    resave: false, saveUninitialized: false, rolling: true,
    cookie: { httpOnly: true, secure: config.production, sameSite: 'lax', path: '/', maxAge: config.idleMs } }));
  app.use('/api', csrfSynchronisedProtection);
  app.use('/api', express.json({ limit: '8kb', strict: true }));

  function clearCookie(response) { response.clearCookie(config.cookieName, { path: '/', secure: config.production, httpOnly: true, sameSite: 'lax' }); }
  const sidHash = (request) => createHash('sha256').update(request.sessionID).digest('hex');
  async function destroy(request, response) {
    await repository.revokeSession(sidHash(request));
    await sessionOperation(request, 'destroy');
    clearCookie(response);
  }
  async function requireAuth(request, response, next) {
    const auth = request.session.auth;
    if (!auth) return fail(response, 401, 'UNAUTHENTICATED', 'Дахин нэвтэрнэ үү.');
    if (now() - auth.issuedAt >= config.absoluteMs || now() - auth.lastSeenAt >= config.idleMs) {
      await destroy(request, response);
      return fail(response, 401, 'SESSION_EXPIRED', 'Дахин нэвтэрнэ үү.');
    }
    const user = await repository.byId(auth.userId);
    if (!user?.active || user.auth_version !== auth.version || !await repository.sessionActive(sidHash(request), user.id)) {
      await destroy(request, response);
      return fail(response, 401, 'SESSION_REVOKED', 'Дахин нэвтэрнэ үү.');
    }
    request.session.auth = { ...auth, lastSeenAt: now() };
    request.auth = { id: user.id, email: user.email, version: user.auth_version };
    next();
  }

  app.get('/api/csrf', async (request, response) => {
    const csrfToken = generateToken(request);
    await sessionOperation(request, 'save');
    ok(response, { csrfToken });
  });
  app.post('/api/auth/register', limits.authIp, limits.account, async (request, response) => {
    const input = parse(registerSchema, request.body);
    await repository.register(input.email, await hashPassword(input.password));
    ok(response, { message: 'Бүртгэлийн хүсэлт боловсруулагдлаа. Нэвтрэхийг оролдоно уу.' }, 202);
  });
  app.post('/api/auth/login', limits.authIp, limits.account, async (request, response) => {
    const input = parse(credentialsSchema, request.body);
    const user = await repository.byEmail(input.email);
    const matches = await verifyPassword(input.password, user?.password_hash ?? dummyHash);
    if (!matches || !user?.active) { log({ event: 'login_failed' }); return fail(response, 401, 'BAD_CREDENTIALS', 'Нэвтрэх мэдээлэл буруу.'); }
    // An already-authenticated old SID must not be resurrected by an in-flight stale store.save.
    await repository.revokeSession(sidHash(request));
    await sessionOperation(request, 'regenerate');
    request.session.auth = { userId: user.id, version: user.auth_version, issuedAt: now(), lastSeenAt: now() };
    const csrfToken = generateToken(request, true);
    await repository.recordSession(sidHash(request), user.id);
    await sessionOperation(request, 'save');
    ok(response, { user: { id: user.id, email: user.email }, csrfToken });
  });
  app.get('/api/auth/me', requireAuth, (request, response) => ok(response, { id: request.auth.id, email: request.auth.email }));
  app.post('/api/auth/logout', requireAuth, async (request, response) => { await destroy(request, response); ok(response, { loggedOut: true }); });
  app.post('/api/auth/password', requireAuth, limits.authIp, async (request, response) => {
    const input = parse(passwordChangeSchema, request.body);
    const user = await repository.byId(request.auth.id);
    if (!await verifyPassword(input.currentPassword, user.password_hash)) return fail(response, 401, 'BAD_CREDENTIALS', 'Нэвтрэх мэдээлэл буруу.');
    const changed = await repository.changePassword(user.id, request.auth.version, await hashPassword(input.newPassword));
    if (!changed) return fail(response, 409, 'REAUTHENTICATE', 'Дахин нэвтэрнэ үү.');
    await destroy(request, response);
    ok(response, { reauthenticate: true });
  });
  app.post('/api/auth/revoke-sessions', requireAuth, limits.authIp, async (request, response) => {
    const input = parse(credentialsSchema.pick({ password: true }), request.body);
    const user = await repository.byId(request.auth.id);
    if (!await verifyPassword(input.password, user.password_hash)) return fail(response, 401, 'BAD_CREDENTIALS', 'Нэвтрэх мэдээлэл буруу.');
    if (!await repository.revokeAll(user.id, request.auth.version)) return fail(response, 409, 'REAUTHENTICATE', 'Дахин нэвтэрнэ үү.');
    await destroy(request, response);
    ok(response, { reauthenticate: true });
  });

  app.use('/api/tasks', requireAuth);
  app.get('/api/tasks', async (request, response) => ok(response, await repository.listTasks(request.auth.id)));
  app.post('/api/tasks', async (request, response) => {
    const input = parse(createTaskSchema, request.body);
    const task = await repository.createTask(input.title, request.auth.id);
    response.location(`/api/tasks/${task.id}`);
    ok(response, task, 201);
  });
  app.get('/api/tasks/:id', async (request, response) => {
    const task = await repository.getTask(parse(idSchema, request.params.id), request.auth.id);
    if (!task) return fail(response, 404, 'NOT_FOUND', 'Ажил олдсонгүй.');
    ok(response, task);
  });
  app.patch('/api/tasks/:id', async (request, response) => {
    const task = await repository.patchTask(parse(idSchema, request.params.id), request.auth.id, parse(patchTaskSchema, request.body));
    if (!task) return fail(response, 404, 'NOT_FOUND', 'Ажил олдсонгүй.');
    ok(response, task);
  });
  app.delete('/api/tasks/:id', async (request, response) => {
    const removed = await repository.deleteTask(parse(idSchema, request.params.id), request.auth.id);
    if (!removed) return fail(response, 404, 'NOT_FOUND', 'Ажил олдсонгүй.');
    response.status(204).end();
  });

  app.use(express.static(fileURLToPath(new URL('../public/', import.meta.url)), { dotfiles: 'deny', index: 'index.html' }));
  app.use((_request, response) => fail(response, 404, 'NOT_FOUND', 'Хаяг олдсонгүй.'));
  app.use((error, _request, response, _next) => {
    if (error.code === 'EBADCSRFTOKEN') { log({ event: 'csrf_failed' }); return fail(response, 403, 'CSRF_FAILED', 'Хүсэлт баталгаажаагүй.'); }
    if (error.type === 'entity.too.large') return fail(response, 413, 'BODY_TOO_LARGE', 'Хүсэлт хэт том.');
    if (error.type === 'entity.parse.failed') return fail(response, 400, 'INVALID_JSON', 'JSON буруу.');
    if ([400, 503].includes(error.status)) return fail(response, error.status, error.code, error.status === 400 ? error.message : 'Түр хүлээгээд дахин оролдоно уу.');
    log({ event: 'request_failed', code: typeof error.code === 'string' ? error.code : 'UNEXPECTED' });
    fail(response, 500, 'INTERNAL_ERROR', 'Үйлдэл амжилтгүй.');
  });
  return { app, store, config, repository };
}
