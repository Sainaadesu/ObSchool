# 05 — Хамгаалагдсан замууд ба эрхийн хяналт

> Нэвтрэлт хийлээ — одоо тэр токеныг ашиглан зарим route-ыг **зөвхөн нэвтэрсэн** хэрэглэгчид нээж, зарим үйлдлийг **зөвхөн админд** зөвшөөрнө. Энэ бол authorization-ийн практик.

## 🎯 Зорилго

- Auth middleware бичиж токен шалгах
- Route-уудыг хамгаалах
- Эрхэд суурилсан хяналт (role-based)

---

## 1. Зорилго — урсгал

Module 07-01-ийг сана: middleware нь токеныг шалгаж, хэрэглэгчийг таних. Урсгал:

```
Хүсэлт (HttpOnly `access_token` cookie)
   ↓
[Auth middleware]
   ├─ токен байгаа эсэх → үгүй бол 401
   ├─ токен зөв эсэх (verify) → буруу бол 401
   ├─ issuer/audience/algorithm/expiry шалгах
   └─ `sub`-аар одоогийн user/role-г DB-ээс уншаад req.user-д хавсаргах
   ↓
[Route handler] — req.user ашиглана
```

Module 04-04-ийн middleware мэдлэг энд бүрэн хэрэгжинэ.

---

## 2. Auth middleware — токен шалгах

`src/middleware/auth.middleware.js`:

```javascript
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/user.model.js";

export async function protect(req, res, next) {
  // cookie-parser middleware өмнө нь залгагдсан байх ёстой
  const token = req.cookies.access_token;
  if (!token) {
    return res.status(401).json({ error: "Нэвтрэх шаардлагатай" });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: process.env.JWT_ISSUER,
      audience: process.env.JWT_AUDIENCE,
    });
  } catch {
    return res.status(401).json({ error: "Нэвтрэх шаардлагатай" });
  }

  if (typeof decoded === "string" || typeof decoded.sub !== "string") {
    return res.status(401).json({ error: "Нэвтрэх шаардлагатай" });
  }
  if (!mongoose.isObjectIdOrHexString(decoded.sub)) {
    return res.status(401).json({ error: "Нэвтрэх шаардлагатай" });
  }

  try {
    // Role/active-г token-оос авахгүй; request бүрд DB-ийн одоогийн утгыг хэрэглэнэ.
    const user = await User.findOne({ _id: decoded.sub, active: true })
      .select("_id name email role");
    if (!user) {
      return res.status(401).json({ error: "Нэвтрэх шаардлагатай" });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
```

**Гол санаанууд:**
- Token-ийг зөвхөн сервер `HttpOnly` cookie-оос уншина.
- `jwt.verify` algorithm/issuer/audience/expiry-г шалгана.
- Зөв token байсан ч хэрэглэгч устсан/идэвхгүй болсон бол 401.
- `req.user` нь token payload биш, DB-ээс уншсан одоогийн safe user document.

---

## 3. Route хамгаалах

`protect` middleware-ийг route-д залгахад тэр route нэвтрэлт шаардана:

```javascript
import { protect } from "../middleware/auth.middleware.js";

// Нээлттэй — хэн ч хандана
router.get("/posts", getAllPosts);

// Хамгаалагдсан — зөвхөн нэвтэрсэн
router.post("/posts", protect, createPost);
router.put("/posts/:id", protect, updatePost);
router.delete("/posts/:id", protect, deletePost);
```

`protect`-тэй route-д токенгүй хандвал **401**. Токентой бол `req.user` дотор хэрэглэгч байна.

---

## 4. `req.user` ашиглах

Хамгаалагдсан handler-д `req.user`-аас нэвтэрсэн хэрэглэгчийг авна:

```javascript
export const createPost = asyncHandler(async (req, res) => {
  const post = await Post.create({
    title: req.validatedBody.title,
    content: req.validatedBody.content,
    author: req.user._id,  // баталгаажсан хэрэглэгч!
  });
  res.status(201).json(post);
});
```

> 🔑 Хэрэглэгч "author"-ийг өөрөө илгээх шаардлагагүй — токеноос найдвартай авна. Энэ нь аюулгүй: хэн нэгэн өөр хүний нэрээр пост үүсгэж чадахгүй.

### "Зөвхөн өөрийн" нөөц засах

```javascript
export const deletePost = asyncHandler(async (req, res) => {
  // Нэг owner-scoped query: өөр хүний resource байгаа эсэхийг задруулахгүй.
  const post = await Post.findOneAndDelete({
    _id: req.validatedParams.id,
    author: req.user._id,
  });
  if (!post) return res.status(404).json({ error: "Олдсонгүй" });

  res.status(204).end();
});
```

> `createPost`-ийн өмнө strict body schema, `deletePost`-ийн өмнө ObjectId params schema ажилласан гэж үзсэн. Эзэн биш эсвэл resource байхгүй аль алинд **404 Not Found** буцаана. Ингэснээр өөр хүний resource-ийн id үнэхээр байгаа эсэхийг задруулахгүй; role-based хоригт харин 403 хэрэглэнэ.

---

## 5. Role-based authorization (эрхэд суурилсан)

Зарим үйлдлийг зөвхөн тодорхой эрхтэй (жнь: admin) хэрэглэгчид зөвшөөрье. Дахин ашиглах middleware:

```javascript
// src/middleware/auth.middleware.js

export function authorize(...roles) {
  return (req, res, next) => {
    // role-г protect middleware энэ request дээр DB-ээс шинээр уншсан.
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Энэ үйлдлийн эрх байхгүй" });
    }
    next();
  };
}
```

Ашиглах (`protect`-ийн дараа залгана):

```javascript
// Зөвхөн админ устгаж болно
router.delete("/users/:id", protect, authorize("admin"), deleteUser);

// admin эсвэл moderator
router.post("/posts/:id/feature", protect, authorize("admin", "moderator"), featurePost);
```

**Урсгал:** `protect` (нэвтэрсэн үү + req.user тогтоох) → `authorize("admin")` (эрх шалгах) → handler.

> 💡 `authorize(...roles)` нь rest parameter (Module 01-06) ашиглан дурын тооны эрх авна. Middleware factory загвар (Module 04-06-ийн `validate`-тэй төстэй).

---

## 6. Бүрэн жишээ — хамгаалалтын түвшингүүд

```javascript
// Нээлттэй — хэн ч
router.get("/posts", getAllPosts);
router.get("/posts/:id", getPost);

// Нэвтэрсэн хэрэглэгч
router.post("/posts", protect, createPost);
router.put("/posts/:id", protect, updatePost);     // (доор нь эзэн шалгана)
router.delete("/posts/:id", protect, deletePost);  // (доор нь эзэн шалгана)

// Зөвхөн админ
router.delete("/users/:id", protect, authorize("admin"), deleteUser);
router.get("/admin/stats", protect, authorize("admin"), getStats);

// Хэрэглэгчийн өөрийн профайл
router.get("/me", protect, getMyProfile);
```

`/me` endpoint — нэвтэрсэн хэрэглэгчийн өөрийн мэдээлэл:

```javascript
export const getMyProfile = asyncHandler(async (req, res) => {
  res.json({
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
  });
});
```

Энд `protect` зөвшөөрсөн талбаруудаа `.select("_id name email role")`-оор авсан (Module 05-ийн projection). Safe response DTO-г ил тод бүтээх нь санамсаргүй private field задрахаас хамгаална.

---

## 7. Аюулгүйн давхаргууд (дүгнэлт)

Бид одоо 3 түвшний хамгаалалттай боллоо:

1. **Authentication** (`protect`) — нэвтэрсэн үү?
2. **Ownership** — owner id-г query-д хамтад нь тавьсан уу? (`{ _id: req.params.id, author: req.user._id }`)
3. **Role** (`authorize`) — чамд энэ эрх бий юу?

> Эдгээрийг хослуулан нарийн хяналт хийнэ. Жишээ: "Нэвтэрсэн хэрэглэгч өөрийн постоо засна; админ бүх постыг засна".

---

## 📝 Дүгнэлт

- **`protect` middleware:** HttpOnly cookie → бүрэн `jwt.verify` → DB-ээс active user/role → `req.user` → `next()`. Буруу бол 401.
- Route-д `protect` залгаж хамгаална.
- `req.user`-аас нэвтэрсэн хэрэглэгчийг авна; client-ийн `author`/`role`-д итгэхгүй.
- **Ownership шалгах:** owner-scoped query; олдохгүй/өөр хүнийх бол ижил 404.
- **`authorize(...roles)`** — role-based хяналт (зөвхөн admin г.м), 403.
- Урсгал: `protect` → `authorize` → handler.
- 3 түвшин: authentication, ownership, role.

---

## ✅ Дасгал

1. `protect` middleware бичиж, cookie token + issuer/audience/algorithm + active user шалгана.
2. Module 07-04-ийн төсөлд хамгаалагдсан `POST /posts` route нэм — токенгүй бол 401.
3. `req.user._id`-аар пост үүсгэж, author автоматаар тогтоохыг шалга.
4. `deletePost`-ийг owner-scoped query болго; өөр user-ийн id-д 404 буцаахыг шалга.
5. `authorize("admin")` middleware бичиж, `DELETE /users/:id`-г зөвхөн админд нээ.
6. `GET /me` endpoint нэм — нэвтэрсэн хэрэглэгчийн профайл (нууц үггүй).

> State-changing route бүр өмнөх хичээлийн CSRF middleware-ийн дараа ажиллана. Frontend `credentials: "include"` болон `X-CSRF-Protection: 1` явуулах ёстой.

---

➡️ Дараагийн хичээл: [`06-web-security.md`](./06-web-security.md)
