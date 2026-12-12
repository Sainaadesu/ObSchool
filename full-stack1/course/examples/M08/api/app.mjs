import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';

const integerText = z.string().regex(/^\d+$/).transform(Number).refine(Number.isSafeInteger);
const querySchema = z.strictObject({
  q: z.string().trim().max(80).default(''),
  offset: integerText.pipe(z.number().min(0)).default(0),
  limit: integerText.pipe(z.number().min(1).max(50)).default(20),
  done: z.enum(['true', 'false']).optional(),
  sort: z.enum(['id', '-id']).default('id')
});

const failure = (code, message) => ({ success: false, data: null, error: { code, message }, pagination: null });

export function createApp({ repository, logger = console.error, maxRequests = 120 }) {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use(rateLimit({ windowMs: 60_000, limit: maxRequests, standardHeaders: true, legacyHeaders: false,
    message: failure('RATE_LIMIT', 'Хэт олон хүсэлт. Түр хүлээнэ үү.') }));
  app.get('/api/tasks', async (req, res) => {
    const parsed = querySchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json(failure('INVALID_QUERY', 'Хайлтын нөхцөл буруу байна.'));
    try {
      // Fixed owner is a dummy fixture selector, NOT authentication.
      const page = await repository.list(1, parsed.data);
      res.json({ success: true, data: page.tasks, error: null,
        pagination: { offset: parsed.data.offset, limit: parsed.data.limit, total: page.total } });
    } catch (error) {
      const requestId = randomUUID();
      logger({ event: 'task_list_failed', requestId, errorType: error.name });
      res.set('X-Request-Id', requestId);
      res.status(500).json(failure('INTERNAL_ERROR', 'Жагсаалтыг уншиж чадсангүй.'));
    }
  });
  app.use((_req, res) => res.status(404).json(failure('NOT_FOUND', 'Зам олдсонгүй.')));
  return app;
}
