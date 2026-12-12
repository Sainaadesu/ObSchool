# 04 — Middleware — request-ийн урсгал

> Middleware бол Express-ийн зүрх. Үүнийг ойлгосноор Express хэрхэн ажилладаг бүхэлдээ тодорхой болно. Нэвтрэлт, логлох, validation бүгд middleware дээр тогтоно.

## 🎯 Зорилго

- Middleware гэж юу вэ, хэрхэн ажилладгийг ойлгох
- `next()`-ийн үүрэг
- Өөрийн middleware бичих
- Middleware-ийн дараалал

---

## 1. Middleware гэж юу вэ?

**Middleware** бол request серверт ирээд хариу буцаагдах хүртэлх **замд дунд нь ажилладаг функц**. "Middle" = дунд, "ware" = программ хангамж.

Хүсэлт орж ирээд, нэг буюу хэд хэдэн middleware-ээр **дамжиж**, эцэст нь route handler-т хүрнэ:

```
Request → [Middleware 1] → [Middleware 2] → [Route Handler] → Response
             (логлох)        (нэвтрэл шалгах)   (бизнес логик)
```

Middleware бүр request-ийг:
- **Уншиж/өөрчилж** болно (`req`, `res`-д нэмэх).
- **Зогсоож** болно (хариу буцаах — жнь: эрхгүй бол 401).
- **Цааш дамжуулж** болно (`next()` дуудаж).

---

## 2. Middleware-ийн бүтэц

Middleware бол **3 аргументтай** функц: `req`, `res`, `next`:

```javascript
function myMiddleware(req, res, next) {
  console.log("Middleware ажиллаа");
  next();  // дараагийнх руу дамжуул
}
```

- **`req`** — хүсэлт (route handler-тэй ижил).
- **`res`** — хариу.
- **`next`** — **дараагийн** middleware/handler руу шилжих функц. ⚠️ Үүнийг дуудахгүй бол хүсэлт **гацна**!

---

## 3. Анхны жишээ — логлох middleware

Хүсэлт болгоныг бүртгэдэг middleware бичье:

```javascript
import express from "express";
const app = express();

// Логлох middleware
function logger(req, res, next) {
  console.log(`${req.method} ${req.url} — ${new Date().toISOString()}`);
  next();  // үргэлжлүүл
}

app.use(logger);  // БҮХ хүсэлтэд ажиллана

app.get("/", (req, res) => {
  res.json({ message: "Сайн уу" });
});

app.listen(3000);
```

Одоо хүсэлт болгонд terminal-д `GET / — 2026-...` гэж бүртгэгдэнэ. `next()` дуудсан тул хүсэлт цааш route handler-т хүрсэн.

> ⚠️ Хэрэв `next()`-ийг мартвал хүсэлт энд **гацаж**, browser хариу хүлээсээр царцана. `next()` бол амин чухал.

---

## 4. `app.use()` — middleware бүртгэх

```javascript
// Бүх хүсэлтэд (бүх зам, бүх метод):
app.use(logger);

// Зөвхөн тодорхой замд:
app.use("/admin", checkAdmin);

// Express-ийн built-in middleware:
app.use(express.json());  // JSON body уншигч (өмнө үзсэн!)
```

> 🔑 Санаарай: `express.json()` бол **middleware**. Тийм болохоор `app.use(express.json())` гэж бүртгэдэг. Энэ нь body-г уншиж `req.body` болгодог middleware.

---

## 5. Middleware-ийн дараалал — МАШ чухал

Middleware нь **бичсэн дарааллаараа** дээрээс доош ажиллана. Дараалал чухал:

```javascript
app.use(logger);          // 1. эхлээд логлоно
app.use(express.json());  // 2. дараа нь body уншина
app.use(checkAuth);       // 3. дараа нь нэвтрэл шалгана

app.get("/users", handler);  // 4. эцэст нь handler
```

> Жишээ: `express.json()`-ийг route-уудаас **өмнө** бүртгэх ёстой — эс бөгөөс route handler дотор `req.body` хоосон байна. Дараалал алдвал алдаа гарна.

---

## 6. Хүсэлтийг зогсоох middleware (нэвтрэл шалгах)

Middleware нь `next()` дуудахгүйгээр **хариу буцааж**, хүсэлтийг зогсоож болно. Энэ нь нэвтрэл шалгахад түгээмэл:

```javascript
function checkAuth(req, res, next) {
  const token = req.headers.authorization;

  if (!token) {
    // Токен байхгүй → зогсоо, 401 буцаа (next ДУУДАХГҮЙ)
    return res.status(401).json({ error: "Нэвтрэх шаардлагатай" });
  }

  // Токен байвал үргэлжлүүл
  next();
}

// Зөвхөн энэ route-д хэрэглэх:
app.get("/profile", checkAuth, (req, res) => {
  res.json({ message: "Хувийн мэдээлэл" });
});
```

> Анхаар: токен байхгүй бол `res.status(401).json(...)` буцааж, `return`-ээр зогсооно. `next()`-ийг дуудаагүй тул handler-т **хүрэхгүй**. Энэ бол хамгаалалтын механизмын үндэс (Module 07-д гүн үзнэ).

---

## 7. Route-тусгай vs глобал middleware

```javascript
// Глобал — бүх route-д:
app.use(logger);

// Route-тусгай — зөвхөн нэг route-д (зам ба handler хооронд):
app.get("/admin", checkAuth, checkAdmin, handler);
//                  ↑ хэд ч middleware дараалуулж болно
```

Хэд хэдэн middleware-ийг таслалаар дараалуулж болно — тус бүр `next()`-ээр дараагийнх руу дамжина.

---

## 8. `req`-д өгөгдөл нэмэх (middleware-ийн хүч)

Middleware нь `req` объектод өгөгдөл нэмж, дараагийн handler-т дамжуулж болно:

```javascript
function attachUser(req, res, next) {
  // (Жишээ: токеноос хэрэглэгчийг олж req-д хавсаргах)
  req.user = { id: 1, name: "Bat" };
  next();
}

app.get("/profile", attachUser, (req, res) => {
  res.json({ user: req.user });  // middleware-ийн нэмсэн өгөгдөл
});
```

> Энэ загвар нь маш хүчтэй — нэвтэрсэн хэрэглэгчийг middleware-д тогтоож, бүх route-д `req.user`-ээр ашиглана (Module 07).

---

## 9. Алдаа боловсруулах middleware (товч танилцуулга)

Express-д **4 аргументтай** тусгай middleware байдаг — энэ нь алдаа боловсруулна (Module 04-07-д дэлгэрэнгүй):

```javascript
function errorHandler(err, req, res, next) {  // 4 аргумент (err нэмэгдсэн)
  console.error(err);
  res.status(500).json({ error: "Серверийн алдаа" });
}

app.use(errorHandler);  // ХАМГИЙН СҮҮЛД бүртгэнэ
```

> 4 аргумент (`err` эхэнд) байвал Express үүнийг "алдаа боловсруулагч" гэж танина. Бусад middleware-ийн **дараа**, хамгийн сүүлд бүртгэнэ.

---

## 📝 Дүгнэлт

- **Middleware** = request-ийн замд дунд нь ажиллах функц (`req`, `res`, `next`).
- **`next()`** — дараагийнх руу дамжуулна. Мартвал хүсэлт **гацна**.
- **`app.use(fn)`** — middleware бүртгэх (глобал эсвэл замаар).
- `express.json()` нь middleware — body уншина.
- **Дараалал чухал** — дээрээс доош ажиллана.
- Middleware нь `next()` дуудалгүй **хариу буцааж зогсоож** болно (нэвтрэл шалгах).
- Middleware нь `req`-д өгөгдөл нэмж дамжуулна (`req.user`).
- Алдаа боловсруулагч нь **4 аргументтай**, хамгийн сүүлд.

---

## ✅ Дасгал

1. `logger` middleware бичиж, бүх хүсэлтийн метод, URL, цагийг бүртгэ.
2. `next()`-ийг санаатай устгаад, browser яаж "гацахыг" ажиглаа. Дараа нь буцааж нэм.
3. `checkApiKey` middleware бич — `req.query.apiKey` нь `"secret123"` биш бол 401 буцаа, мөн бол `next()`.
4. `req`-д `req.requestTime = Date.now()` нэмдэг middleware бичээд, route-д ашигла.
5. Хоёр middleware-ийг нэг route-д дараалуулж, ажиллах дарааллыг console.log-оор баталгаажуул.

---

➡️ Дараагийн хичээл: [`05-crud-api.md`](./05-crud-api.md)
