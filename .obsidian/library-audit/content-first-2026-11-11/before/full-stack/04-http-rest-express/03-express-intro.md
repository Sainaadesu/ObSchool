# 03 — Express танилцуулга ба эхний сервер

> Онол хангалттай — одоо бодит сервер бичье! Express бол Node-д API/сервер бүтээх түгээмэл framework. MERN-ийн "E".

## 🎯 Зорилго

- Express гэж юу вэ, яагаад ашигладгийг ойлгох
- Эхний Express сервер бүтээж ажиллуулах
- Route тодорхойлох (GET, POST...)
- `req`, `res` объектуудыг ойлгох

---

## 1. Express гэж юу вэ?

**Express.js** бол Node дээр вэб сервер, API хурдан бүтээх **framework** (тусгай зориулалтын сан).

Node-ийн суурь `http` модулиар ч сервер бичиж болно, гэхдээ маш олон код шаардана. Express нь түүнийг **энгийн, цэвэрхэн** болгоно:

```javascript
// Цэвэр Node http модулиар (ярвигтай):
import http from "node:http";
const server = http.createServer((req, res) => {
  if (req.url === "/" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Сайн уу" }));
  }
  // ... олон if/else, гараар бүх зүйл ...
});

// Express-ээр (цэвэрхэн):
import express from "express";
const app = express();
app.get("/", (req, res) => {
  res.json({ message: "Сайн уу" });
});
```

Express нь routing, middleware, хариу илгээх зэргийг хялбар болгоно. Олон Node API Express эсвэл түүнтэй төстэй framework ашигладаг.

---

## 2. Төсөл бэлдэх

```bash
mkdir my-api
cd my-api
npm init -y
npm pkg set type=module
npm pkg set scripts.dev="node --watch server.js"
npm install express
```

Энэ курс **Express 5 + Node.js 24 LTS** ашиглана. Дээрх `npm pkg set` командууд одоо байгаа `package.json`-ийн бусад талбарыг устгалгүй ESM болон dev script нэмнэ. Доорх нь зөвхөн гол талбарын зураг; үүгээр бүтэн файлаа дарж бичихгүй (`dependencies`, `version` зэрэг бусад талбараа хадгал):

```json
{
  "name": "my-api",
  "type": "module",
  "scripts": {
    "dev": "node --watch server.js"
  }
}
```

> 💡 `node --watch` нь файл өөрчлөгдөхөд серверийг автоматаар дахин эхлүүлнэ. Тусдаа `nodemon` суулгах шаардлагагүй.

> **Хувилбарын тэмдэглэл (2026-08-01):** Энэ модуль Express 5 дээр шалгагдсан. [Express 5 migration guide](https://expressjs.com/en/guide/migrating-5.html), [Express API](https://expressjs.com/en/5x/api.html).

---

## 3. Эхний сервер

`server.js`:

```javascript
import express from "express";

const app = express();           // Express апп үүсгэх
const PORT = 3000;

// JSON биеийг уншихын тулд (чухал — доор тайлбарлана)
app.use(express.json());

// Эхний route
app.get("/", (req, res) => {
  res.json({ message: "Миний эхний API!" });
});

// Серверийг асаах
app.listen(PORT, () => {
  console.log(`Сервер ажиллаж байна: http://localhost:${PORT}`);
});
```

Ажиллуулах:

```bash
npm run dev
```

Browser-т `http://localhost:3000` нээ — `{ "message": "Миний эхний API!" }` гарч ирнэ. 🎉 **Чи API бичлээ!**

---

## 4. Кодыг задлая

```javascript
const app = express();
```
Express апп үүсгэнэ. Энэ `app` нь бүх route, тохиргоог удирдана.

```javascript
app.use(express.json());
```
Энэ бол **middleware** (дараагийн хичээл). POST/PUT-ээр ирэх **JSON биеийг** уншиж, `req.body` болгоно. **Үүнгүй бол `req.body` нь `undefined`** байна — олон эхлэгч энд гацдаг. Заавал нэм.

```javascript
app.get("/", (req, res) => { ... });
```
**Route** тодорхойлно: "GET метод, `/` зам ирвэл энэ функцийг ажиллуул". Функц нь `req` (хүсэлт) ба `res` (хариу) авна.

```javascript
app.listen(PORT, () => { ... });
```
Серверийг заасан **port** дээр асааж, хүсэлт хүлээж эхэлнэ.

---

## 5. `req` ба `res` объектууд

Route handler бүр хоёр гол объект авна:

### `req` (request) — ирж буй хүсэлт

```javascript
app.get("/users/:id", (req, res) => {
  console.log(req.params);   // path parameter: { id: "5" }
  console.log(req.query);    // query string: { sort: "name" }
  console.log(req.body);     // POST/PUT-ийн өгөгдөл (express.json хэрэгтэй)
  console.log(req.headers);  // headers
  console.log(req.method);   // "GET"
  console.log(req.url);      // "/users/5?sort=name"
});
```

### `res` (response) — буцаах хариу

```javascript
res.json({ data: "..." });        // JSON буцаах (API-д хамгийн түгээмэл)
res.status(201).json({ ... });    // status code + JSON
res.status(404).json({ error: "Олдсонгүй" });
res.send("Энгийн текст");         // текст/HTML
res.status(204).end();            // агуулгагүй (DELETE-д)
```

> 🔑 `res.status(код).json(өгөгдөл)` — энэ хэв маягийг хаа сайгүй ашиглана. Status болон JSON-ийг хамт буцаана.

---

## 6. Олон route, олон метод

```javascript
import express from "express";
const app = express();
app.use(express.json());

// GET — унших
app.get("/products", (req, res) => {
  res.json([{ id: 1, name: "Лаптоп" }]);
});

// GET — нэг нөөц (path param)
app.get("/products/:id", (req, res) => {
  const id = req.params.id;
  res.json({ id, name: "Лаптоп" });
});

// POST — үүсгэх
app.post("/products", (req, res) => {
  const newProduct = req.body;       // зөвхөн request/response-г харуулах demo
  console.log("Шинэ бүтээгдэхүүн:", newProduct);
  res.status(201).json({ message: "Үүслээ", product: newProduct });
});

// DELETE — устгах
app.delete("/products/:id", (req, res) => {
  res.status(204).end();
});

app.listen(3000, () => console.log("http://localhost:3000"));
```

---

## 7. Path parameter ба query унших

```javascript
// GET /products/42?currency=usd
app.get("/products/:id", (req, res) => {
  const id = req.params.id;            // "42" (path param)
  const currency = req.query.currency; // "usd" (query)
  res.json({ id, currency });
});
```

> ⚠️ Энэ эхний demo body-г шууд буцааж байна. Бодит create route-д raw `req.body`-г шууд хадгалахгүй; зөвшөөрсөн талбаруудаа validation хийж авна (06-р хичээл).

- **`req.params`** — `:id` гэх мэт path parameter (Module 04-01-ийн path param).
- **`req.query`** — `?key=value` query string.

> ⚠️ `req.params.id` нь үргэлж **текст** ("42"). Тоо хэрэгтэй бол `Number(req.params.id)`.

---

## 8. POST-ийг туршихад — Postman

GET-ийг browser-ээр шалгаж болно, гэхдээ POST/PUT-д body илгээх хэрэгтэй тул **Postman** (эсвэл curl) ашиглана:

**Postman-аар POST:**
1. Метод → POST, URL → `http://localhost:3000/products`.
2. Body → raw → JSON сонго.
3. JSON бич: `{ "name": "Хулгана", "price": 25000 }`.
4. Send → хариуг хар.

**curl-ээр:**
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Хулгана","price":25000}'
```

---

## 📝 Дүгнэлт

- **Express** = Node дээр API/сервер хялбар бүтээх framework.
- `npm install express`, `const app = express()`.
- **`app.use(express.json())`** — JSON биеийг `req.body` болгоно (заавал!).
- **`app.get/post/put/delete(зам, handler)`** — route тодорхойлно.
- **`req`**: `params`, `query`, `body`, `headers`. **`res`**: `res.status(код).json(...)`.
- `app.listen(PORT, ...)` — серверийг асаана.
- POST/PUT-ийг **Postman/curl**-ээр турш.

---

## ✅ Дасгал

1. Express сервер үүсгэж, `GET /` дээр өөрийн нэрийг JSON-оор буцаа.
2. `GET /greet/:name` route нэм — `req.params.name`-ийг ашиглаж "Сайн уу, [name]" буцаа.
3. `GET /sum?a=5&b=3` route нэм. Хоёр утгыг `Number` болгоод `Number.isFinite`-ээр шалга; буруу бол 400, зөв бол нийлбэр буцаа.
4. Зөвхөн дадлагад `POST /echo` route нэмж body-г буцаа. Үүнийг өгөгдөл хадгалдаг production route гэж бүү ашигла.
5. Буруу замд (`GET /xyz`) орвол юу болохыг ажигла (дараагийн хичээлүүдэд 404-ийг зохицуулна).

---

➡️ Дараагийн хичээл: [`04-middleware.md`](./04-middleware.md)
