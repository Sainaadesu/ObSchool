# 06 — Нийтлэг веб халдлага ба хамгаалалт

> Бодит ертөнцөд аппликейшнийг халдагчид довтолно. Нийтлэг халдлагуудыг ойлгож, тэдгээрээс хэрхэн хамгаалахыг мэдэх нь мэргэжлийн инженерийн үүрэг.

## 🎯 Зорилго

- Нийтлэг халдлагуудыг ойлгох (XSS, CSRF, injection)
- Тус бүрээс хэрхэн хамгаалах
- CORS-ийн аюулгүйн тал

---

## 1. SQL/NoSQL Injection

**Халдлага:** Халдагч оролтоор хортой query код илгээж, DB-г залилна.

❌ **Эмзэг код** (оролтыг шууд query-д хийсэн):
```javascript
// SQL injection эмзэг
const query = `SELECT * FROM users WHERE email = '${req.body.email}'`;
// Халдагч email-д: ' OR '1'='1  →  бүх хэрэглэгч гарна!
```

✅ **Хамгаалалт:**
- **Parameterized queries** ашигла (утгыг тусад нь дамжуул):
  ```javascript
  db.query("SELECT * FROM users WHERE email = $1", [req.body.email]);
  ```
- **ORM/ODM** (Prisma, Mongoose)-ийн typed/value API ашигла; dynamic operator/field болон raw query-д тусдаа хамгаалалт хэрэгтэй.
- Оролтыг **validate** хий (Module 04-06, Zod).

> 🔑 ORM бол хамгаалалтын нэг давхарга, баталгаа биш. `req.body`-г query/filter-д бүхлээр нь дамжуулахгүй; schema-аар scalar төрөл, зөвшөөрсөн field-үүдийг allowlist хий. Raw SQL бол parameterized query хэрэглэ.

### NoSQL injection (MongoDB)

```javascript
// Эмзэг: шууд req.body-г query-д
User.findOne({ email: req.body.email, password: req.body.password });
// Халдагч: { "email": "x", "password": { "$ne": null } }  →  тойрч магадгүй
```

Хамгаалалт: оролтыг validate хий, төрлийг шалга (string эсэхийг баталгаажуул).

---

## 2. XSS (Cross-Site Scripting)

**Халдлага:** Халдагч хортой JavaScript-ийг хуудсанд оруулж, бусад хэрэглэгчийн browser-т ажиллуулна (жнь: токен хулгайлах).

```
Халдагч сэтгэгдэлд бичнэ:  <script>steal(document.cookie)</script>
→ хадгалагдана → бусад хэрэглэгч хуудсыг үзэхэд script ажиллана
```

✅ **Хамгаалалт:**
- Context-д тохирсон **output encoding** ашигла. User HTML үнэхээр зөвшөөрөх бол battle-tested sanitizer-аар allowlist хий.
- **React автоматаар хамгаална** — JSX дотор `{userInput}` нь HTML-ийг escape хийдэг (Module 08). `dangerouslySetInnerHTML`-ээс зайлсхий.
- **helmet** сан — аюулгүйн header нэмнэ.
- Токеныг **httpOnly cookie**-д хадгалбал JavaScript хүрэхгүй (XSS-ээс хамгаална).

> 💡 React text interpolation-ийг escape хийдэг. Гэхдээ `dangerouslySetInnerHTML`, `javascript:` URL, third-party widget, DOM API болон dependency-ийн эмзэг байдал XSS үүсгэж болно. HttpOnly cookie token уншуулахгүй ч XSS халдагч хэрэглэгчийн browser-оос үйлдэл хийж чадна.

---

## 3. CSRF (Cross-Site Request Forgery)

**Халдлага:** Хэрэглэгч нэвтэрсэн байхад, халдагч өөр сайтаас хэрэглэгчийн нэрийн өмнөөс хүсэлт илгээнэ (cookie автоматаар явдгийг ашиглана).

✅ **Хамгаалалт:**
- `HttpOnly; Secure; SameSite=Lax` cookie (same-origin deployment-д).
- State-changing хүсэлтэд exact `Origin` allowlist + simple form илгээж чадахгүй custom `X-CSRF-Protection` header.
- Cross-site cookie (`SameSite=None`) шаардвал synchronizer/double-submit **CSRF token** нэмэх.
- GET/HEAD route state өөрчлөхгүй байх.

> CORS өөрөө CSRF хамгаалалт биш. Энэ курсын `04-auth-implementation.md` дээрх Origin + custom-header middleware болон exact credentialed CORS-ийг хамтад нь ашиглана.

---

## 4. Нууц үг, мэдээллийн аюулгүй байдал

- ✅ Нууц үгийг шинэ системд **Argon2id**-аар hash — Module 07-02.
- ✅ JWT secret-ийг **`.env`**-д (Module 07-07).
- ✅ Хариунд нууц мэдээлэл (нууц үг, secret) **бүү буцаа**.
- ✅ Алдаанд техникийн дэлгэрэнгүй **бүү ил гарга** (Module 04-07).
- ✅ HTTPS ашигла (production) — өгөгдөл замдаа шифрлэгдэнэ.

---

## 5. CORS — зөв тохируулах

Module 04-09-д танилцсан. Аюулгүйн талаас:

```javascript
import cors from "cors";

// Public, cookie ашигладаггүй API л зориудаар wildcard байж болно.
// Authenticated browser API-д wildcard бүү хэрэглэ.

// ✅ Production — зөвхөн өөрийн frontend:
const allowedOrigin = process.env.CLIENT_ORIGIN;
app.use(cors({
  origin: allowedOrigin,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "X-CSRF-Protection"],
}));
```

> CORS бол browser-ийн cross-origin response унших дүрэм; authentication/authorization биш, curl эсвэл server client-ийг хорьдоггүй. Cookie-тэй үед `origin: "*"` ашиглах боломжгүй. Frontend тал `credentials: "include"` явуулна.

---

## 6. Rate limiting — хэт олон хүсэлтээс хамгаалах

Нэг хэрэглэгч/IP-ээс хэт олон хүсэлт, credential stuffing болон brute force-ийг хязгаарлах:

```bash
npm install express-rate-limit
```

```javascript
import rateLimit from "express-rate-limit";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 минут
  max: 100,                   // IP-ээс дээд тал нь 100 хүсэлт
});

app.use(limiter);

// Нэвтрэх endpoint-д илүү хатуу (brute force-оос):
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api/auth/login", loginLimiter);
```

> Login-д зөвхөн IP биш normalized account + IP дохиог хослуул; shared IP хэрэглэгчдийг бүхэлд нь түгжихээс болгоомжил. Олон instance-д Redis зэрэг distributed store хэрэгтэй. Reverse proxy-ийн ард `trust proxy`-г зөвхөн мэддэг proxy hop-д тохируул. App limiter нь upstream WAF/CDN-ийн DDoS хамгаалалтыг орлохгүй.

---

## 7. helmet — аюулгүйн header автоматжуулах

```bash
npm install helmet
```

```javascript
import helmet from "helmet";
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      frameAncestors: ["'none'"],
    },
  },
}));
```

`helmet` нь хамгаалалтын header-ийн зөв эхлэл. CSP-ээ frontend asset/domain-т тааруулж report-only горимоор туршаад чангаруул; header дангаараа input validation/auth алдааг засахгүй.

---

## 8. Аюулгүйн хяналтын жагсаалт

Production апп-д шалгах:

- ✅ Нууц үг hash (Argon2id; bcrypt legacy caveat)
- ✅ Оролт validate (Zod)
- ✅ ORM/parameterized queries (injection-аас)
- ✅ React escape / sanitize (XSS-ээс)
- ✅ Богино JWT HttpOnly/Secure/SameSite cookie; logout clear; current-user lookup
- ✅ Exact credentialed CORS + Origin/custom-header CSRF хамгаалалт
- ✅ Rate limiting (ялангуяа login)
- ✅ helmet
- ✅ HTTPS
- ✅ Алдаанд дэлгэрэнгүй нуух

---

## 📝 Дүгнэлт

- **Injection:** хортой query — parameterized query, ORM, validation-ээр хамгаална.
- **XSS:** хортой script — sanitize, React auto-escape, httpOnly cookie, helmet.
- **CSRF:** хуурамч хүсэлт — SameSite, Origin allowlist, custom header; cross-site cookie бол CSRF token.
- Нууц үг hash, secret .env-д, нууц мэдээлэл буцаахгүй, HTTPS.
- **CORS** — production-д тодорхой origin.
- **Rate limiting** — brute force/abuse-ийг багасгана; DDoS-д upstream хамгаалалт мөн хэрэгтэй.
- **helmet** — аюулгүйн header автомат.

---

## ✅ Дасгал

1. Эмзэг (injection) query жишээ бичээд, parameterized/ORM-аар яаж засахыг харуул.
2. `helmet`, `express-rate-limit` суулгаж аппдаа нэм.
3. Login endpoint-д хатуу rate limit (5 хүсэлт/15мин) тавь.
4. CORS-ийг тодорхой origin-аар тохируул.
5. Өөрийн үгээр: XSS халдлага яаж ажилладаг вэ, React яаж хамгаалдаг вэ?
6. Аюулгүйн хяналтын жагсаалтыг өөрийн төсөлд шалгаж, дутуу зүйлийг олж нэм.

---

➡️ Дараагийн хичээл: [`07-security-best-practices.md`](./07-security-best-practices.md)
