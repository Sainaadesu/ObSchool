# 02 — Төлөвлөлт: өгөгдлийн загвар, API дизайн

> Код бичихээсээ өмнө **төлөвлө**. Өгөгдлийн загвар, API endpoint, дэлгэцийн бүтцийг урьдчилан зурвал, хөгжүүлэлт хурдан, цэгцтэй болно.

## 🎯 Зорилго

- Өгөгдлийн загвар (data model) зохиох
- API endpoint төлөвлөх
- Дэлгэц/хуудсыг төлөвлөх

> Энэ хичээлд Task Manager төслийг жишээ болгон төлөвлөнө. Өөрийн төсөлдөө ижил аргаар хий.

---

## 1. Яагаад эхлээд төлөвлөх вэ?

Шууд код бичиж эхлэх нь сонирхолтой ч, төлөвлөгөөгүй бол:
- 🔄 Дунд замдаа өгөгдлийн бүтцээ өөрчилж, олон код дахин бичнэ.
- 🤔 "Энэ endpoint юу буцаах ёстой билээ?" гэж эргэлзэнэ.
- 🏗️ Бүтэцгүй, эмх замбараагүй болно.

> 🔑 "Хэдэн цаг төлөвлөвөл хэдэн өдөр хэмнэнэ." Эхлээд зурж, дараа нь барь.

---

## 2. Өгөгдлийн загвар (data model)

Аппд ямар "юмс" (entity) байх, тэдгээр хэрхэн холбогдохыг тодорхойл (Module 05-05, 06-01).

### Task Manager-ийн entity-үүд

```
User (хэрэглэгч)
  - id
  - name
  - email (unique)
  - password (hashed)
  - createdAt

Task (даалгавар)
  - id
  - title
  - description
  - status: "todo" | "in-progress" | "done"
  - priority: "low" | "medium" | "high"
  - owner → User (хэн үүсгэсэн)
  - createdAt
  - dueDate (optional)
```

### Хамаарал

```
User (1) ──────< (олон) Task
```

Нэг хэрэглэгч олон даалгавартай (one-to-many, Module 06-01). Task-д `owner` нь User руу заана (reference, Module 05-05 / foreign key, Module 06-05).

---

## 3. Schema бичих (DB-ээс хамаарч)

### MongoDB (Mongoose — Module 05-04)

```javascript
const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 5000, default: "" },
  status: { type: String, enum: ["todo", "in-progress", "done"], default: "todo" },
  priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  dueDate: Date,
}, { timestamps: true });

taskSchema.index({ owner: 1, createdAt: -1, _id: -1 });
```

### PostgreSQL (Prisma — Module 06-07)

```prisma
model Task {
  id          Int      @id @default(autoincrement())
  title       String
  description String?
  status      String   @default("todo")
  priority    String   @default("medium")
  owner       User     @relation(fields: [ownerId], references: [id])
  ownerId     Int
  dueDate     DateTime?
  createdAt   DateTime @default(now())
}
```

> Аль DB сонгохоо Module 06-08-ийн зарчмаар шийд. Task Manager-т аль аль нь тохирно — танил байгаагаа сонго.

---

## 4. API endpoint төлөвлөх

RESTful endpoint-уудаа жагсаа (Module 04-02):

### Auth (Module 07)
```
POST   /api/auth/register    Бүртгүүлэх
POST   /api/auth/login       Нэвтрэх
POST   /api/auth/logout      HttpOnly cookie цэвэрлэх
GET    /api/auth/me          Өөрийн профайл (protected)
```

### Tasks (Module 04, protected)
```
GET    /api/tasks            Өөрийн бүх даалгавар (шүүх/эрэмбэлэх query-тэй)
GET    /api/tasks/:id        Нэг даалгавар
POST   /api/tasks            Шинэ даалгавар үүсгэх
PATCH  /api/tasks/:id        Даалгаврын зөвшөөрсөн талбаруудыг хэсэгчлэн шинэчлэх
DELETE /api/tasks/:id        Даалгавар устгах
```

Бүх `/api/tasks/*` нь **protected** (Module 07-05) — серверийн `HttpOnly` cookie дахь богино наст token шаардана. Browser JavaScript token хадгалахгүй. Task query бүр нэвтэрсэн хэрэглэгчийн owner id-гаар scope хийгдэнэ.

---

## 5. API хариуны бүтэц төлөвлөх

Тогтвортой хариуны хэлбэр (Module 04-02):

```javascript
// Нэг task
{ "id": "...", "title": "Жишээ", "status": "todo", "priority": "medium" }

// Жагсаалт (pagination-тай)
{
  "data": [],
  "pagination": { "page": 1, "total": 25, "totalPages": 3 }
}

// Алдаа
{ "error": "Даалгавар олдсонгүй" }
```

`POST/PATCH` body, `:id`, pagination/filter query бүр Zod schema-тай байна. Client-ийн `owner`, `role`, unknown field-ийг `.strict()`-ээр хүлээж авахгүй. Энэ төсөл partial update хийдэг тул бүх хичээлд `PATCH /api/tasks/:id` гэсэн нэг contract хэрэглэнэ.

---

## 6. Дэлгэц/хуудас төлөвлөх (frontend)

Ямар хуудас байх, хоорондоо хэрхэн холбогдохыг зур (Module 08-06):

```
/ (нүүр)                    → Танилцуулга эсвэл dashboard руу
/register                   → Бүртгүүлэх
/login                      → Нэвтрэх
/dashboard (protected)      → Даалгаврын жагсаалт
/tasks/new (protected)      → Шинэ даалгавар
/tasks/:id (protected)      → Даалгаврын дэлгэрэнгүй/засах
```

### Компонент бүтэц

```
App
├── Navbar (нэвтэрсэн эсэхээс хамаарна)
├── Routes
│   ├── Home
│   ├── Login
│   ├── Register
│   └── ProtectedRoute
│       ├── Dashboard
│       │   └── TaskList → TaskItem
│       └── TaskForm
```

---

## 7. Wireframe — энгийн зураг

Дэлгэц бүрийн бүдүүвчийг (хаана юу байх) цаасан дээр эсвэл хэрэгслээр зур:

```
┌─────────────────────────────┐
│ Navbar    [Tasks] [Гарах]   │
├─────────────────────────────┤
│  Миний даалгаврууд          │
│  [+ Шинэ даалгавар]         │
│                             │
│  ┌─────────────────────┐    │
│  │ ☐ Даалгавар 1  [✏️][🗑️]│  │
│  │ ☑ Даалгавар 2  [✏️][🗑️]│  │
│  └─────────────────────┘    │
└─────────────────────────────┘
```

> Wireframe нарийн байх шаардлагагүй — зүгээр "хаана юу байх"-ыг тодорхойлоход хангалттай. Figma, цаас, эсвэл зүгээр тэмдэглэл.

---

## 8. Хөгжүүлэлтийн дараалал төлөвлөх

Юунаас эхлэхээ төлөвлө (Module 11-03-аас эхэлнэ):

```
1. Backend суурь (Express, DB холболт)
2. User model + auth (register, login)
3. Task model + CRUD API
4. Protected routes (ownership)
5. Frontend суурь (Vite, Router)
6. Auth хуудас + Context
7. Task UI (жагсаалт, форм)
8. Frontend-backend холбох
9. Тест, сайжруулах
10. Deploy
```

> 🔑 **Backend-аас эхэл** (чиний хүчирхэгжсэн тал) — API бэлэн болсны дараа frontend холбоход амар. Доороос дээш (Module ROADMAP-ийн философи).

---

## 📝 Дүгнэлт

- Код бичихээсээ **өмнө төлөвлө** (цаг хэмнэнэ).
- **Өгөгдлийн загвар:** entity-үүд (User, Task), хамаарал (one-to-many).
- **Schema** бич (Mongoose эсвэл Prisma).
- **API endpoint** жагсаа (RESTful, auth/tasks, protected).
- **Хариуны бүтэц** тогтвортой төлөвлө.
- **Хуудас/компонент** төлөвлө (Router, ProtectedRoute).
- **Wireframe** — энгийн бүдүүвч.
- **Хөгжүүлэлтийн дараалал:** backend-аас эхэл.

---

## ✅ Даалгавар

1. Төслийнхөө entity-үүдийг (3-аас доошгүй) тодорхойл, талбартай нь.
2. Хамаарлуудыг зур (one-to-many г.м).
3. Schema бич (Mongoose эсвэл Prisma).
4. API endpoint-уудаа бүрэн жагсаа (метод + зам + protected эсэх).
5. Хуудас/route-уудаа төлөвлө.
6. Энгийн wireframe зур (гол хуудаснуудын).
7. Хөгжүүлэлтийн дарааллаа бич.

---

➡️ Дараагийн хичээл: [`03-backend-build.md`](./03-backend-build.md)
