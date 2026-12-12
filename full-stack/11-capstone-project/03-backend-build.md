# 03 — Backend бүтээх

> Төлөвлөгөөгөө кодод хувиргая. Backend-ийг алхам алхмаар бүтээнэ. Module 03-07-ийн бүх мэдлэгийг нэгтгэнэ.

## 🎯 Зорилго

- Backend-ийг цэгцтэй бүтцээр бүтээх
- Auth + CRUD-ийг нэгтгэх
- Алхам алхмаар, тестлэн ахих

> Task Manager жишээгээр. Кодыг бүрэн биш, **бүтэц ба гол цэгүүдийг** харуулна — нарийн хэрэгжүүлэлтийг өмнөх модулиудаас сэргээнэ.

---

## 1. Төслийн бүтэц бэлдэх

Module 04-08-ийн бүтцээр:

```
backend/
├── src/
│   ├── config/db.ts
│   ├── models/
│   │   ├── user.model.ts
│   │   └── task.model.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   └── task.controller.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   └── task.routes.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── errorHandler.ts
│   │   └── validate.ts
│   ├── types/express.d.ts
│   ├── app.ts
│   └── server.ts
├── .env
├── .gitignore
├── tsconfig.json
└── tsconfig.build.json
```

```bash
npm init -y
npm pkg set type=module
npm pkg set scripts.dev="tsx watch src/server.ts" scripts.typecheck="tsc -p tsconfig.json" scripts.build="tsc -p tsconfig.build.json" scripts.start="node dist/server.js" scripts.test="vitest run"
npm install express mongoose argon2 jsonwebtoken zod cors cookie-parser
npm install -D typescript tsx vitest supertest @types/node @types/express @types/jsonwebtoken @types/cors @types/cookie-parser @types/supertest
```

`tsconfig.json` source, test, Vitest config бүгдийг strict typecheck хийнэ; build config зөвхөн production source-г emit хийнэ:

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "noEmit": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true,
    "types": ["node", "vitest/globals"]
  },
  "include": ["src/**/*.ts", "tests/**/*.ts", "vitest.config.ts"]
}
```

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "noEmit": false,
    "noEmitOnError": true,
    "rootDir": "src",
    "outDir": "dist",
    "types": ["node"]
  },
  "include": ["src/**/*.ts"],
  "exclude": ["src/**/*.test.ts", "src/**/__tests__/**"]
}
```

`.ts` source доторх relative import emitted file рүү заах тул `./config/env.js` гэх мэт `.js` suffix хэвээр байна. Өдөр бүр `npm run typecheck`; deploy-оос өмнө `npm run build` ажиллуул.

`.env` (Module 07-07):
```
MONGODB_URI=<your-connection-string>
JWT_SECRET=<paste-generated-64-hex-value>
JWT_ISSUER=task-manager-api
JWT_AUDIENCE=task-manager-web
PORT=3000
CLIENT_ORIGIN=http://localhost:5173
```

> ⚠️ `.gitignore`-д `node_modules`, `.env` заавал (Module 07-07).

---

`src/config/env.ts`-д startup үеийн contract-оо fail-fast шалга:

```typescript
import { z } from "zod";

export const env = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  JWT_ISSUER: z.string().min(1),
  JWT_AUDIENCE: z.string().min(1),
  CLIENT_ORIGIN: z.url(),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
}).parse(process.env);
```

`src/types/express.d.ts`-д validation/auth middleware-ийн нэмдэг property-г нэг удаа тодорхойл. Энэ declaration нь route дарааллын runtime contract-ийг TypeScript-д мэдэгдэнэ:

```typescript
import type { Types } from "mongoose";

type TaskStatus = "todo" | "in-progress" | "done";
type TaskPriority = "low" | "medium" | "high";

declare global {
  namespace Express {
    interface Request {
      user?: { _id: Types.ObjectId; name: string; email: string; role: "user" | "admin" };
      validatedBody?: {
        title?: string;
        description?: string;
        status?: TaskStatus;
        priority?: TaskPriority;
        dueDate?: string | null;
      };
      validatedParams?: { id: string };
      validatedQuery?: { page: number; limit: number; status?: TaskStatus };
    }
  }
}

export {};
```

Property-ууд public route эсвэл middleware-ээс **өмнө** байхгүй тул optional. Protected controller эхэндээ middleware contract-оо runtime guard-аар narrow хийнэ; global declaration-ээр худал баталгаа өгөхгүй.

## 2. Алхам 1 — Суурь сервер + DB

Эхлээд хамгийн бага ажилладаг серверээс эхэл (Module 04-03, 05-04):

```typescript
// src/app.ts
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";

const app = express();
app.use(cors({
  origin: env.CLIENT_ORIGIN,
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "X-CSRF-Protection"],
}));
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const trustedOrigin = req.get("Origin") === env.CLIENT_ORIGIN;
  const hasCsrfMarker = req.get("X-CSRF-Protection") === "1";
  if (!trustedOrigin || !hasCsrfMarker) {
    return res.status(403).json({ error: "CSRF шалгалт амжилтгүй" });
  }
  next();
});

app.get("/health", (req, res) => res.json({ status: "ok" }));  // тест (Module 10-07)

export default app;
```

```typescript
// src/server.ts
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

await connectDB();
app.listen(env.PORT, () => console.log(`http://localhost:${env.PORT}`));
```

> ✅ **Шалга:** `npm run dev` → `/health` хариулж байна уу? DB холбогдсон уу? Энэ ажиллаж байж дараагийнх руу.

---

## 3. Алхам 2 — User model + Auth

Module 07-04-ийн auth-ийг бүрэн хэрэгжүүл:

```typescript
// src/models/user.model.ts — pre-save hash + comparePassword (Module 07-04)
// src/controllers/auth.controller.ts — register, login (Module 07-04)
// src/routes/auth.routes.ts
```

Route холбох:
```typescript
// src/app.ts-д
import authRoutes from "./routes/auth.routes.js";
app.use("/api/auth", authRoutes);
```

> ✅ **Шалга (curl cookie jar):** register/login → 201/200 + safe user DTO, `Set-Cookie`-д `HttpOnly` байна уу, JSON body-д token байхгүй юу, DB-д `$argon2id$...` hash байна уу? Mutation хүсэлтэд Origin + CSRF header хоёул хэрэгтэй.

---

## 4. Алхам 3 — Auth middleware

Module 07-05-ийн `protect` middleware:

```typescript
// src/middleware/auth.middleware.ts — protect (токен шалгах, req.user тогтоох)
```

> ✅ Энэ нь дараагийн task route-уудыг хамгаална.

---

## 5. Алхам 4 — Task model + CRUD

Module 04-05 + 05-04-ийг нэгтгэнэ. Эхлээд ownership/input contract-ийн нэг integration test-ийг **RED** болго:

```typescript
import { expect, test } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { env } from "../src/config/env.js";

test("client owner field оруулбал 400", async () => {
  const agent = request.agent(app);
  await agent.post("/api/auth/register")
    .set("Origin", env.CLIENT_ORIGIN)
    .set("X-CSRF-Protection", "1")
    .send({
      name: "Alice",
      email: "alice@example.com",
      password: "correct-horse-battery",
    });

  const response = await agent.post("/api/tasks")
    .set("Origin", env.CLIENT_ORIGIN)
    .set("X-CSRF-Protection", "1")
    .send({ title: "Task", owner: "507f1f77bcf86cd799439011" });

  expect(response.status).toBe(400);
});
```

Route/schema байхгүй үед test эхлээд fail болохыг хар (RED), доорх хамгийн бага implementation-оор pass болго (GREEN), дараа нь давталтыг цэвэрлэ (REFACTOR). Test DB setup/cleanup ба илүү олон negative contract test-ийг Module 11-06-д бүрэн хийнэ.

```typescript
// src/models/task.model.ts (Module 11-02-ийн schema)

// src/controllers/task.controller.ts
import type { Request, Response } from "express";
import Task from "../models/task.model.js";

function requireUser(req: Request): asserts req is Request & {
  user: NonNullable<Request["user"]>;
} {
  if (!req.user) throw new Error("protect middleware contract зөрлөө");
}

function requireBody(req: Request): asserts req is Request & {
  validatedBody: NonNullable<Request["validatedBody"]>;
} {
  if (!req.validatedBody) throw new Error("body validation contract зөрлөө");
}

function requireParams(req: Request): asserts req is Request & {
  validatedParams: NonNullable<Request["validatedParams"]>;
} {
  if (!req.validatedParams) throw new Error("params validation contract зөрлөө");
}

function requireQuery(req: Request): asserts req is Request & {
  validatedQuery: NonNullable<Request["validatedQuery"]>;
} {
  if (!req.validatedQuery) throw new Error("query validation contract зөрлөө");
}

type TaskRecord = {
  _id: { toString(): string };
  title: string;
  description?: string;
  status: "todo" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
  dueDate?: Date | null;
  createdAt: Date;
};

function toTaskDto(task: TaskRecord) {
  return {
    id: task._id.toString(),
    title: task.title,
    description: task.description ?? "",
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate ?? null,
    createdAt: task.createdAt,
  };
}

// Зөвхөн ӨӨРИЙН даалгавруудыг авах (ownership — Module 07-05)
export async function getTasks(req: Request, res: Response) {
  requireUser(req);
  requireQuery(req);
  const { page, limit, status } = req.validatedQuery;
  const filter = {
    owner: req.user._id,
    ...(status && { status }),
  };
  const [tasks, total] = await Promise.all([
    Task.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    Task.countDocuments(filter),
  ]);
  res.json({
    data: tasks.map(toTaskDto),
    pagination: { page, total, totalPages: Math.ceil(total / limit) },
  });
}

export async function getTask(req: Request, res: Response) {
  requireUser(req);
  requireParams(req);
  const task = await Task.findOne({
    _id: req.validatedParams.id,
    owner: req.user._id,
  });
  if (!task) return res.status(404).json({ error: "Олдсонгүй" });
  res.json(toTaskDto(task));
}

export async function createTask(req: Request, res: Response) {
  requireUser(req);
  requireBody(req);
  const task = await Task.create({
    ...req.validatedBody,
    owner: req.user._id,
  });
  res.status(201).json(toTaskDto(task));
}

export async function updateTask(req: Request, res: Response) {
  requireUser(req);
  requireParams(req);
  requireBody(req);
  const task = await Task.findOneAndUpdate(
    { _id: req.validatedParams.id, owner: req.user._id },
    { $set: req.validatedBody },
    { new: true, runValidators: true }
  );
  if (!task) return res.status(404).json({ error: "Олдсонгүй" });
  res.json(toTaskDto(task));
}

export async function deleteTask(req: Request, res: Response) {
  requireUser(req);
  requireParams(req);
  const task = await Task.findOneAndDelete({
    _id: req.validatedParams.id,
    owner: req.user._id,
  });
  if (!task) return res.status(404).json({ error: "Олдсонгүй" });
  res.status(204).end();
}
```

> 🔑 **Гол цэг:** owner id client-ээс биш, `protect`-ийн DB-ээс уншсан `req.user._id`-аас ирнэ. Read/update/delete бүр owner-scoped **нэг query** хэрэглэнэ. Resource байхгүй ба бусдынх аль алинд ижил 404 буцаана. `toTaskDto` нь owner/internal Mongoose field-ийг задруулахгүй, API-ийн тогтвортой `id` contract-ийг мөрдөнө.

---

## 6. Алхам 5 — Task routes (protected)

```typescript
// src/routes/task.routes.ts
import express from "express";
import * as controller from "../controllers/task.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import {
  createTaskSchema,
  listTasksQuerySchema,
  taskIdSchema,
  updateTaskSchema,
  validateBody,
  validateParams,
  validateQuery,
} from "../middleware/validate.js";

const router = express.Router();

router.use(protect);  // БҮХ task route хамгаалагдана (Module 07-05)

router.get("/", validateQuery(listTasksQuerySchema), controller.getTasks);
router.post("/", validateBody(createTaskSchema), controller.createTask);
router.get("/:id", validateParams(taskIdSchema), controller.getTask);
router.patch("/:id", validateParams(taskIdSchema), validateBody(updateTaskSchema), controller.updateTask);
router.delete("/:id", validateParams(taskIdSchema), controller.deleteTask);

export default router;
```

`router.use(protect)` — энэ router-ийн **бүх** route-д protect ажиллана. Цэвэрхэн.

```typescript
// src/app.ts-д
app.use("/api/tasks", taskRoutes);
```

---

## 7. Алхам 6 — Validation + Error handling

Module 04-06 (Zod) + 04-07 (error handler). “Validation нэм” гэж орхихгүй, controller-ийн boundary contract-оо тодорхой бич:

```typescript
// src/middleware/validate.ts
import { z } from "zod";
import type { NextFunction, Request, Response } from "express";

const status = z.enum(["todo", "in-progress", "done"]);
const priority = z.enum(["low", "medium", "high"]);
const taskFields = {
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000),
  status,
  priority,
  dueDate: z.union([z.iso.datetime(), z.null()]),
};

export const createTaskSchema = z.object({
  title: taskFields.title,
  description: taskFields.description.optional(),
  status: taskFields.status.optional(),
  priority: taskFields.priority.optional(),
  dueDate: taskFields.dueDate.optional(),
}).strict();

export const updateTaskSchema = z.object(taskFields)
  .partial()
  .strict()
  .refine((body) => Object.keys(body).length > 0, "Ядаж нэг талбар шинэчилнэ");

export const taskIdSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Task id буруу"),
}).strict();

export const listTasksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: status.optional(),
}).strict();

function invalidInput(
  res: Response,
  issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>
) {
  return res.status(400).json({
    error: "Оролтын утга буруу",
    details: issues.map(({ path, message }) => ({ path, message })),
  });
}

export const validateBody = <T extends Express.Request["validatedBody"]>(schema: z.ZodType<T>) =>
  (req: Request, res: Response, next: NextFunction) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return invalidInput(res, result.error.issues);
  }
  req.validatedBody = result.data;
  next();
};

export const validateParams = <T extends Express.Request["validatedParams"]>(schema: z.ZodType<T>) =>
  (req: Request, res: Response, next: NextFunction) => {
  const result = schema.safeParse(req.params);
  if (!result.success) return invalidInput(res, result.error.issues);
  req.validatedParams = result.data;
  next();
};

export const validateQuery = <T extends Express.Request["validatedQuery"]>(schema: z.ZodType<T>) =>
  (req: Request, res: Response, next: NextFunction) => {
  const result = schema.safeParse(req.query);
  if (!result.success) return invalidInput(res, result.error.issues);
  req.validatedQuery = result.data;
  next();
};
```

```typescript
// src/app.ts — хамгийн сүүлд (Module 04-07)
app.use((req, res) => res.status(404).json({ error: "Зам олдсонгүй" }));
app.use(errorHandler);
```

Express 5 rejected Promise-ийг error middleware рүү автоматаар дамжуулдаг тул controller бүрийг legacy `asyncHandler`-аар давхар боох шаардлагагүй. Error middleware `res.headersSent`-ийг шалгаж, duplicate key-г 409, мэдэгдэх validation алдааг 400, бусдыг internal log + generic 500 болгоно; stack/DB detail client-д задруулахгүй.

---

## 8. Backend шалгах жагсаалт

Бүх endpoint-ийг Postman-аар турш:

- ✅ `/health` — 200.
- ✅ Register → 201 + safe user, HttpOnly cookie; JSON-д token үгүй.
- ✅ Login → safe user + cookie (буруу нууц үг → ижил 401 мессеж).
- ✅ Tasks (токенгүй) → 401.
- ✅ Tasks (токентой) → өөрийн даалгаврууд.
- ✅ Create task → 201, owner тохирсон.
- ✅ Бусдын task унших/засах/устгах → resource байхгүйтэй ижил 404.
- ✅ Validation: дутуу/unknown field/буруу id/page/enum → 400.

> 🔑 **Backend бүрэн ажиллаж, тестлэгдсэний дараа** frontend рүү шилж (Module 11-04). API бэлэн бол frontend холбоход амар.

---

## 📝 Дүгнэлт

- Backend-ийг **цэгцтэй бүтцээр** (Module 04-08), алхам алхмаар бүтээ.
- Дараалал: суурь сервер+DB → auth → middleware → task CRUD → routes → validation/error.
- **Алхам бүрд эхлээд automated RED test**, дараа нь implementation; curl/Postman нь нэмэлт exploratory шалгалт.
- Гол цэгүүд: `req.user._id`, owner-scoped query + ижил 404, strict body/params/query validation, `router.use(protect)`.
- Backend бүрэн тестлэгдсэний дараа frontend рүү.

---

## ✅ Даалгавар

1. Backend бүтцийг бэлд (хавтас, npm суулгах, .env, .gitignore).
2. Суурь сервер + DB холболт → `/health` шалга.
3. User model + auth (register/login) → Postman-аар турш.
4. `protect` middleware бич.
5. Task model + CRUD controller (ownership-тэй) бич.
6. Task routes (`router.use(protect)`) холбо.
7. Validation + error handler нэм.
8. Бүх endpoint-ийг шалгах жагсаалтаар турш.

---

➡️ Дараагийн хичээл: [`04-frontend-build.md`](./04-frontend-build.md)
