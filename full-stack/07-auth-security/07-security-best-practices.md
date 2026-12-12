# 07 — .env, secrets, аюулгүйн зөвлөмж

> Сүүлийн хичээл — нууц мэдээллийг (secrets) зөв удирдах. Энэ нь жижиг мэт ч, буруу хийвэл бүх аюулгүйн хөдөлмөр дэмий болно.

## 🎯 Зорилго

- Орчны хувьсагч (.env) зөв ашиглах
- Secrets-ийг хэрхэн удирдах
- Production-ийн аюулгүйн дадал

---

## 1. Асуудал — нууц мэдээллийг кодод бичих

```javascript
// ❌ ХЭЗЭЭ Ч ИНГЭЖ БОЛОХГҮЙ!
const JWT_SECRET = "mysecret123";
mongoose.connect("mongodb+srv://user:realpassword@cluster...");
```

**Аюул:**
- 💀 Кодоо GitHub-д push хийвэл нууц үг, secret **бүх дэлхийд ил**.
- 🤖 Ботууд GitHub-ийг тасралтгүй сканнердаж, ил secret-ийг хулгайлдаг.
- 🔄 Кодыг хуваалцахад нууц мэдээлэл дагалдана.

> 📰 Бодит ертөнцөд хөгжүүлэгчид AWS түлхүүр, DB нууц үгээ GitHub-д санамсаргүй push хийж, хэдхэн минутын дотор хулгайд алдсан тохиолдол маш олон.

---

## 2. Шийдэл — Environment Variables (.env)

**Орчны хувьсагч** нь нууц мэдээллийг кодоос **тусгаарлаж**, тусдаа `.env` файлд хадгална.

`.env` файл (төслийн үндэст):
```
MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_URL_ENCODED_PASSWORD@YOUR_CLUSTER/mydb
JWT_SECRET=<paste-generated-64-hex-value>
JWT_ISSUER=full-stack-course
JWT_AUDIENCE=full-stack-web
CLIENT_ORIGIN=http://localhost:5173
PORT=3000
NODE_ENV=development
```

Кодод `process.env`-ээр ашиглана (Module 03-01):
```javascript
mongoose.connect(process.env.MONGODB_URI);
const token = jwt.sign(payload, process.env.JWT_SECRET, {
  algorithm: "HS256",
  issuer: process.env.JWT_ISSUER,
  audience: process.env.JWT_AUDIENCE,
  expiresIn: "15m",
});
```

---

## 3. ⚠️ `.env`-ийг Git-д БҮҮ оруул

Хамгийн чухал алхам — `.env`-ийг `.gitignore`-д нэм:

`.gitignore`:
```
node_modules
.env
.env.local
.env.*.local
```

> 🔑 Энэ алхмыг **хэзээ ч мартаж болохгүй**. `.env`-г push хийвэл бүх нууц задарна. Push хийхээсээ өмнө `.gitignore`-оо шалга.

### `.env.example` — загвар хуваалцах

`.env`-г push хийхгүй ч, бусдад "ямар хувьсагч хэрэгтэйг" мэдүүлэхийн тулд **`.env.example`** (утгагүй) үүсгэж, түүнийг push хийнэ:

`.env.example` (Git-д ордог):
```
MONGODB_URI=
JWT_SECRET=
JWT_ISSUER=full-stack-course
JWT_AUDIENCE=full-stack-web
CLIENT_ORIGIN=
PORT=3000
```

Багийн гишүүн төслийг татаад, `.env.example`-г хараад өөрийн `.env`-ээ бөглөнө.

---

## 4. `.env` ачаалах

### Орчин үеийн Node (built-in `.env` loader)
```bash
node --env-file=.env server.js
```

### dotenv сан (хуучин Node, түгээмэл)
```bash
npm install dotenv
```
```javascript
import "dotenv/config";  // хамгийн эхэнд import хий
// одоо process.env.XXX ажиллана
```

---

## 5. Сайн secret үүсгэх

JWT_SECRET зэрэг нь **урт, санамсаргүй** байх ёстой ("password123" биш!):

```bash
# Терминалд хүчтэй санамсаргүй secret үүсгэх:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
# → "a8f5f167f44f4964e6c998dee827110c85e9d2b..."
```

Энэ үр дүнг `.env`-ийн `JWT_SECRET`-д хий. Таамаглах боломжгүй.

---

## 6. Production secrets удирдлага

Production-д `.env` файл биш, **hosting платформын secrets** ашигладаг:

- **Render, Railway, Vercel** — dashboard-д "Environment Variables" хэсэгт оруулна.
- **AWS** — Secrets Manager, Parameter Store.
- Эдгээр нь secret-ийг аюулгүй хадгалж, кодод `process.env`-ээр хүргэнэ.

> Хөгжүүлэлтэд `.env` файл, production-д платформын secret хадгалалт. Хоёуланд `process.env`-ээр ижил хандана.

---

## 7. Бусад аюулгүйн дадал

- 🔐 **Rotation runbook** бэлдэх — алдагдсан үед шууд солих; JWT key солихдоо идэвхтэй session-д үзүүлэх нөлөөг төлөвлөх.
- 🔐 **Орчин тус бүрд өөр secret** (dev, staging, prod).
- 🔐 **Хамгийн бага эрх** (least privilege) — DB хэрэглэгчид зөвхөн хэрэгтэй эрх өг.
- 🔐 **Хамаарал (dependencies) шинэчлэх** — `npm audit`-ээр эмзэг санг олж засах.
  ```bash
  npm audit          # advisory, dependency path-ийг эхлээд унш
  npm outdated
  ```
- 🔐 Auto-fix/major upgrade-ийг сохроор ажиллуулахгүй; lockfile-тай branch дээр өөрчлөлтийг review хийгээд test/build ажиллуул. CI-д `npm ci` хэрэглэ.
- 🔐 **Лог-д нууц мэдээлэл бүү бич** (нууц үг, токен console.log хийхгүй).

---

## 8. Аюулгүйн нэгдсэн дүгнэлт (Module 07)

Энэ модульд чи аппликейшнийг хэд хэдэн давхаргаар хамгаалж сурлаа:

```
1. Нууц үг       → Argon2id hash
2. Нэвтрэлт      → 15m JWT, HttpOnly cookie, бүрэн verify
3. Эрхийн хяналт → DB-ээс current user/role + owner-scoped query
4. Browser       → exact CORS + credentials + CSRF хамгаалалт
5. Халдлага      → injection, XSS, abuse хамгаалалтын давхарга
6. Secrets       → local .env (Git-д биш), production secret manager
7. Нэмэлт        → CSP/helmet, rate limit, HTTPS, audit log/monitoring
```

> Эдгээр нь хамтдаа аппликейшнийг найдвартай болгоно. Аюулгүй байдал бол нэг удаагийн зүйл биш — **тасралтгүй анхаарах** ёстой процесс.

---

## 📝 Дүгнэлт

- Нууц мэдээллийг (DB нууц үг, JWT secret) **кодод бүү бич**.
- **`.env`** файлд хадгалж, `process.env`-ээр ашигла.
- ⚠️ **`.env`-ийг `.gitignore`-д заавал нэм** — push хийвэл бүх нууц задарна.
- **`.env.example`** (утгагүй)-г push хийж, бусдад загвар үзүүл.
- Ачаалах: `node --env-file=.env` эсвэл `dotenv`.
- Secret-ийг **урт, санамсаргүй** үүсгэ (`crypto.randomBytes`).
- Production-д платформын secrets хадгалалт.
- `npm audit`-ээр эмзэг хамаарлыг шалга; лог-д нууц бүү бич.
- Ил болсон secret-ийг Git history-оос нуух төдий хангалтгүй — provider дээр **revoke/rotate** хийнэ.

---

## ✅ Дасгал

1. Төсөлдөө `.env` үүсгэж, MONGODB_URI, JWT_SECRET, PORT-ийг оруул.
2. `.gitignore`-д `.env`-ийг нэмсэн эсэхээ **заавал** шалга.
3. `.env.example` (утгагүй) үүсгэ.
4. `crypto.randomBytes`-ээр хүчтэй JWT_SECRET үүсгэж ашигла.
5. Бүх кодод hardcoded secret байгаа эсэхийг шалж, `process.env` болго.
6. `npm audit` ажиллуулж, эмзэг хамаарал байгаа эсэхийг хар.

---

## 🎉 Модуль 07 дууслаа!

Чи одоо:
- ✅ Authentication vs authorization ойлгосон
- ✅ Нууц үгийг Argon2id-аар hash хийдэг (bcrypt-ийн legacy хязгаарыг мэддэг)
- ✅ Богино JWT-г HttpOnly cookie-д тавьж, alg/iss/aud/exp/sub-г шалгадаг
- ✅ Хамгаалагдсан route, эрхийн хяналт хийдэг
- ✅ Нийтлэг халдлагаас (XSS, CSRF, injection) хамгаалдаг
- ✅ Secrets-ийг .env-ээр зөв удирддаг

**Чи аюулгүй backend-ийн суурь давхаргуудыг бүтээлээ.** “Бүрэн аюулгүй” систем гэж байдаггүй: password reset/email verification, MFA/passkey, refresh-token rotation/reuse detection, account recovery, audit log, incident response, backup/restore болон security test-ийг бүтээгдэхүүний шаардлагаар цааш нэмнэ. Одоо frontend руу — React-ийг гүнзгийрүүлж, энэ cookie contract-тэй холбоно.

---

➡️ Дараагийн модуль: [`../08-react-frontend/README.md`](../08-react-frontend/README.md)
