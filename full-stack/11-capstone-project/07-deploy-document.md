# 07 — Deploy хийх, баримтжуулах

> Аппаа дэлхийд гаргаж, баримтжуулъя! Энэ бол portfolio бүтээл болгох эцсийн алхам — бодит URL, цэвэр README.

## 🎯 Зорилго

- Бүрэн full-stack аппыг production-д deploy хийх
- Мэргэжлийн README бичих
- Portfolio-д бэлдэх

---

## 1. Deploy-д бэлдэх (Module 10-06, 10-07)

Deploy хийхээсээ өмнө шалга:

- ✅ Бүх secret `.env`-д, кодод hardcode байхгүй (Module 07-07).
- ✅ `.gitignore`-д `.env`, `node_modules`.
- ✅ DB cloud дээр (Atlas/Neon).
- ✅ Cookie deployment topology-оо шийдсэн: боломжтой бол frontend/API-г нэг site-ийн доор reverse proxy/custom domain-аар байрлуул.
- ✅ Exact credentialed CORS, CSRF хамгаалалт, cookie flag production origin-той таарсан.
- ✅ Canonical same-origin proxy ашиглаж frontend `VITE_API_URL=/api` болгосон.
- ✅ Тест pass болж байна.
- ✅ Код GitHub-д push хийгдсэн.

---

## 2. Deploy дараалал (Module 10-07)

### Алхам 1 — Database (бэлэн)
Atlas/Neon аль хэдийн cloud дээр. Connection string бэлэн.

### Алхам 2 — Backend hosting (Render бол нэг жишээ)
```
1. GitHub-д push
2. Render → New Web Service → backend repo
3. Build: npm ci, Start: npm start
4. Environment Variables: MONGODB_URI, JWT_SECRET, JWT_ISSUER,
   JWT_AUDIENCE, NODE_ENV=production, CLIENT_ORIGIN
5. Deploy → backend URL (жнь: https://my-tasks-api.onrender.com)
```

### Алхам 3 — Frontend hosting + same-origin proxy (Vercel бол нэг жишээ)
```
1. GitHub-д push
2. Vercel → New Project → frontend repo
3. Framework: Vite, Build: npm run build, Output: dist
4. Environment Variables:
   VITE_API_URL=/api
5. Hosting-ийн rewrite/reverse-proxy дүрмээр /api/*-г backend URL-ийн /api/* рүү дамжуул
6. Deploy → frontend URL (жнь: https://my-tasks.vercel.app)
```

### Алхам 4 — Origin, cookie, CSRF-ээ тааруулах

Энэ курсын canonical topology:

```
Browser → https://my-tasks.example/api/* → reverse proxy → backend
        → https://my-tasks.example/*     → frontend
```

Backend-ийн `CLIENT_ORIGIN` нь frontend-ийн **яг origin**, cookie нь production-д `HttpOnly; Secure; SameSite=Lax; Path=/`, `Domain`-гүй host-only байна. Proxy нь request-ийн `Origin`, response-ийн `Set-Cookie`, status/body-г зөв дамжуулдагийг Network табаар батал. Ингэснээр browser API-г same-origin гэж харж, third-party cookie-д найдахгүй.

Frontend/backend-ийг үнэхээр өөр site-ээс browser-аар шууд холбох бол `SameSite=None; Secure` дангаараа хангалтгүй: synchronizer/double-submit CSRF token, exact Origin, credentialed CORS, third-party-cookie policy-ийн бодит browser test хэрэгтэй. Энэ нь тусдаа advanced deployment бөгөөд canonical capstone flow биш.

---

## 3. Deploy дараах турших (Module 10-07)

Амьд апп дээр бүх урсгалыг турш:
- ✅ Frontend URL ачаалагдана.
- ✅ Register/login ажиллана.
- ✅ Task CRUD ажиллана.
- ✅ Refresh-д нэвтэрсэн хэвээр.
- ✅ CORS алдаагүй (Network таб).

> ⚠️ Hosting-ийн plan, sleep/cold-start, quota байнга өөрчлөгддөг. Сонгосон provider-ийн тухайн өдрийн албан ёсны pricing/runtime баримтыг шалга; удаан хүсэлтийг шууд кодын алдаа гэж дүгнэхгүйгээр logs, health endpoint, region-оо хар.

---

## 4. README бичих — portfolio-гийн нүүр

README бол төслийн **нүүр царай**. Ажил олгогч эхлээд үүнийг хардаг. Сайн README:

```markdown
# Task Manager

> Бүрэн full-stack даалгавар удирдах апп. Хэрэглэгч бүртгүүлж,
> өөрийн даалгавруудаа удирдана.

## 🔗 Амьд demo
- Апп: https://my-tasks.vercel.app
- API: https://my-tasks-api.onrender.com

## ✨ Боломжууд
- 🔐 Хэрэглэгчийн бүртгэл, нэвтрэлт (JWT)
- ✅ Даалгавар үүсгэх, засах, устгах (CRUD)
- 🔒 Зөвхөн өөрийн даалгавартай ажиллах
- 🔍 Шүүх, эрэмбэлэх

## 🛠️ Технологи
**Frontend:** React, React Router, Vite
**Backend:** Node.js, Express
**Database:** MongoDB (Mongoose)
**Auth:** Argon2id + богино наст JWT (`HttpOnly`, `Secure`, `SameSite` cookie)

## 🚀 Локалд ажиллуулах
\`\`\`bash
# Backend
cd backend
npm ci
cp .env.example .env   # утгуудаа бөглөх
npm run dev

# Frontend
cd frontend
npm ci
npm run dev
\`\`\`

## 📁 Бүтэц
backend/  — Express API
frontend/ — React апп

## 📸 Дэлгэцийн зураг
(screenshot-ууд)
```

---

## 5. Сайн README-гийн элементүүд

- 📝 **Тодорхой нэр, тайлбар** — апп юу хийдэг.
- 🔗 **Амьд demo линк** — хамгийн чухал! Ажиллаж байгааг харуулна.
- ✨ **Боломжуудын жагсаалт**.
- 🛠️ **Технологийн stack**.
- 🚀 **Локалд ажиллуулах заавар** (бусад хүн туршихад).
- 📸 **Дэлгэцийн зураг** (screenshot/GIF) — визуал.
- 📄 **`.env.example`** — ямар хувьсагч хэрэгтэй (Module 07-07).

> 🔑 Амьд demo линк ба screenshot нь README-г "амьд" болгоно. Ажил олгогч код уншихаас өмнө эдгээрийг хардаг.

---

## 6. Portfolio-д бэлдэх

Энэ төслийг карьерт ашиглах:
- 🌐 **GitHub-д цэвэр repo** (сайн README, commit түүх).
- 🔗 **Амьд demo** (deploy хийсэн).
- 📄 **CV/portfolio-д нэмэх** — линктэй.
- 💬 **Ярилцлагад ярих** — ямар асуудал шийдсэн, ямар сонголт хийсэн, юу сурсан.

> Ярилцлагад: "Яагаад JWT сонгосон бэ?", "Ownership-ийг яаж хийсэн бэ?", "Ямар бэрхшээл тулгарсан бэ?" гэх асуултад бэлд. Энэ төсөл чиний мэдлэгийг **батлах** баримт.

---

## 7. CI/CD нэмэх (сонголт — Module 10-08)

Мэргэжлийн харагдуулахын тулд:
- `.github/workflows/test.yml` — push дээр автомат тест.
- Vercel/Render автомат deploy (GitHub холболт).

> README-д CI badge нэмбэл (✅ tests passing) илүү мэргэжлийн харагдана.

---

## 📝 Дүгнэлт

- Deploy-д бэлдэх шалгалт (secret, cookie topology, CORS/CSRF, тест).
- Дараалал: DB → backend → frontend + same-origin `/api` proxy → origin/cookie smoke test.
- Deploy дараах амьд апп дээр бүх урсгал турш.
- **README** = portfolio-гийн нүүр: нэр, **амьд demo линк**, боломж, stack, ажиллуулах заавар, **screenshot**.
- `.env.example` нэм.
- Portfolio: цэвэр GitHub, амьд demo, CV-д линк, ярилцлагад бэлдэх.
- (Сонголт) CI/CD, badge.

---

## ✅ Даалгавар

1. Deploy-д бэлдэх шалгалтыг гүйцээ.
2. Backend-ээ Render дээр deploy хий (env оруул).
3. Frontend-ээ deploy хий (`VITE_API_URL=/api`) ба `/api/*` reverse proxy тохируул.
4. Backend `CLIENT_ORIGIN`, cookie flag, proxy-ийн `Set-Cookie` дамжуулалтыг production frontend хаяг дээр шалга.
5. Амьд апп дээр бүх урсгалыг турш.
6. Мэргэжлийн README бич (demo линк, screenshot, заавар).
7. `.env.example` нэм.
8. (Сонголт) CI/CD тохируул, badge нэм.

---

➡️ Дараагийн хичээл: [`08-next-steps.md`](./08-next-steps.md)
