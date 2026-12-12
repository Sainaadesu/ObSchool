# 05 — Backend-д TypeScript (Express + TS)

> TypeScript-ийг бодит backend-д хэрэглэе. Module 04-07-ийн Express API-г төрөлжүүлж, найдвартай болгоно.

## 🎯 Зорилго

- Node/Express төсөлд TS тохируулах
- Express route-ийг төрөлжүүлэх
- Бодит backend дахь TS хэрэглээ

---

## 1. Тохиргоо — TS төсөл

```bash
npm init -y
npm install express zod
npm install -D typescript @types/node @types/express tsx
npx tsc --init   # tsconfig.json үүсгэх
```

- `typescript` — TS compiler.
- `@types/node`, `@types/express` — Node, Express-ийн **төрлийн тодорхойлолт** (доор тайлбар).
- `tsx` — TS-ийг шууд ажиллуулагч (compile хэрэггүй, хөгжүүлэлтэд).

---

## 2. `@types` сангууд — гадны сангийн төрөл

Express зэрэг сангууд JavaScript-ээр бичигдсэн тул төрөлгүй. **`@types/...`** сангууд нь тэдгээрт төрөл нэмдэг:

```bash
npm install -D @types/express @types/node
```

> 💡 Олон алдартай сан өөрийн дотор төрөлтэй (жнь: Zod, Prisma). Зарим (Express) нь тусдаа `@types/...` сан шаардана. TS алдаа "Could not find declaration file" гарвал `@types/тэр-сан` суулга.

---

## 3. tsconfig.json — TS тохиргоо

`npx tsc --init` нь `tsconfig.json` үүсгэнэ. Чухал тохиргоонууд:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "./dist",        // compile хийсэн JS энд
    "rootDir": "./src",        // TS эх код энд
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "verbatimModuleSyntax": true,
    "noEmitOnError": true,
    "esModuleInterop": true
  }
}
```

> `"strict": true` — хамгийн чухал. Бүх хатуу шалгалтыг идэвхжүүлж, TS-ийн бүх давуу талыг өгнө. Заавал асаа.

`package.json`:
```json
{
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "typecheck": "tsc --noEmit",
    "build": "tsc",
    "start": "node dist/server.js"
  }
}
```

`tsx` хурдан ажиллуулдаг ч дангаараа type-check хийхгүй. Тиймээс dev/CI-д `npm run typecheck`, production artifact-д `npm run build` хоёрыг тусад нь ажиллуул. `NodeNext` ESM source import-д output дээр байх өргөтгөлийг бичнэ: `import { helper } from "./helper.js"` — TypeScript `.ts` source-ийг олж, emit-д зөв `.js` үлдээнэ.

---

## 4. Express сервер TS-ээр

`src/server.ts`:

```typescript
import express, { type Request, type Response } from "express";

const app = express();
app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.json({ message: "TypeScript API!" });
});

app.listen(3000, () => console.log("http://localhost:3000"));
```

`Request`, `Response` — Express-ийн төрлүүд (`@types/express`-ээс). `req`, `res`-д төрөл өгснөөр autocomplete, шалгалт ажиллана.

---

## 5. Route-ийг төрөлжүүлэх

```typescript
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { type Request, type Response } from "express";

interface Note {
  id: string;
  title: string;
  content: string;
}

let notes: readonly Note[] = [];

const CreateNoteSchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.string().trim().min(1).max(10_000),
}).strict();

// req.body-г төрөлжүүлэх
app.post("/notes", (req: Request<Record<string, never>, unknown, unknown>, res: Response) => {
  const result = CreateNoteSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: "Оролтын утга буруу", details: result.error.issues });
  }
  const { title, content } = result.data;

  const note: Note = { id: randomUUID(), title, content };
  notes = [...notes, note];

  res.status(201).json(note);
});

// req.params-ийг төрөлжүүлэх
app.get("/notes/:id", (req: Request<{ id: string }>, res: Response) => {
  const id = z.uuid().safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ error: "ID буруу" });
  const note = notes.find((item) => item.id === id.data);

  if (!note) {
    return res.status(404).json({ error: "Олдсонгүй" });
  }
  res.json(note);
});
```

> 🔑 Type нь runtime хамгаалалт биш: `req.body`, `req.params` гаднаас ирдэг тул эхлээд `unknown`, дараа нь Zod-оор parse хийсэн. `as CreateNoteBody` гэж хүчээр итгэвэл халдагчийн буруу payload runtime-д нэвтэрнэ.

---

## 6. Mongoose + TypeScript

Module 05-ийн Mongoose-ийг төрөлжүүлэх:

```typescript
import mongoose, { Schema } from "mongoose";

// Document-ийн төрөл
interface User {
  name: string;
  email: string;
  age?: number;
}

const userSchema = new Schema<User>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  age: Number,
});

const UserModel = mongoose.model<User>("User", userSchema);

// Одоо CRUD нь төрөлтэй:
const user = await UserModel.findById(id);  // user нь hydrated document | null
```

> `Schema<IUser>`, `model<IUser>` — generic (Module 09-04)! Mongoose-д төрөл өгснөөр query үр дүн төрөлжинө.

---

## 7. Prisma + TypeScript (автомат төрөл)

Prisma (Module 06-07)-ийн том давуу тал: schema-аас **автоматаар төрөл** үүсгэдэг:

```typescript
// src/services/user.service.ts
// Module 06-07-ийн src/db.ts нь generated client + PrismaPg adapter-тай
// ганц shared instance export хийсэн.
import { prisma } from "../db.js";

const user = await prisma.user.findUnique({ where: { id: 1 } });
// user автоматаар зөв төрөлтэй — гараар interface бичих шаардлагагүй!
user.name;   // ✅ autocomplete
user.xyz;    // ❌ АЛДАА
```

> 🔑 Prisma 7-д `prisma-client` generator-ийн custom output (`src/generated/prisma`) болон PostgreSQL driver adapter ашиглана. Route бүрд client үүсгэхгүй; Module 06-07-ийн `db.ts`-ийн shared `prisma`-г импортол. Schema-аас query-ийн compile-time төрөл үүсэх ч HTTP input, raw SQL, JSON field болон гаднын өгөгдөл runtime validation шаардана.

---

## 8. Алдаа боловсруулалт + TS

Module 04-07-ийн error handler-ийг төрөлжүүлэх:

```typescript
import { type Request, type Response, type NextFunction } from "express";

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (res.headersSent) return next(err);
  const message = err instanceof Error ? err.message : "Unknown error";
  console.error("Unexpected request error", { method: req.method, path: req.path, message });
  res.status(500).json({ error: "Серверийн алдаа гарлаа" });
}
```

`NextFunction` — `next`-ийн төрөл. 4 параметртэй middleware нь алдаа боловсруулагч (Module 04-07).

---

## 📝 Дүгнэлт

- TS backend: `typescript`, `@types/node`, `@types/express`, `tsx` суулгана.
- **`@types/...`** — JS сангуудад төрөл нэмнэ (Express г.м).
- **`tsconfig.json`** — Node ESM-д `NodeNext`, `strict`, `noEmitOnError`; `tsx` run хийхээс тусдаа `tsc --noEmit` шалгана.
- Express: `Request`, `Response`, `NextFunction` төрлүүд.
- `Note` interface-ээр route-ийг төрөлжүүл (нэг "үнэн").
- **Mongoose:** `Schema<IUser>`, `model<IUser>` (generic).
- **Prisma:** schema-аас **автомат төрөл** (TS-тэй хамгийн хүчтэй).

---

## ✅ Дасгал

1. TS Express төсөл тохируул (`tsconfig`, `tsx`, `@types`).
2. `Request`, `Response`-тэй эхний route бич, ажиллуул.
3. `Note` interface зарлаж, CRUD route-уудыг төрөлжүүл.
4. `req.body: unknown`-ийг Zod schema-аар parse хий; буруу body-д 400 буцаа.
5. (Сонголт) Mongoose model-ийг `Schema<IUser>`-ээр төрөлжүүл.
6. Бод: Prisma яагаад TS-тэй онцгой сайн зохицдог вэ?

---

➡️ Дараагийн хичээл: [`06-ts-in-react.md`](./06-ts-in-react.md)
