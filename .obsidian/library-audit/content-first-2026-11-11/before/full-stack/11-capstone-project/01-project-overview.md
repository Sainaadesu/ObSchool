# 01 — Төслийн санаа, шаардлага

> Capstone-д юу бүтээхээ сонгоё. Сурсан бүх ур чадварыг харуулах, гэхдээ хийж дуусгахуйц төслийг тодорхойлно.

## 🎯 Зорилго

- Тохиромжтой capstone төсөл сонгох
- Шаардлага (requirements) тодорхойлох
- Хамрах хүрээ (scope) зөв тогтоох

---

## 1. Сайн capstone төслийн шинж

Төсөл нь дараахыг **харуулах** ёстой (сурсан бүхнээ ашиглах):
- ✅ CRUD үйлдлүүд (Module 04).
- ✅ Өгөгдлийн сан (Module 05/06).
- ✅ Authentication (Module 07).
- ✅ React frontend (Module 08).
- ✅ Frontend-backend холболт (Module 08-09).
- ✅ Strict TypeScript (`tsc --noEmit`) — Module 09.
- ✅ Unit + API integration + critical E2E тест, нийт coverage 80%+ — Module 10.

Гэхдээ **хэт том биш** — хийж дуусгах боломжтой байх ёстой.

> 🔑 **Гол зарчим:** Жижиг ч **бүрэн дуусгасан** төсөл нь том ч **дуусаагүй** төслөөс хамаагүй дээр. Scope-оо хяна.

---

## 2. Санал болгох төслүүд

Эдгээрээс нэгийг сонгох эсвэл өөрийн санаа гаргаж болно:

### A. Task/Project Manager (зөвлөмж)
- Хэрэглэгч бүртгүүлэх/нэвтрэх.
- Төсөл, даалгавар үүсгэх (CRUD).
- Даалгаврыг "хийгдэж байгаа/дууссан" болгох.
- Зөвхөн өөрийн даалгавартай ажиллах (ownership).

> Module 03-ийн todo CLI-ийн full-stack, multi-user хувилбар. Танил, тодорхой.

### B. Blog / Notes платформ
- Хэрэглэгч нэвтрэх.
- Нийтлэл бичих, засах, устгах (CRUD).
- Бусдын нийтлэл унших.
- Сэтгэгдэл (relationships — Module 05-05).

### C. Recipe / Bookmark менежер
- Жор/холбоос хадгалах, ангилах.
- Хайх, шүүх (Module 04-09).
- Хувийн цуглуулга (auth).

### D. Жижиг E-commerce
- Бүтээгдэхүүний каталог.
- Сагс (cart — state management, Module 08-07).
- Захиалга (transaction — Module 06-06).

> 💡 **Эхлэгчид A эсвэл B-г зөвлөе** — тодорхой scope, бүх ур чадварыг харуулна, дуусгахад бодитой.

---

## 3. Шаардлага тодорхойлох (requirements)

Төслөө сонгосны дараа **юу хийхийг** тодорхой бич. Жишээ (Task Manager):

### Хэрэглэгчийн түүх (user stories)
```
- Хэрэглэгч бүртгүүлж, нэвтэрч чадна.
- Нэвтэрсэн хэрэглэгч даалгавар үүсгэж чадна.
- Хэрэглэгч өөрийн даалгаврын жагсаалтыг харна.
- Хэрэглэгч даалгаврыг засаж, устгаж чадна.
- Хэрэглэгч даалгаврыг "дууссан" болгож чадна.
- Хэрэглэгч зөвхөн өөрийн даалгавартай ажиллана.
```

### Функциональ шаардлага
- Auth: register, login, JWT (Module 07).
- Task CRUD (Module 04).
- Ownership хяналт (Module 07-05).
- Шүүх/эрэмбэлэх (Module 04-09).

### Техникийн stack
- Backend: Node + Express + (MongoDB эсвэл PostgreSQL).
- Frontend: React + Router.
- Auth: JWT.
- TypeScript: `strict: true`, boundary input нь `unknown` → Zod parse.
- Тест: unit + integration + E2E; statements/branches/functions/lines 80%+.

---

## 4. MVP — хамгийн бага бүтээгдэхүүн

> **MVP** (Minimum Viable Product) — ажиллахад шаардлагатай **хамгийн бага** боломжуудын багц.

Эхлээд MVP-г тодорхойл, дараа нь нэмэлт:

**MVP (заавал):**
- Бүртгэл/нэвтрэлт.
- Task CRUD.
- Ownership.

**Completion gate (заавал):**
- HttpOnly cookie auth + CSRF/Origin хамгаалалт; secret/log leak байхгүй.
- Strict TypeScript typecheck, lint, build бүгд pass.
- Unit, тусдаа DB-тэй API integration, critical user-flow E2E бүгд pass; coverage 80%+.
- Keyboard/label/error state бүхий үндсэн accessibility шалгалт.
- Production smoke test + backup/restore болон rollback-ийн богино тэмдэглэл.

**Дараа нэмэх (nice-to-have):**
- Шүүх/эрэмбэлэх.
- Ангилал/шошго.
- Хугацаа (deadline).
- Хайлт.

> 🔑 Эхлээд feature MVP-г ажиллуул, дараа нь дээрх quality gate-ийг заавал хааж байж “capstone дууссан” гэж үз. Filter/tag бол optional; auth/validation/typecheck/tests/accessibility нь optional биш.

---

## 5. Scope хянах (чухал!)

Эхлэгчдийн нийтлэг алдаа: **хэт том** төсөл эхлүүлж, дуусгаж чадахгүй.

**Scope хянах зөвлөмж:**
- 🎯 MVP-д төвлөр (3-4 үндсэн боломж).
- ✂️ "Гоё байх" боломжуудыг хойшлуул.
- 📅 Хийж дуусгах хугацаа тогтоо.
- 📈 Ажиллаж эхэлсэн апп дээр аажмаар нэм.

> Дуусгасан жижиг апп = portfolio. Дуусаагүй том апп = юу ч биш. Scope-оо жижиг байлга.

---

## 6. Дараагийн алхам

Төслөө сонгож, шаардлагаа тодорхойлсны дараа:
- Module 11-02: өгөгдлийн загвар, API дизайн (төлөвлөлт).
- Module 11-03: backend бүтээх.
- Module 11-04: frontend бүтээх.
- ... дараалан.

---

## 📝 Дүгнэлт

- Capstone нь бүх сурсан ур чадварыг (CRUD, DB, auth, React, deploy) харуулна.
- **Жижиг ч дуусгасан** > том ч дуусаагүй. Scope хяна.
- Санал: Task Manager (A) эсвэл Blog (B) — тодорхой, бүрэн.
- **Шаардлага** тодорхойл: user stories, функциональ, stack.
- **MVP** (хамгийн бага)-аас эхэл, дараа нь нэмэлт.
- Эхлэгчийн алдаа: хэт том. MVP-д төвлөр, аажмаар нэм.

---

## ✅ Даалгавар

1. Capstone төслөө сонго (A-D эсвэл өөрийн санаа).
2. 5-6 user story бич (хэрэглэгч юу хийж чадах вэ).
3. Функциональ шаардлагаа жагсаа (auth, CRUD, г.м).
4. DB-ээ сонгож, strict TypeScript + test toolchain-аа бич.
5. **MVP**-гээ тодорхойл (3-4 заавал боломж) ба nice-to-have-ийг тусад нь.
6. Unit/integration/E2E ба 80% coverage acceptance matrix бич.
7. Scope бодитой эсэхийг шалга — nice-to-have-аа хасахдаа quality gate-ээ бүү хас.

---

➡️ Дараагийн хичээл: [`02-planning-design.md`](./02-planning-design.md)
