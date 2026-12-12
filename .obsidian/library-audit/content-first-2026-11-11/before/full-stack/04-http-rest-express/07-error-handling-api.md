# 07 — API дахь алдаа боловсруулалт

> Алдаа гарах нь жам. Чухал нь request-ийн алдааг **зохистой** ангилж, хэрэглэгчид аюулгүй, ойлгомжтой хариу өгөх явдал.

## 🎯 Зорилго

- Express-д алдааг төвлөрсөн байдлаар зохицуулах
- Алдаа боловсруулах middleware бичих
- async route-ийн алдааг барих
- Custom error классууд

---

## 1. Асуудал — алдаа хаа сайгүй давтагдана

Route бүрт try/catch бичих нь давтагдмал, бужигнатай:

```javascript
app.get("/notes/:id", async (req, res) => {
  try {
    // ... логик ...
  } catch (error) {
    res.status(500).json({ error: "Серверийн алдаа" });
  }
});

app.post("/notes", async (req, res) => {
  try {
    // ... логик ...
  } catch (error) {
    res.status(500).json({ error: "Серверийн алдаа" });  // дахин давтав
  }
});
// ... route бүрт ижил try/catch ...
```

Express нь үүнийг шийдэх **төвлөрсөн алдаа боловсруулагч** механизмтай.

---

## 2. Алдаа боловсруулах middleware

Module 04-04-д дурдсан: Express-д **4 аргументтай** middleware нь алдаа боловсруулагч:

```javascript
// errorHandler.js
export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err); // хариу эхэлсэн бол Express-ийн default handler-т шилжүүлнэ
  }

  console.error(err.stack);  // серверийн логд бүрэн алдаа

  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600
    ? err.status
    : 500;
  const message = status === 500
    ? "Серверийн дотоод алдаа"
    : err.message;

  res.status(status).json({
    error: {
      message,
      // 500 үед дотоод err.message/stack-ийг client-д ил гаргахгүй
    },
  });
}
```

Бүртгэх (⚠️ **бүх route-ийн ДАРАА, хамгийн сүүлд**):

```javascript
import { errorHandler } from "./errorHandler.js";

// ... бүх route-ууд ...

app.use(errorHandler);  // хамгийн сүүлд!
```

---

## 3. Алдаа руу "дамжуулах" — `next(error)`

Route дотор алдаа гарвал `next(error)` дуудаж, **төвлөрсөн** боловсруулагч руу дамжуулна:

```javascript
app.get("/notes/:id", (req, res, next) => {
  const id = Number(req.params.id);
  const note = notes.find((n) => n.id === id);

  if (!note) {
    const error = new Error("Тэмдэглэл олдсонгүй");
    error.status = 404;
    return next(error);  // errorHandler руу дамжуулна
  }

  res.json(note);
});
```

`next(error)` — аргументтай `next` дуудвал Express энгийн middleware-уудыг алгасаж, шууд **алдаа боловсруулагч** руу очно.

---

## 4. Express 5 дахь async алдаа

Энэ курсын baseline болох **Express 5** нь route/middleware-ээс буцсан Promise reject болох эсвэл `async` handler `throw` хийхэд алдааг `next(error)` хийсэн мэт автоматаар төвлөрсөн handler руу дамжуулна:

```javascript
app.get("/notes/:id", async (req, res) => {
  const note = await db.findNote(req.params.id);
  if (!note) {
    const error = new Error("Олдсонгүй");
    error.status = 404;
    throw error; // Express 5 төвлөрсөн errorHandler руу дамжуулна
  }
  res.json(note);
});
```

Тиймээс Express 5-д Promise-д суурилсан route бүрийг `asyncHandler` wrapper-аар ороох шаардлагагүй. Callback API дотор хожуу гарсан алдааг бол `next`-ээр дамжуулна:

```javascript
app.get("/delayed", (req, res, next) => {
  setTimeout(() => {
    try {
      throw new Error("Timer дотор алдаа");
    } catch (error) {
      next(error);
    }
  }, 10);
});
```

> Хэрэв Express 4-ийн хуучин төсөл засаж байгаа бол `Promise.resolve(handler(...)).catch(next)` wrapper тааралдана. Энэ нь Express 4-ийн compatibility арга бөгөөд энэ курсын шинэ Express 5 төсөлд үндсэн загвар биш.

---

## 5. Custom error классууд

Module 01-09-ийн custom error-ийг API-д хэрэглэе. Алдааны төрлийг ялгаснаар цэвэрхэн болно:

```javascript
// errors.js
export class AppError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Олдсонгүй") {
    super(message, 404);
  }
}

export class ValidationError extends AppError {
  constructor(message = "Буруу өгөгдөл") {
    super(message, 400);
  }
}
```

Ашиглах — цэвэрхэн, уншигдахуйц:

```javascript
import { NotFoundError } from "./errors.js";

app.get("/notes/:id", async (req, res) => {
  const note = await db.findNote(req.params.id);
  if (!note) {
    throw new NotFoundError("Тэмдэглэл олдсонгүй");  // цэвэрхэн!
  }
  res.json(note);
});
```

`errorHandler` нь `err.status`-ийг уншиж зөв код буцаана (404).

---

## 6. 404 — байхгүй route зохицуулах

Тодорхойлоогүй замд орвол ойлгомжтой хариу өгье. **Бүх route-ийн дараа, errorHandler-ийн өмнө**:

```javascript
// Бүх route-ийн ДАРАА:
app.use((req, res) => {
  res.status(404).json({ error: "Энэ зам олдсонгүй" });
});

app.use(errorHandler);  // хамгийн сүүлд
```

---

## 7. Бүрэн бүтэц (нэгтгэсэн дараалал)

```javascript
import express from "express";
import { errorHandler } from "./errorHandler.js";
import { NotFoundError } from "./errors.js";

const app = express();
app.use(express.json());

// 1. Route-ууд
app.get("/notes", async (req, res) => {
  res.json(await db.getNotes());
});

app.get("/notes/:id", async (req, res) => {
  const note = await db.findNote(req.params.id);
  if (!note) throw new NotFoundError("Тэмдэглэл олдсонгүй");
  res.json(note);
});

// 2. 404 (тодорхойлоогүй зам)
app.use((req, res) => {
  res.status(404).json({ error: "Зам олдсонгүй" });
});

// 3. Алдаа боловсруулагч (ХАМГИЙН СҮҮЛД)
app.use(errorHandler);

app.listen(3000);
```

> Дараалал амин чухал: **route-ууд → 404 → errorHandler**. Энэ дарааллыг баримтал.

---

## 8. Сайн дадал

- **Төвлөрсөн** алдаа боловсруулагч ашигла (route бүрт давтахгүй).
- Серверийн логд **бүрэн** алдаа (`err.stack`), хэрэглэгчид **энгийн** мессеж.
- Production-д техникийн дэлгэрэнгүй (stack trace) **бүү** ил гарга — аюулгүйн эрсдэл.
- Зөв status code (404, 400, 500...).
- Custom error классаар төрлийг ялга.
- Request-ийн хүлээгдэж буй алдааг handler руу дамжуул. Process-level `uncaughtException`-ийг үл тоож үргэлжлүүлэхгүй; log, graceful shutdown, process manager-ын restart зэрэг тусдаа бодлого хэрэгтэй.

---

## 📝 Дүгнэлт

- Express-ийн **4 аргументтай** middleware = алдаа боловсруулагч. **Хамгийн сүүлд** бүртгэ.
- Route дотор `next(error)`-оор алдааг боловсруулагч руу дамжуул.
- Express 5 нь буцсан/rejected Promise болон `async` handler-ийн `throw`-г автоматаар дамжуулна; callback/timer доторх алдаанд `next(error)` хэрэгтэй.
- **Custom error** класс (`AppError`, `NotFoundError`)-аар цэвэрхэн болго.
- 404 зохицуулагчийг route-уудын дараа, errorHandler-ийн өмнө.
- Дараалал: route → 404 → errorHandler.

---

## ✅ Дасгал

1. `errorHandler` middleware бичиж, серверт бүртгэ. Санаатай алдаа үүсгээд ажиллахыг шалга.
2. Express 5 async route-д `throw new Error(...)` хийж, wrapper-гүйгээр төвлөрсөн handler-д очихыг шалга.
3. `NotFoundError`, `ValidationError` классуудыг бичиж, notes API-д ашигла.
4. 404 зохицуулагч нэмж, байхгүй замд (`/xyz`) ойлгомжтой хариу буцаахыг шалга.
5. Бод: яагаад production-д stack trace-ийг хэрэглэгчид харуулах нь аюултай вэ?

---

➡️ Дараагийн хичээл: [`08-api-structure.md`](./08-api-structure.md)

> **Хувилбарын тэмдэглэл (2026-08-01):** Express 5 baseline. [Express 5 error handling](https://expressjs.com/en/5x/guide/error-handling/).
