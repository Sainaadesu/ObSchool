# 09 — REST best practices (pagination, filtering, versioning)

> API-аа илүү тогтвортой хэрэглэж болохоор болгоё. Энд жагсаалтын query, compatibility, browser origin ба аюулгүй байдлын **суурь** дадлыг үзнэ; энэ хичээл дангаараа production readiness-ийг батлахгүй.

## 🎯 Зорилго

- Pagination (хуудаслалт), filtering (шүүлт), sorting (эрэмбэ)
- API versioning
- CORS, аюулгүй байдлын суурь
- API баримтжуулалт

---

## 1. Pagination — хуудаслалт

Хэрэв `/products` нь 1 сая бичлэг буцаавал — сүлжээ, санах ой, browser бүгд унана. **Pagination** нь өгөгдлийг хэсэгчлэн (хуудсаар) буцаана.

```javascript
import * as z from "zod";

const paginationSchema = z.strictObject({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// GET /products?page=2&limit=20
app.get("/products", async (req, res) => {
  const parsed = paginationSchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: "page/limit буруу байна" });
  }

  const { page, limit } = parsed.data;
  const skip = (page - 1) * limit;             // алгасах тоо

  const items = products.slice(skip, skip + limit);

  res.json({
    data: items,
    pagination: {
      page,
      limit,
      total: products.length,
      totalPages: Math.ceil(products.length / limit),
    },
  });
});
```

**Гол санаа:**
- `page` нь 1-ээс эхэлсэн бүхэл тоо; `limit` 1–100 хооронд байна.
- `skip = (page - 1) * limit` — хэдийг алгасахыг тооцно.
- Хариунд `total`, `totalPages` мэта мэдээлэл нэмбэл frontend хуудаслалтын UI хийхэд хялбар.

> 💡 DB-тэй ажиллахад (Module 05/06) `skip`, `limit`-ийг шууд query-д дамжуулна (`.skip().limit()` эсвэл `LIMIT/OFFSET`). Илүү үр ашигтай.

---

## 2. Filtering — шүүлт

Query parameter-ээр өгөгдлийг шүүх:

```javascript
// GET /products?category=electronics&minPrice=10000
import * as z from "zod";

const filterSchema = z.strictObject({
  category: z.string().trim().min(1).max(50).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

app.get("/products", async (req, res) => {
  const parsed = filterSchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: "Шүүлтийн query буруу байна" });
  }

  const { category, minPrice, search } = parsed.data;
  let result = [...products];

  // Ангиллаар шүүх
  if (category) {
    result = result.filter((p) => p.category === category);
  }

  // Үнийн доод хязгаар
  if (minPrice !== undefined) {
    result = result.filter((p) => p.price >= minPrice);
  }

  // Нэрээр хайх
  if (search) {
    const q = search.toLowerCase();
    result = result.filter((p) => p.name.toLowerCase().includes(q));
  }

  res.json(result);
});
```

> Module 01-ийн `filter`, `includes` энд хэрэгжлээ. DB-д шилжихэд эдгээрийг query нөхцөл болгоно.

---

## 3. Sorting — эрэмбэлэх

```javascript
// GET /products?sort=price&order=desc
const allowedSortFields = new Set(["name", "price", "createdAt"]);

app.get("/products", async (req, res) => {
  const field = req.query.sort ?? "createdAt";
  const direction = req.query.order ?? "desc";

  if (!allowedSortFields.has(field) || !["asc", "desc"].includes(direction)) {
    return res.status(400).json({ error: "sort/order зөвшөөрөгдөөгүй" });
  }

  const order = direction === "desc" ? -1 : 1;
  const result = products.toSorted((a, b) => {
    if (a[field] < b[field]) return -1 * order;
    if (a[field] > b[field]) return 1 * order;
    return 0;
  });

  res.json(result);
});
```

> Sort field-ийг client-ээс шууд DB query-д дамжуулахгүй. Allowlist нь санамсаргүй/эмзэг талбараар эрэмбэлэх, query-ийн shape-г хяналтгүй болгохоос хамгаална.

> Бодит API-д pagination + filtering + sorting **хамт** ажиллана: эхлээд шүүх → эрэмбэлэх → хуудаслах.

---

## 4. API Versioning — хувилбар

API өөрчлөгдөхөд хуучин client-уудыг эвдэхгүйн тулд **хувилбар** ашиглана:

```javascript
// URL-д хувилбар (хамгийн түгээмэл):
app.use("/api/v1/products", productsV1Routes);
app.use("/api/v2/products", productsV2Routes);
```

```
GET /api/v1/products    → хуучин хувилбар (хэвээр ажиллана)
GET /api/v2/products    → шинэ хувилбар
```

> Ингэснээр шинэ боломж нэмэхдээ хуучин client-уудыг эвдэхгүй. Том, олон хэрэглэгчтэй API-д чухал.

---

## 5. CORS — өөр домэйноос хандах

Browser-ийн same-origin policy нь өөр origin дэх API-ийн response-ийг JavaScript уншихыг анхдагчаар хязгаарладаг. **CORS** (Cross-Origin Resource Sharing) header-ээр сервер ямар origin-д browser access өгөхөө зарлана. CORS нь authentication/authorization биш, мөн Postman/server-to-server хүсэлтийг хамгаалахгүй.

```bash
npm install cors
```

```javascript
import cors from "cors";

const allowedOrigins = new Set(
  (process.env.ALLOWED_ORIGINS ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
);

app.use(cors({
  origin(origin, callback) {
    // origin байхгүй нь curl/server-to-server байж болно; auth тусдаа шалгана.
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error("CORS origin зөвшөөрөгдөөгүй"));
  },
  credentials: true, // cookie ашиглахгүй бол false/орхиж болно
}));
```

> ⚠️ `app.use(cors())` гэж бүх origin-д нээх нь зөвхөн public, credential-гүй API эсвэл богино local demo-д тохирч болно. Cookie ашиглавал exact origin allowlist, `credentials`, cookie-ийн `SameSite`/`Secure`, CSRF хамгаалалтыг хамтад нь төлөвлө.

---

## 6. Аюулгүй байдлын суурь зөвлөмж

Production API-д:

```bash
npm install helmet
```

```javascript
import helmet from "helmet";
app.use(helmet());  // аюулгүйн HTTP header-уудыг автоматаар нэмнэ
```

Бусад зөвлөмж:
- **Rate limiting** — нэг IP-ээс хэт олон хүсэлтийг хязгаарлах (`express-rate-limit`).
- **Орчны хувьсагч** — local хөгжүүлэлтэд `.env` (`.gitignore`-д); deploy үед platform secret manager/environment config.
- **HTTPS** — production-д заавал.
- **Input validation** — Module 04-06 (Zod).

> Эдгээрийг Module 07 (аюулгүй байдал)-д гүн үзнэ. Одоо байгааг нь мэдэж байхад хангалттай.

---

## 7. API баримтжуулалт (documentation)

Бусад (эсвэл ирээдүйн өөрөө) чиний API-г ашиглахын тулд **баримт** хэрэгтэй. Сонголтууд:

- **README.md** — энгийн төслүүдэд endpoint-уудаа жагсаах.
- **Swagger / OpenAPI** — интерактив, стандарт API баримт.
- **Postman Collection** — endpoint-уудаа хуваалцах.

Энгийн README жишээ:

```markdown
## Notes API

### GET /api/v1/notes
Бүх тэмдэглэл авах. Query: ?page, ?limit, ?search

### POST /api/v1/notes
Шинэ тэмдэглэл. Body: { title, content }

### GET /api/v1/notes/:id
Нэг тэмдэглэл. 404 хэрэв олдохгүй бол.
```

> Сайн баримт нь API-г ашиглахад хялбар, мэргэжлийн харагдуулна.

---

## 8. Release review-ийн эхлэх жагсаалт

Дараах нь production review-ийн **эхлэл**, бүрэн баталгаа биш:

- ✅ RESTful дизайн (зөв URL, метод, status)
- ✅ Validation (Zod)
- ✅ Төвлөрсөн алдаа боловсруулалт
- ✅ Pagination, filtering, sorting
- ✅ Versioning (`/api/v1`)
- ✅ CORS тохируулсан
- ✅ Аюулгүйн header (helmet)
- ✅ Орчны хувьсагч (.env)
- ✅ Баримтжуулалт
- ✅ Цэгцтэй бүтэц (route/controller/service)
- ⬜ Authentication ба resource бүрийн authorization
- ⬜ Request/body хэмжээ, timeout, rate-limit болон abuse хамгаалалт
- ⬜ Unit/integration/E2E тест ба dependency/security scan
- ⬜ Structured log, metric, tracing, alert, health/readiness check
- ⬜ Graceful shutdown, DB connection lifecycle, backup/restore туршилт
- ⬜ Secret rotation, least privilege, deploy/rollback runbook

---

## 📝 Дүгнэлт

- **Pagination:** `?page&limit`, `skip = (page-1)*limit`. Том өгөгдлийг хэсэгчлэн.
- **Filtering:** query-ээр шүүх (`filter`, `includes`).
- **Sorting:** `?sort&order`-ийг allowlist-аар шалгаж эрэмбэлэх.
- **Versioning:** `/api/v1/...` — хуучин client эвдэхгүй.
- **CORS:** өөр домэйнаас хандахыг зөвшөөрөх (`cors` сан). React холбоход чухал.
- **helmet, rate limit, .env, HTTPS** — аюулгүйн суурь.
- API-аа **баримтжуул** (README/Swagger).

---

## ✅ Дасгал

1. Products API-д 1–100 хязгаартай pagination нэм (`?page&limit`), буруу утгад 400 буцаа.
2. Filtering нэм: category, minPrice, search-ээр шүүх.
3. Sorting нэм: `?sort=price&order=desc`.
4. Гурвыг (filter → sort → paginate) **хамт** ажиллахаар нэгтгэ.
5. `cors`, `helmet` суулгаж нэм. API-аа `/api/v1`-ээр хувилбарлана.
6. API-гийнхаа endpoint-уудыг README.md-д баримтжуул.

---

## 🎉 Модуль 04-ийн суурь дууслаа

Дасгал бүрийг өөрөө ажиллуулж, буруу оролт ба алдааны замыг шалгасан бол чи одоо:
- ✅ HTTP протоколыг гүн ойлгосон
- ✅ REST зарчмаар API дизайн хийдэг
- ✅ Express-ээр бүрэн CRUD API бүтээдэг
- ✅ Middleware-ийн урсгалыг эзэмшсэн
- ✅ Validation (Zod), алдаа боловсруулалт хийдэг
- ✅ Цэгцтэй төслийн бүтэц зохиодог
- ✅ Pagination, filtering, versioning, CORS мэддэг

Эдгээр чадвар дадлага, тестээр улам батжина. Дараа нь өгөгдлийг **байнга хадгалах** өгөгдлийн сан руу орно.

---

➡️ Дараагийн модуль: [`../05-databases-mongodb/README.md`](../05-databases-mongodb/README.md)

> **Хувилбарын тэмдэглэл (2026-08-01):** Express 5, Zod 4, Node.js 24 LTS. [Express security practices](https://expressjs.com/en/advanced/best-practice-security.html), [Express CORS middleware](https://expressjs.com/en/resources/middleware/cors.html), [Zod docs](https://zod.dev/). Security хэсэг нь deployment бүрийн threat model, infrastructure review-ийг орлохгүй.
