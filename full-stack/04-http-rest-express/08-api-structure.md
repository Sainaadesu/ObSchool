# 08 — Төслийн бүтэц (route / controller / service)

> Одоо хүртэл бүх кодыг нэг `server.js`-д бичсэн. Жижиг төсөлд OK ч, том төсөлд эмх замбараагүй болно. Энэ хичээлд кодоо мэргэжлийн түвшинд **цэгцлэх** аргыг сурна.

## 🎯 Зорилго

- Яагаад кодоо давхаргад хуваах ёстойг ойлгох
- Route, controller, service давхаргуудыг салгах
- Express Router ашиглах
- Цэгцтэй төслийн бүтэц зохион байгуулах

---

## 1. Асуудал — бүгд нэг файлд

```javascript
// server.js — 500+ мөр, бүх зүйл энд...
app.get("/notes", (req, res) => { /* ... */ });
app.post("/notes", (req, res) => { /* ... */ });
app.get("/users", (req, res) => { /* ... */ });
// ... 50 route, validation, DB логик бүгд холилдсон ...
```

**Асуудлууд:**
- 📜 Файл хэт урт, нэг зүйл олоход хэцүү.
- 🔁 Код давтагдана.
- 🧪 Тестлэхэд хэцүү.
- 👥 Багаар ажиллахад зөрчилдөнө.

**Шийдэл:** кодыг **үүрэг хариуцлагаар** нь давхаргад хуваах (separation of concerns).

---

## 2. Давхаргат архитектур (layered architecture)

Хүсэлт дараах давхаргуудаар дамжина. Давхарга бүр **нэг л зүйл** хариуцна:

```
Request
   │
   ▼
┌─────────────┐
│   ROUTES    │  "Аль URL → аль controller" (зам тодорхойлно)
└──────┬──────┘
       ▼
┌─────────────┐
│ CONTROLLERS │  HTTP-г зохицуулна (req унших, res буцаах)
└──────┬──────┘
       ▼
┌─────────────┐
│  SERVICES   │  Бизнес логик (дүрэм, тооцоолол)
└──────┬──────┘
       ▼
┌─────────────┐
│   MODELS    │  Өгөгдөлтэй харьцах (DB query)
└─────────────┘
```

- **Routes** — зөвхөн "аль зам аль функц рүү" гэдгийг заана.
- **Controllers** — HTTP-ийн тал (req-ээс өгөгдөл авах, статус+хариу буцаах).
- **Services** — бодит **бизнес логик** (дүрэм, тооцоо). HTTP-г мэдэхгүй.
- **Models** — өгөгдлийн сантай харьцах (Module 05/06).

> 🔑 Гол санаа: давхарга бүр зөвхөн өөрийн ажлыг хийнэ. Controller нь DB query бичихгүй, service нь `req/res`-ийг мэдэхгүй. Энэ нь кодыг цэвэр, тестлэх боломжтой болгоно.

---

## 3. Төслийн хавтасны бүтэц

```
my-api/
├── src/
│   ├── routes/
│   │   └── notes.routes.js       ← зам тодорхойлох
│   ├── controllers/
│   │   └── notes.controller.js   ← HTTP зохицуулах
│   ├── services/
│   │   └── notes.service.js      ← бизнес логик
│   ├── models/
│   │   └── note.model.js         ← өгөгдөл (DB, дараа)
│   ├── schemas/
│   │   └── note.schema.js        ← API input contract (Zod)
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── validate.js
│   ├── utils/
│   │   └── errors.js
│   └── app.js                    ← Express тохиргоо
├── server.js                     ← эхлүүлэх цэг
├── .env
├── .gitignore
└── package.json
```

> Энэ бол бодит Node/Express төслүүдийн нийтлэг бүтэц. Багаас баг зөрж болох ч зарчим ижил.

---

## 4. Express Router — замуудыг салгах

`express.Router()` нь route-уудыг тусдаа файлд бүлэглэх боломж олгоно.

`src/routes/notes.routes.js`:

```javascript
import express from "express";
import * as notesController from "../controllers/notes.controller.js";
import { validateBody, validateParams } from "../middleware/validate.js";
import { noteBodySchema, noteIdParamsSchema } from "../schemas/note.schema.js";

const router = express.Router();

router.get("/", notesController.getAllNotes);
router.get("/:id", validateParams(noteIdParamsSchema), notesController.getNoteById);
router.post("/", validateBody(noteBodySchema), notesController.createNote);
router.put(
  "/:id",
  validateParams(noteIdParamsSchema),
  validateBody(noteBodySchema),
  notesController.updateNote
);
router.delete("/:id", validateParams(noteIdParamsSchema), notesController.deleteNote);

export default router;
```

`src/schemas/note.schema.js`:

```javascript
import * as z from "zod";

export const noteBodySchema = z.strictObject({
  title: z.string().trim().min(1).max(120),
  content: z.string().trim().min(1).max(5000),
});

export const noteIdParamsSchema = z.strictObject({
  id: z.coerce.number().int().positive(),
});
```

`validateBody` нь 06-р хичээлийн middleware. `src/middleware/validate.js`-д params хувилбарыг нэм:

```javascript
export function validateParams(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      return res.status(400).json({ error: "ID эерэг бүхэл тоо байх ёстой" });
    }
    res.locals.validatedParams = result.data;
    next();
  };
}
```

Validated утгууд `res.locals.validatedBody`, `res.locals.validatedParams`-д байна. Route ингэж boundary дээр validate хийснээр controller/service raw `req.body` болон string/`NaN` ID-д итгэхгүй.

`src/app.js`-д холбох:

```javascript
import express from "express";
import notesRoutes from "./routes/notes.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
app.use(express.json());

app.use("/notes", notesRoutes);  // бүх /notes/* → notesRoutes

app.use((req, res) => res.status(404).json({ error: "Зам олдсонгүй" }));
app.use(errorHandler); // route ба 404-ийн дараа, хамгийн сүүлд

export default app;
```

> `app.use("/notes", notesRoutes)` — `/notes`-ээр эхэлсэн бүх замыг тэр router-т шилжүүлнэ. Router доторх `/` нь `/notes`, `/:id` нь `/notes/:id` болно.

---

## 5. Controller — HTTP давхарга

`src/controllers/notes.controller.js`:

```javascript
import * as notesService from "../services/notes.service.js";

export async function getAllNotes(req, res) {
  const notes = await notesService.getAll();
  res.json(notes);
}

export async function getNoteById(req, res) {
  const note = await notesService.getById(res.locals.validatedParams.id);
  res.json(note);
}

export async function createNote(req, res) {
  const note = await notesService.create(res.locals.validatedBody);
  res.location(`/notes/${note.id}`).status(201).json(note);
}

export async function updateNote(req, res) {
  const note = await notesService.update(
    res.locals.validatedParams.id,
    res.locals.validatedBody
  );
  res.json(note);
}

export async function deleteNote(req, res) {
  await notesService.remove(res.locals.validatedParams.id);
  res.status(204).end();
}
```

> Express 5 нь эдгээр `async` controller-оос reject болсон Promise-ийг төвлөрсөн `errorHandler` руу автоматаар дамжуулна.

> Анхаар: controller нь зөвхөн **HTTP-ийн тал** — req-ээс уншиж, service дуудаж, res буцаана. **Бизнес логик байхгүй.**

---

## 6. Service — бизнес логик давхарга

`src/services/notes.service.js`:

```javascript
import { NotFoundError } from "../utils/errors.js";

// (Одоохондоо санах ойд; Module 05/06-д DB-ээр солино)
let notes = [{ id: 1, title: "Эхний", content: "..." }];

export async function getAll() {
  return notes;
}

export async function getById(id) {
  const note = notes.find((n) => n.id === id);
  if (!note) throw new NotFoundError("Тэмдэглэл олдсонгүй");
  return note;
}

export async function create(data) {
  const nextId = notes.reduce((maxId, note) => Math.max(maxId, note.id), 0) + 1;
  const note = {
    id: nextId,
    title: data.title,
    content: data.content,
  };
  notes = [...notes, note];
  return note;
}

export async function update(id, data) {
  const current = await getById(id);  // олдохгүй бол шиднэ
  const updated = {
    ...current,
    title: data.title,
    content: data.content,
  };
  notes = notes.map((note) => (note.id === id ? updated : note));
  return updated;
}

export async function remove(id) {
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) throw new NotFoundError("Тэмдэглэл олдсонгүй");
  notes = notes.filter((note) => note.id !== id);
}
```

> Анхаар: service нь `req/res`-ийг **огт мэдэхгүй**. Зөвхөн өгөгдөл, логиктой ажиллана. Тийм болохоор тестлэхэд амар, дахин ашиглагдана.

---

## 7. server.js — эхлүүлэх цэг

`server.js`:

```javascript
import app from "./src/app.js";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Сервер ажиллаж байна: http://localhost:${PORT}`);
});
```

> Тохиргоо (`app.js`) ба эхлүүлэлт (`server.js`)-ийг салгах нь сайн дадал — тестэд app-ийг асаалгүйгээр ашиглаж болно.

---

## 8. Яагаад энэ зүтгэл нь үнэ цэнэтэй вэ?

Эхэндээ "илүү олон файл, илүү төвөгтэй" мэт. Гэхдээ:

- 🔍 **Олоход амар** — notes-ийн логик хаана байгаа нь тодорхой.
- 🧪 **Тестлэхэд амар** — service-ийг HTTP-гүйгээр тусад нь тестлэнэ.
- ♻️ **Дахин ашиглагдана** — service-ийг өөр газраас дуудаж болно.
- 📈 **Өргөтгөхөд амар** — шинэ нөөц (users, products) нэмэхэд ижил загвар.
- 👥 **Багаар ажиллахад** — хүн бүр өөр файл дээр ажиллана.

> 📌 Энэ бүтэц нь Module 05/06-д DB холбоход маш тустай: зөвхөн **service/model** давхаргыг өөрчилнө, controller/route хэвээр. Capstone (Module 11)-д яг ийм бүтэц ашиглана.

---

## 📝 Дүгнэлт

- Бүх кодыг нэг файлд биш, **давхаргад** хувааж цэгцэл (separation of concerns).
- **Routes** (зам) → **Controllers** (HTTP) → **Services** (логик) → **Models** (өгөгдөл).
- **`express.Router()`** — замуудыг тусдаа файлд бүлэглэнэ.
- Controller нь `req/res` зохицуулна; service нь HTTP-г мэдэхгүй, зөвхөн логик.
- `app.js` (тохиргоо) ба `server.js` (эхлүүлэлт)-ийг салга.
- Энэ бүтэц: олох/тест/өргөтгөл/багаар ажиллахад дөхөмтэй.

---

## ✅ Дасгал

1. Module 04-05-ийн notes API-г дээрх бүтцэд шилжүүл (routes/controllers/services салгах).
2. `express.Router()`-ээр notes замуудыг тусдаа файл болго, `app.js`-д холбо.
3. Service давхаргыг `req/res`-гүйгээр бичсэн эсэхээ шалга (зөвхөн өгөгдөл).
4. Шинэ нөөц **users** нэмж, ижил бүтцээр (route/controller/service) бич.
5. Бод: яагаад service давхаргад `res.json()` бичих нь буруу вэ?

---

➡️ Дараагийн хичээл: [`09-rest-best-practices.md`](./09-rest-best-practices.md)
