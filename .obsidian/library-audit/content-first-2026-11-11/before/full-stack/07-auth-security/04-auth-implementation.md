# 04 — Бүртгэл/нэвтрэлт бүрэн хэрэгжүүлэх

> Онолыг нэгтгэн, **бодит, ажилладаг** authentication систем бүтээе. Argon2id + богино наст JWT cookie + Express + MongoDB-г нэгтгэнэ.

## 🎯 Зорилго

- Бүрэн register/login endpoint бүтээх
- Argon2id + HttpOnly JWT cookie-г практикт нэгтгэх
- Аюулгүй, цэгцтэй auth урсгал

---

## 1. Бүтэц ба бэлтгэл

Module 04-ийн бүтцэд auth нэмнэ:

```
src/
├── models/user.model.js
├── controllers/auth.controller.js
├── routes/auth.routes.js
├── middleware/auth.middleware.js   ← дараагийн хичээлд
└── utils/...
```

```bash
npm install express mongoose argon2 jsonwebtoken zod dotenv cookie-parser cors
```

`.env`:
```
MONGODB_URI=mongodb+srv://...
JWT_SECRET=<paste-generated-64-hex-value>
JWT_ISSUER=full-stack-course
JWT_AUDIENCE=full-stack-web
CLIENT_ORIGIN=http://localhost:5173
PORT=3000
```

> ⚠️ `JWT_SECRET` нь урт, санамсаргүй байх ёстой. Бодит секрет үүсгэх: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

---

## 2. User Model (нууц үг автомат hash)

`src/models/user.model.js`:

```javascript
import mongoose from "mongoose";
import argon2 from "argon2";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 15,
      maxlength: 128,
      select: false,
    },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Хадгалахаас ӨМНӨ нууц үгийг hash хийх (Module 07-02)
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await argon2.hash(this.password, {
    type: argon2.argon2id,
    memoryCost: 19_456,
    timeCost: 2,
    parallelism: 1,
  });
});

// Нууц үг шалгах метод
userSchema.methods.comparePassword = async function (candidate) {
  return argon2.verify(this.password, candidate);
};

export default mongoose.model("User", userSchema);
```

**Гол санаанууд:**
- Mongoose 9-ийн async `pre("save")` hook promise ашигладаг тул `next` параметргүй.
- `comparePassword` метод — нэвтрэхэд нууц үг шалгахад тус болно.
- `isModified("password")` — зөвхөн нууц үг өөрчлөгдсөн үед hash (давхар hash-аас сэргийлнэ).
- `select: false` — ердийн query password hash-ийг санамсаргүй буцаахгүй; login л `select("+password")` хийнэ.

---

## 3. Токен үүсгэх туслах

`src/utils/token.js`:

```javascript
import jwt from "jsonwebtoken";

export function generateToken(user) {
  return jwt.sign(
    {},
    getJwtSecret(),
    {
      algorithm: "HS256",
      issuer: process.env.JWT_ISSUER,
      audience: process.env.JWT_AUDIENCE,
      subject: user._id.toString(),
      expiresIn: "15m",
    }
  );
}

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("JWT_SECRET дор хаяж 32 byte байна");
  }
  return secret;
}

const accessCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

export function issueAccessCookie(res, user) {
  res.cookie("access_token", generateToken(user), {
    ...accessCookieOptions,
    maxAge: 15 * 60 * 1000,
  });
}

export function clearAccessCookie(res) {
  res.clearCookie("access_token", accessCookieOptions);
}
```

> Cookie-ийн `path`, `sameSite`, `secure` утга logout хийхэд тавьсантайгаа таарах ёстой. Production frontend/API өөр **site** дээр байвал `SameSite=None; Secure` шаардлагатай бөгөөд бүрэн CSRF token flow нэмнэ. Боломжтой бол reverse proxy ашиглан same-origin байршуул.

---

## 4. Оролтын schema ба browser хамгаалалт

`src/middleware/validate.js`:

```javascript
import { z } from "zod";

const normalizedEmail = z
  .string()
  .trim()
  .pipe(z.email().max(254))
  .transform((value) => value.toLowerCase());

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: normalizedEmail,
  // MFA-гүй password-ийн practical baseline. Passphrase зөвшөөр.
  password: z.string().min(15).max(128),
}).strict();

export const loginSchema = z.object({
  email: normalizedEmail,
  password: z.string().min(1).max(128),
}).strict();

export const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      error: "Оролтын утга буруу",
      details: result.error.issues.map(({ path, message }) => ({ path, message })),
    });
  }
  req.validatedBody = result.data;
  next();
};
```

`app.js`-д cookie, JSON хэмжээ, exact-origin CORS болон state-changing хүсэлтийн CSRF хамгаалалтыг нэг дор тохируулна:

```javascript
import cookieParser from "cookie-parser";
import cors from "cors";

const clientOrigin = process.env.CLIENT_ORIGIN;
if (!clientOrigin) throw new Error("CLIENT_ORIGIN тохируулаагүй");

app.use(cors({
  origin: clientOrigin,       // `*` биш яг frontend origin
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "X-CSRF-Protection"],
}));
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

app.use((req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();

  const hasTrustedOrigin = req.get("Origin") === clientOrigin;
  const hasCsrfMarker = req.get("X-CSRF-Protection") === "1";
  if (!hasTrustedOrigin || !hasCsrfMarker) {
    return res.status(403).json({ error: "CSRF шалгалт амжилтгүй" });
  }
  next();
});
```

Custom header-ийг энгийн HTML form илгээж чаддаггүй, харин exact CORS origin л preflight-ийг давна. Cookie auth ашигласан бүх `POST/PUT/PATCH/DELETE` хүсэлт дээр frontend энэ header-ийг нэмнэ. Энэ нь XSS-ийг зогсоохгүй тул CSP, output escaping мөн хэрэгтэй.

---

## 5. Register/login/logout endpoint

`src/controllers/auth.controller.js`:

```javascript
import User from "../models/user.model.js";
import argon2 from "argon2";
import { randomBytes } from "node:crypto";
import { clearAccessCookie, issueAccessCookie } from "../utils/token.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Startup-д нэг удаа үүснэ. Байхгүй account дээр ч ижил Argon2id ажил хийж,
// email enumeration-ийн timing ялгааг багасгана; энэ утгыг log/DB-д хадгалахгүй.
const dummyPasswordHash = await argon2.hash(randomBytes(32), {
  type: argon2.argon2id,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.validatedBody;

  // 2. Хэрэглэгч үүсгэх (нууц үг автоматаар hash хийгдэнэ)
  const user = await User.create({ name, email, password });

  // 3. Богино наст access token-ийг HttpOnly cookie-д тавих
  issueAccessCookie(res, user);

  // 4. Хариу (нууц үгийг БУЦААХГҮЙ!)
  res.status(201).json({
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});
```

**Гол санаанууд:**
- `unique` index-ийн duplicate-key алдааг доорх error handler **409 Conflict** болгоно. `findOne` → `create` race-д найдахгүй.
- `User.create` нь pre-save hook-оор нууц үгийг hash хийнэ.
- Хариунд **нууц үгийг хэзээ ч бүү буцаа** (hash ч бай).
- Token JSON-д буцахгүй; browser JavaScript token-ийг харахгүй.

---

## 6. Login ба logout endpoint

```javascript
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validatedBody;

  // 1. Хэрэглэгчийг олох
  const user = await User.findOne({ email, active: true }).select("+password");

  // 2. Нууц үг шалгах. Account байхгүй үед ч Argon2id verify ажиллана.
  const storedHash = user?.password ?? dummyPasswordHash;
  const isMatch = await argon2.verify(storedHash, password);
  if (!user || !isMatch) {
    return res.status(401).json({ error: "Имэйл эсвэл нууц үг буруу" });
  }

  // 3. Token-ийг HttpOnly cookie-д тавих
  issueAccessCookie(res, user);

  res.json({
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

export const logout = (req, res) => {
  clearAccessCookie(res);
  res.status(204).end();
};
```

> 🔑 **Аюулгүйн нарийн зүйл:** Имэйл олдоогүй, account идэвхгүй, нууц үг буруу үед **ижил мессеж** буцааж, аль account байгааг задруулахгүй. Байхгүй account дээр dummy Argon2id verify хийснээр response timing-ийн илэрхий ялгааг багасгана. Үүн дээр login rate limit/monitoring нэмж байж brute-force хамгаалалт бүрдэнэ.

---

## 7. Routes ба алдааны handler

`src/routes/auth.routes.js`:

```javascript
import express from "express";
import { register, login, logout } from "../controllers/auth.controller.js";
import { loginSchema, registerSchema, validateBody } from "../middleware/validate.js";

const router = express.Router();

router.post("/register", validateBody(registerSchema), register);
router.post("/login", validateBody(loginSchema), login);
router.post("/logout", logout);

export default router;
```

`app.js`-д:
```javascript
import authRoutes from "./routes/auth.routes.js";
app.use("/api/auth", authRoutes);
```

Routes-ийн **дараа** төв error handler залгана:

```javascript
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error?.code === 11000) {
    return res.status(409).json({ error: "Энэ имэйл бүртгэлтэй байна" });
  }

  console.error("Unexpected auth error", { method: req.method, path: req.path, error });
  res.status(500).json({ error: "Серверийн алдаа гарлаа" });
});
```

---

## 8. Туршиж үзэх

```bash
# Бүртгүүлэх
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:5173" \
  -H "X-CSRF-Protection: 1" \
  -c cookies.txt \
  -d '{"name":"Bat","email":"BAT@mail.com","password":"correct-horse-battery"}'

# Нэвтрэх
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:5173" \
  -H "X-CSRF-Protection: 1" \
  -c cookies.txt \
  -d '{"email":"bat@mail.com","password":"correct-horse-battery"}'
```

Хариуны `Set-Cookie` header-д `HttpOnly` token ирнэ. DevTools-ийн Network хэсгээс flag-уудыг шалга; JavaScript-аар cookie-ийн утгыг унших гэж бүү оролд.

> Compass/Atlas-аар DB-г хараарай — нууц үг нь `$argon2id$v=19$...` hash хэлбэрээр хадгалагдсан байх ёстой (энгийн текст биш). Мөн зөв нууц үг нэвтэрч, буруу нууц үг 401 болохыг шалгаж баталгаажуул.

---

## 📝 Дүгнэлт

- **Register:** strict validation → user үүсгэх (Argon2id auto-hash) → HttpOnly cookie (нууц үг/token JSON-д байхгүй).
- **Login:** normalized email → password hash-ийг зориуд select хийх → `comparePassword` → cookie.
- **Logout:** cookie-г ижил option-оор clear хийх.
- User model-д `pre("save")` hook (auto-hash) + `comparePassword` метод.
- JWT нь 15 минут, зөвхөн `sub`; algorithm/issuer/audience тогтоосон. Role-г дараагийн middleware DB-ээс уншина.
- ⚠️ Login алдаанд **ижил мессеж** (имэйл/нууц үг аль нь буруугаа бүү хэл).
- ⚠️ Хариунд нууц үгийг **хэзээ ч бүү буцаа**.
- Zod `.strict()` allowlist, JSON size limit, exact credentialed CORS, Origin + CSRF header хамгаалалттай.

---

## ✅ Дасгал

1. User model-ийг pre-save hook, comparePassword методтой бич.
2. `register` endpoint бүрэн хэрэгжүүл (strict validation, duplicate-key 409, hash, cookie).
3. `login` endpoint хэрэгжүүл (ижил алдааны мессежтэй).
4. curl cookie jar-аар бүртгүүлж/нэвтэрч, cookie flag-уудыг шалга.
5. DB-д нууц үг hash хэлбэрээр хадгалагдсныг шалга.
6. Unknown field, 14 тэмдэгт password, буруу Origin/CSRF header-д 400/403 буцахыг шалга.

---

➡️ Дараагийн хичээл: [`05-protected-routes.md`](./05-protected-routes.md)
