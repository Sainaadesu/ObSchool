# 06 — Орж ирэх өгөгдлийг шалгах (Validation)

> "Хэрэглэгчийн өгөгдөлд хэзээ ч битгий итгэ." Validation бол backend-ийн чухал хамгаалалт. Буруу, хортой, дутуу өгөгдлийг эртхэн барьж зогсооно.

## 🎯 Зорилго

- Validation яагаад чухлыг ойлгох
- Гараар validation хийх
- Zod санг ашиглан мэргэжлийн validation
- Validation-ийг middleware болгох

---

## 1. Validation яагаад чухал вэ?

Frontend-ээс ирэх өгөгдөл **үргэлж зөв байна гэж итгэж болохгүй**:
- Хэрэглэгч талбар хоосон үлдээж болно.
- Буруу төрөл илгээж болно (нас оронд "abc").
- Хортой санаатай хүн зориуд эвдэрхий өгөгдөл илгээж болно.
- Frontend-ийн шалгалтыг тойрч (Postman-аар) шууд илгээж болно.

> 🔑 **Алтан дүрэм:** Frontend validation бол зөвхөн хэрэглэгчийн тав тухын төлөө. **Жинхэнэ хамгаалалт backend дээр** байх ёстой. Backend validation-гүй бол аюулгүй биш.

---

## 2. Гараар validation (энгийн)

Module 04-05-д бид энгийн шалгалт хийсэн:

```javascript
app.post("/notes", (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: "title, content шаардлагатай" });
  }
  // ...
});
```

Илүү нарийн шалгалт:

```javascript
app.post("/users", (req, res) => {
  const { name, email, age } = req.body ?? {};
  const errors = [];

  // Байгаа эсэх
  if (typeof name !== "string" || name.trim().length < 2) {
    errors.push("name дор хаяж 2 тэмдэгттэй текст байх ёстой");
  }

  // Имэйл хэлбэр (энгийн)
  if (!email || !email.includes("@")) errors.push("Зөв имэйл оруулна уу");

  // Тоо ба муж
  if (!Number.isFinite(age) || !Number.isInteger(age) || age < 0 || age > 150) {
    errors.push("age 0-150 хооронд тоо байх ёстой");
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  // ... зөв бол үргэлжлүүл ...
  res.status(201).json({ name, email, age });
});
```

**Асуудал:** Гараар бичих нь олон код, давтагдмал, алдаа гаргахад амар. Тийм болохоор **validation сан** ашигладаг.

---

## 3. Zod — орчин үеийн validation сан

**Zod** бол өгөгдлийн "схем" (бүтэц) тодорхойлж, түүгээр шалгадаг түгээмэл сан. Цэвэрхэн, хүчтэй, TypeScript-тэй гайхалтай нийцдэг (Module 09).

```bash
npm install zod
```

### Схем тодорхойлох

```javascript
import * as z from "zod";

const userSchema = z.strictObject({
  name: z.string().trim().min(2, { error: "name дор хаяж 2 тэмдэгт" }),
  email: z.email({ error: "Зөв имэйл оруулна уу" }),
  age: z.number().int().min(0).max(150),
});
```

Энэ схем нь "хүчинтэй хэрэглэгч ийм байх ёстой" гэдгийг тодорхойлно.

### Схемээр шалгах

```javascript
app.post("/users", (req, res) => {
  const result = userSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      errors: result.error.issues.map((i) => i.message),
    });
  }

  const validData = result.data;  // баталгаажсан, цэвэр өгөгдөл
  res.status(201).json(validData);
});
```

- `safeParse(req.body)` — өгөгдлийг схемтэй тулгана.
- `result.success` — зөв эсэх (boolean).
- `result.data` — зөв бол цэвэр өгөгдөл.
- `result.error.issues` — буруу бол алдааны жагсаалт.

> 💡 `safeParse` нь алдаа **шиддэггүй**, харин үр дүнг объектоор буцаана. `parse` нь алдаа шидэг (try/catch хэрэгтэй). API-д `safeParse` тохиромжтой.

---

## 4. Zod-ийн чухал validation төрлүүд

```javascript
import * as z from "zod";

const schema = z.object({
  // String
  name: z.string().min(2).max(50),
  email: z.email(),
  website: z.url().optional(),  // заавал биш

  // Number
  age: z.number().int().positive(),
  price: z.number().min(0),

  // Boolean
  isActive: z.boolean(),

  // Enum (тогтсон утгууд)
  role: z.enum(["admin", "user", "guest"]),

  // Default утга
  status: z.string().default("pending"),

  // Массив
  tags: z.array(z.string()),

  // Үүрлэсэн объект
  address: z.object({
    city: z.string(),
    zip: z.string(),
  }),
});
```

> Zod маш олон боломжтой. Хэрэгцээ гарвал [zod.dev](https://zod.dev) баримтаас хар.

---

## 5. Validation-ийг middleware болгох

Validation-ийг route бүрт давтахын оронд **дахин ашиглах middleware** болгоё:

```javascript
// validate.js — body validation middleware үүсгэгч
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        errors: result.error.issues.map((i) => ({
          field: i.path.join("."),
          message: i.message,
        })),
      });
    }
    // Express request-ийг өөрчлөхгүй; дараагийн handler-д validated утгыг өгнө.
    res.locals.validatedBody = result.data;
    next();
  };
}
```

Ашиглах:

```javascript
import { validateBody } from "./validate.js";
import * as z from "zod";

const noteSchema = z.strictObject({
  title: z.string().trim().min(1).max(120),
  content: z.string().trim().min(1).max(5000),
});

// Route-д middleware болгож залгах:
app.post("/notes", validateBody(noteSchema), (req, res) => {
  const { title, content } = res.locals.validatedBody;
  // ... үүсгэх логик ...
});
```

> 🔑 Validation нь handler-аас тусдаа, дахин ашиглагдана. `z.strictObject` нь зөвшөөрөөгүй нэмэлт талбарыг алдаа болгоно; API contract тодорхой байна.

Query ба params нь URL-ээс **string** ирдэг тул тусдаа schema ашиглаж coercion-оо ил тод хийнэ:

```javascript
const listQuerySchema = z.strictObject({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(["name", "price", "createdAt"]).default("createdAt"),
});

const idParamsSchema = z.strictObject({
  id: z.coerce.number().int().positive(),
});
```

Эдгээрийг `safeParse(req.query)` болон `safeParse(req.params)`-аар шалгаад зөвхөн `result.data`-г query/service рүү дамжуул. `req.query`-г шууд өөрчлөхөөс зайлсхий.

---

## 6. Validation хийх сайн дадал

- **Бүх** оролтыг шалга (body, query, params).
- Тодорхой, ойлгомжтой алдааны мессеж өг ("Зөв имэйл оруулна уу", "Алдаа" биш).
- **400** (эсвэл 422) status буцаа.
- Бүх алдааг **нэг дор** буцаа (нэг нэгээр биш) — хэрэглэгчид тав тухтай.
- `result.data` дахь баталгаажсан/normalize хийсэн утгыг л цааш ашигла.

> Validation/trim нь HTML sanitization эсвэл output escaping-тэй адил биш. Итгэлгүй текстийг HTML-д харуулахдаа Module 01-10-ын адил `textContent` хэрэглэнэ.

---

## 📝 Дүгнэлт

- **Validation = хэрэглэгчийн өгөгдөлд итгэхгүй байх.** Жинхэнэ хамгаалалт **backend-д**.
- Гараар хийж болно ч давтагдмал, алдаатай.
- **Zod** — схем тодорхойлж шалгадаг орчин үеийн сан.
- `schema.safeParse(req.body)` → `success`, `data`, `error.issues`.
- Validation-ийг **middleware** болгож дахин ашигла (`validateBody(schema)`).
- Тодорхой мессеж, **400** status, бүх алдааг нэг дор.

---

## ✅ Дасгал

1. `zod` суулгаж, `userSchema` (name, email, age) тодорхойлоод `safeParse`-ээр турш.
2. Module 04-05-ийн notes API-д Zod validation нэм (гараар хийснийг сольж).
3. Дээрх `validateBody(schema)` middleware-ийг бичиж, POST болон PUT route-д ашигла.
4. `productSchema` бич: name (string, 2+), price (positive number), category (enum), inStock (boolean, default true).
5. Буруу өгөгдөл (хоосон name, сөрөг price) илгээж, алдааны мессежүүд зөв буцаж байгааг шалга.

---

➡️ Дараагийн хичээл: [`07-error-handling-api.md`](./07-error-handling-api.md)

> **Хувилбарын тэмдэглэл (2026-08-01):** Жишээнүүд Zod 4 API (`z.email()`, `z.url()`, `z.strictObject`) ашиглана. [Zod 4 documentation](https://zod.dev/).
