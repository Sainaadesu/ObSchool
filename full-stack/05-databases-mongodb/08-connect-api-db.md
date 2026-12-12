# 08 — Дадлага: API-аа MongoDB-тэй холбох

> Энэ бол модулийн оргил хичээл. Module 04-ийн санах ойн API-г бодит **MongoDB**-тэй холбож, өгөгдлийг **байнга** хадгалдаг болгоно. Энэ бол жинхэнэ backend!

## 🎯 Зорилго

- Module 04 + Module 05-ийг нэгтгэх
- Бодит, өгөгдлийн сантай холбогдсон CRUD API бүтээх
- Цэгцтэй бүтцэд DB-г оруулах

---

## 1. Юу хийх вэ?

Module 04-08-ийн notes API-н санах ойн массивыг **MongoDB**-ээр солино. HTTP contract (route, status, JSON shape) тогтвортой байж болох ч persistence нь async query, DB error, ObjectId зэрэг шинэ нөхцөлтэй. Сургалтын энэ жижиг жишээнд controller model-ийг шууд дуудна; том төсөлд query-г service/repository-д салгана.

---

## 2. Төслийн бүтэц

```
notes-api/
├── src/
│   ├── config/
│   │   └── db.js                  ← MongoDB холболт
│   ├── models/
│   │   ├── note.model.js          ← Mongoose schema/model
│   │   └── note.schema.js         ← Zod API input schema
│   ├── routes/
│   │   └── note.routes.js
│   ├── controllers/
│   │   └── note.controller.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── validate.js
│   └── app.js
├── server.js
├── .env                           ← MONGODB_URI (нууц!)
├── .gitignore
└── package.json
```

---

## 3. Тохиргоо

```bash
npm init -y
npm pkg set type=module
npm pkg set scripts.dev="node --watch --env-file=.env server.js"
npm install express mongoose zod
```

`package.json`-ийн гол хэсэг (дээрх командууд бусад талбарыг хадгална):
```json
{
  "type": "module",
  "scripts": {
    "dev": "node --watch --env-file=.env server.js"
  }
}
```

`.env` (⚠️ `.gitignore`-д нэм!):
```
MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_URL_ENCODED_PASSWORD@YOUR_CLUSTER/notesdb
PORT=3000
```

`.gitignore`:
```
node_modules
.env
```

> 💡 Энэ курсын Node.js 24 LTS-д `node --env-file=.env` built-in. Тиймээс энэ жишээнд `dotenv`, `nodemon` тусад нь суулгахгүй.

`YOUR_...` хэсгийг өөрийн local/provider утгаар солино. Бодит credential-ийг lesson, screenshot, Git history-д бүү оруул; санамсаргүй commit хийсэн бол файлаас арилгахаас гадна credential-ээ revoke/rotate хийнэ.

---

## 4. MongoDB холболт

`src/config/db.js`:

```javascript
import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI тохируулаагүй байна");

  await mongoose.connect(uri);
  console.log("✅ MongoDB холбогдлоо");
}
```

---

## 5. Model

`src/models/note.model.js`:

```javascript
import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Note", noteSchema);
```

---

## 6. Оролтын schema ба middleware (Zod 4)

`src/middleware/validate.js`:

```javascript
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    res.locals.validatedBody = result.data;
    next();
  };
}
```

`src/models/note.schema.js`:

```javascript
import * as z from "zod";

export const noteBodySchema = z.strictObject({
  title: z.string().trim().min(1).max(120),
  content: z.string().trim().min(1).max(5000),
});
```

Raw `req.body`-г DB рүү дамжуулахгүй; Zod-ийн allowlist-аар гарсан `res.locals.validatedBody`-г хэрэглэнэ.

---

## 7. Controller (DB-тэй)

`src/controllers/note.controller.js`:

```javascript
import Note from "../models/note.model.js";

// READ all
export async function getAllNotes(req, res) {
  const notes = await Note.find().sort({ createdAt: -1 }).limit(100);
  res.json(notes);
}

// READ one
export async function getNoteById(req, res) {
  const note = await Note.findById(req.params.id);
  if (!note) return res.status(404).json({ error: "Олдсонгүй" });
  res.json(note);
}

// CREATE
export async function createNote(req, res) {
  const note = await Note.create(res.locals.validatedBody);
  res.location(`/api/notes/${note.id}`).status(201).json(note);
}

// UPDATE — PUT contract тул title, content хоёул validate хийгдсэн
export async function updateNote(req, res) {
  const note = await Note.findByIdAndUpdate(req.params.id, res.locals.validatedBody, {
    new: true,
    runValidators: true,
  });
  if (!note) return res.status(404).json({ error: "Олдсонгүй" });
  res.json(note);
}

// DELETE
export async function deleteNote(req, res) {
  const note = await Note.findByIdAndDelete(req.params.id);
  if (!note) return res.status(404).json({ error: "Олдсонгүй" });
  res.status(204).end();
}
```

> Express 5 эдгээр `async` handler-ийн rejected Promise/`throw`-г error middleware рүү автоматаар дамжуулна. `asyncHandler` wrapper шаардлагагүй.

---

## 8. Routes

`src/routes/note.routes.js`:

```javascript
import express from "express";
import * as controller from "../controllers/note.controller.js";
import { validateBody } from "../middleware/validate.js";
import { noteBodySchema } from "../models/note.schema.js";

const router = express.Router();

router.get("/", controller.getAllNotes);
router.get("/:id", controller.getNoteById);
router.post("/", validateBody(noteBodySchema), controller.createNote);
router.put("/:id", validateBody(noteBodySchema), controller.updateNote);
router.delete("/:id", controller.deleteNote);

export default router;
```

---

## 9. App ба Server

`src/app.js`:

```javascript
import express from "express";
import noteRoutes from "./routes/note.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
app.use(express.json());

app.use("/api/notes", noteRoutes);

// 404
app.use((req, res) => res.status(404).json({ error: "Зам олдсонгүй" }));

// Алдаа боловсруулагч
app.use(errorHandler);

export default app;
```

`server.js`:

```javascript
import app from "./src/app.js";
import { connectDB } from "./src/config/db.js";

const PORT = process.env.PORT || 3000;

try {
  await connectDB();  // эхлээд DB-тэй холбогд
  app.listen(PORT, () => {
    console.log(`🚀 Сервер: http://localhost:${PORT}`);
  });
} catch (error) {
  console.error("❌ Сервер ассангүй:", error.message);
  process.exitCode = 1;
}
```

---

## 10. Туршиж үзэх

```bash
npm run dev
```

```bash
# Үүсгэх
curl -X POST http://localhost:3000/api/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"Эхний","content":"MongoDB-д хадгалагдсан!"}'

# Бүгдийг авах
curl http://localhost:3000/api/notes

# Нэгийг авах (id-г дээрх хариунаас ав)
curl http://localhost:3000/api/notes/ID_HERE
```

> 🎉 Одоо **серверийг дахин эхлүүлсэн ч өгөгдөл хэвээр**! Atlas-ийн Compass-аар орж, баримтуудаа нүдээр харж болно.

---

## 11. Mongoose алдаа зохицуулах

Schema validation зөрчигдвөл Mongoose `ValidationError` шиднэ. `errorHandler`-ийг сайжруулж 400 буцаая:

```javascript
// errorHandler.js
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  // Mongoose validation алдаа
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ errors: messages });
  }

  // Буруу ObjectId формат (жнь: /notes/abc)
  if (err.name === "CastError") {
    return res.status(400).json({ error: "Буруу ID формат" });
  }

  // unique index зөрчсөн (жишээ нь дараа email нэмбэл)
  if (err?.code === 11000) {
    return res.status(409).json({ error: "Давхардсан утга байна" });
  }

  console.error(err.stack ?? err);
  res.status(500).json({ error: "Серверийн дотоод алдаа" });
}
```

> Энэ нь Module 04-07 (error handling) + Module 05 (Mongoose)-ийг нэгтгэж байна. Validation, буруу ID зэргийг зохистой 400-аар хариулна.

---

## 📝 Дүгнэлт

- Module 04-ийн API + Module 05-ийн MongoDB = бодит, өгөгдлөө **байнга хадгалдаг** backend.
- HTTP contract-оо хадгалж, persistence кодоо Mongoose-ийн async query болгосон; DB-specific алдааг тусад нь зохицуулсан.
- Холболт: `connectDB` → `mongoose.connect(MONGODB_URI)` (`.env`-ээс).
- CRUD: `Note.find/findById/create/findByIdAndUpdate/findByIdAndDelete`.
- `errorHandler`-д Mongoose `ValidationError`, `CastError`, duplicate key-г ялгаж, үл мэдэгдэх 500-д generic message буцаа.
- Сервер дахин эхлэхэд өгөгдөл **алга болохгүй**!

---

## ✅ Дасгал (төслийн хэмжээний)

1. Дээрх notes API-г бүрэн бүтцээр нь бичиж, MongoDB-тэйгээ холбож ажиллуул.
2. Сервер дахин эхлүүлээд өгөгдөл хэвээр байгааг баталгаажуул.
3. Zod 4 `validateBody` middleware-ийг POST/PUT-д ажиллуулж, нэмэлт/хэт урт талбарыг 400 болго.
4. `errorHandler`-т ValidationError, CastError зохицуулалт нэм.
5. `GET /api/notes?search=...` query нэм (`$regex`-ээр гарчигт хайх).
6. **Том дадлага:** Ижил бүтцээр **products** эсвэл **books** API-г MongoDB-тэй бүрэн бүтээ.

---

## 🎉 Модуль 05 дууслаа!

Чи одоо:
- ✅ Өгөгдлийн сангийн суурь, SQL/NoSQL ялгааг ойлгосон
- ✅ MongoDB-д CRUD хийдэг
- ✅ Mongoose-ээр schema, model, validation хийдэг
- ✅ Хамаарал (embed/reference, populate) загварчилдаг
- ✅ Aggregation-аар тайлан гаргадаг
- ✅ Index-ээр гүйцэтгэл сайжруулдаг
- ✅ **API-аа бодит DB-тэй холбосон!**

**"Database сайн ойлгоогүй" гэсэн чиний асуудал ихээхэн шийдэгдлээ!** Одоо relational талыг — SQL ба PostgreSQL-ийг үзнэ. Хоёуланг мэдэх нь жинхэнэ инженерийн шинж.

---

➡️ Дараагийн модуль: [`../06-sql-postgresql/README.md`](../06-sql-postgresql/README.md)

> **Хувилбарын тэмдэглэл (2026-08-01):** Node.js 24 LTS, Express 5, Mongoose 9, Zod 4. [Express error handling](https://expressjs.com/en/5x/guide/error-handling/), [Mongoose docs](https://mongoosejs.com/docs/), [Zod docs](https://zod.dev/).
