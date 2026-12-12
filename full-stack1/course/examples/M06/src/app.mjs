import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { randomUUID } from "node:crypto";
import { createMemoryRepository } from "./repository.mjs";
import { createTaskService } from "./service.mjs";
import {
  createTaskSchema,
  listQuerySchema,
  taskIdSchema,
  parseInput,
} from "./schemas.mjs";
import { AppError, errorEnvelope, errorHandler } from "./errors.mjs";

export function successEnvelope(data, pagination = null) {
  return { success: true, data, error: null, pagination };
}

function installBoundaries(app, requestLimit) {
  app.disable("x-powered-by");
  app.set("trust proxy", false);
  app.set("query parser", "simple");
  app.use(helmet());
  app.use((_req, res, next) => {
    res.locals.requestId = randomUUID();
    res.set("X-Request-Id", res.locals.requestId);
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use(
    rateLimit({
      windowMs: 60_000,
      limit: requestLimit,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      handler: (_req, res) =>
        res
          .status(429)
          .json(
            errorEnvelope(
              "RATE_LIMITED",
              "Хэт олон хүсэлт. Түр хүлээгээд оролдоно уу.",
            ),
          ),
    }),
  );
  app.use(express.json({ limit: "1kb", strict: true, inflate: false }));
}

function installTaskRoutes(app, service) {
  app.get("/api/tasks", async (req, res) => {
    const query = parseInput(listQuerySchema, req.query);
    const { items, pagination } = await service.list(query);
    res.json(successEnvelope(items, pagination));
  });
  app.get("/api/tasks/:id", async (req, res) => {
    const id = parseInput(taskIdSchema, req.params.id);
    res.json(successEnvelope(await service.getById(id)));
  });
  app.post("/api/tasks", async (req, res) => {
    if (!req.is("application/json")) {
      throw new AppError(
        415,
        "UNSUPPORTED_MEDIA_TYPE",
        "JSON агуулга илгээнэ үү.",
      );
    }
    const input = parseInput(createTaskSchema, req.body);
    const task = await service.create(input);
    res
      .status(201)
      .location(`/api/tasks/${task.id}`)
      .json(successEnvelope(task));
  });
}

export function createApp({
  repository = createMemoryRepository(),
  requestLimit = 60,
  log = (event) => console.error(JSON.stringify(event)),
} = {}) {
  const app = express();
  installBoundaries(app, requestLimit);
  installTaskRoutes(app, createTaskService(repository));
  app.use((_req, _res, next) =>
    next(new AppError(404, "NOT_FOUND", "Олдсонгүй.")),
  );
  app.use(errorHandler(log));
  return app;
}
