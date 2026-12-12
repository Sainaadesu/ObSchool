# 05 — Бүрэн CRUD API бүтээх

> Энэ бол модулийн оргил хичээл. Бүх сурсныг нэгтгэн, **бодит, бүрэн ажилладаг** REST API-г эхнээс нь дуустал бүтээнэ. Энэ нь backend инженерийн өдөр тутмын ажил.

## 🎯 Зорилго

- Бүрэн CRUD (Create, Read, Update, Delete) API бүтээх
- Бүх HTTP метод + зөв status code хэрэглэх
- REST зарчмыг практикт хэрэгжүүлэх

---

## 1. Юу бүтээх вэ?

**Тэмдэглэлийн (notes) REST API.** Бүрэн CRUD:

| Метод | Endpoint | Үйлдэл | Status |
|-------|----------|--------|--------|
| GET | `/notes` | Бүх тэмдэглэл авах | 200 |
| GET | `/notes/:id` | Нэг тэмдэглэл авах | 200 / 404 |
| POST | `/notes` | Шинэ тэмдэглэл үүсгэх | 201 / 400 |
| PUT | `/notes/:id` | Тэмдэглэл шинэчлэх | 200 / 404 |
| DELETE | `/notes/:id` | Тэмдэглэл устгах | 204 / 404 |

> Энэ хичээлд өгөгдлийг **санах ойд** (массивт) хадгална. Module 05/06-д үүнийг **өгөгдлийн сан**-аар солино. Одоо API логикт төвлөрье.

---

## 2. Суурь тохиргоо

```javascript
// server.js
import express from "express";

const app = express();
const PORT = 3000;

app.use(express.json());  // JSON body уншигч

// Санах ойд хадгалах "өгөгдлийн сан" (түр)
let notes = [
  { id: 1, title: "Эхний тэмдэглэл", content: "Агуулга 1" },
  { id: 2, title: "Хоёр дахь", content: "Агуулга 2" },
];

// ... route-ууд энд орно ...

app.listen(PORT, () => console.log(`http://localhost:${PORT}`));
```

---

## 3. READ — бүх тэмдэглэл (GET /notes)

```javascript
app.get("/notes", (req, res) => {
  res.status(200).json(notes);
});
```

Энгийн — бүх тэмдэглэлийг JSON-оор буцаана. Туршилт: browser-т `http://localhost:3000/notes`.

---

## 4. READ — нэг тэмдэглэл (GET /notes/:id)

```javascript
app.get("/notes/:id", (req, res) => {
  const id = Number(req.params.id);          // текст → тоо
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "ID эерэг бүхэл тоо байх ёстой" });
  }
  const note = notes.find((n) => n.id === id);  // Module 01-ийн find!

  if (!note) {
    return res.status(404).json({ error: "Тэмдэглэл олдсонгүй" });
  }

  res.status(200).json(note);
});
```

**Гол санаанууд:**
- `Number(req.params.id)` — path param текст тул тоо болгоно.
- `notes.find(...)` — Module 01-05-ийн массив метод энд хэрэгтэй болж байна!
- Олдохгүй бол **404** буцаана (`return`-ээр зогсооно).

---

## 5. CREATE — шинэ тэмдэглэл (POST /notes)

```javascript
app.post("/notes", (req, res) => {
  const { title, content } = req.body ?? {};  // body байхгүй үед ч crash хийхгүй

  // Энгийн шалгалт (Module 04-06-д сайжруулна)
  if (!title || !content) {
    return res.status(400).json({ error: "title ба content шаардлагатай" });
  }

  const newNote = {
    id: notes.reduce((maxId, note) => Math.max(maxId, note.id), 0) + 1,
    title,
    content,
  };

  notes = [...notes, newNote];
  res.location(`/notes/${newNote.id}`).status(201).json(newNote);
});
```

**Гол санаанууд:**
- `req.body`-аас өгөгдөл авна (`express.json()` хэрэгтэй!).
- Дутуу бол **400 Bad Request**.
- Шинээр үүсгээд **201 Created** + үүссэн объектыг буцаана.

Туршилт (Postman/curl):
```bash
curl -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"Шинэ","content":"Тест"}'
```

---

## 6. UPDATE — шинэчлэх (PUT /notes/:id)

```javascript
app.put("/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "ID эерэг бүхэл тоо байх ёстой" });
  }
  const { title, content } = req.body ?? {};

  const note = notes.find((n) => n.id === id);
  if (!note) {
    return res.status(404).json({ error: "Тэмдэглэл олдсонгүй" });
  }

  if (!title || !content) {
    return res.status(400).json({ error: "title ба content шаардлагатай" });
  }

  const updatedNote = { ...note, title, content };
  notes = notes.map((item) => (item.id === id ? updatedNote : item));

  res.status(200).json(updatedNote);
});
```

**Гол санаанууд:**
- Эхлээд нөөц байгаа эсэхийг шалгана (404).
- Дараа нь өгөгдөл зөв эсэхийг (400).
- Олдвол утгуудыг шинэчилнэ.

---

## 7. DELETE — устгах (DELETE /notes/:id)

```javascript
app.delete("/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "ID эерэг бүхэл тоо байх ёстой" });
  }
  const index = notes.findIndex((n) => n.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Тэмдэглэл олдсонгүй" });
  }

  notes = notes.filter((note) => note.id !== id);
  res.status(204).end();   // 204 No Content (буцаах өгөгдөлгүй)
});
```

**Гол санаанууд:**
- `findIndex` — устгахад индекс хэрэгтэй (`-1` бол олдоогүй).
- `filter`-ээр устгах item-гүй шинэ массив үүсгэнэ; хуучин массивыг дундаас нь өөрчлөхгүй.
- **204 No Content** — амжилттай, гэхдээ буцаах юмгүй. `res.end()`.

---

## 8. Бүтэн API (нэгтгэсэн)

```javascript
import express from "express";

const app = express();
const PORT = 3000;
app.use(express.json());

let notes = [
  { id: 1, title: "Эхний", content: "Агуулга 1" },
  { id: 2, title: "Хоёр дахь", content: "Агуулга 2" },
];

// READ all
app.get("/notes", (req, res) => {
  res.status(200).json(notes);
});

// READ one
app.get("/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1)
    return res.status(400).json({ error: "ID эерэг бүхэл тоо байх ёстой" });
  const note = notes.find((n) => n.id === id);
  if (!note) return res.status(404).json({ error: "Олдсонгүй" });
  res.status(200).json(note);
});

// CREATE
app.post("/notes", (req, res) => {
  const { title, content } = req.body ?? {};
  if (!title || !content)
    return res.status(400).json({ error: "title, content шаардлагатай" });
  const newNote = {
    id: notes.reduce((maxId, note) => Math.max(maxId, note.id), 0) + 1,
    title,
    content,
  };
  notes = [...notes, newNote];
  res.location(`/notes/${newNote.id}`).status(201).json(newNote);
});

// UPDATE
app.put("/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1)
    return res.status(400).json({ error: "ID эерэг бүхэл тоо байх ёстой" });
  const { title, content } = req.body ?? {};
  const note = notes.find((n) => n.id === id);
  if (!note) return res.status(404).json({ error: "Олдсонгүй" });
  if (!title || !content)
    return res.status(400).json({ error: "title, content шаардлагатай" });
  const updatedNote = { ...note, title, content };
  notes = notes.map((item) => (item.id === id ? updatedNote : item));
  res.status(200).json(updatedNote);
});

// DELETE
app.delete("/notes/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1)
    return res.status(400).json({ error: "ID эерэг бүхэл тоо байх ёстой" });
  const index = notes.findIndex((n) => n.id === id);
  if (index === -1) return res.status(404).json({ error: "Олдсонгүй" });
  notes = notes.filter((note) => note.id !== id);
  res.status(204).end();
});

app.listen(PORT, () => console.log(`http://localhost:${PORT}`));
```

**~50 мөр кодоор бүрэн ажилладаг REST API!** 🎉

---

## 9. Бүх endpoint-ийг туршиж үзэх

```bash
# Бүгдийг авах
curl http://localhost:3000/notes

# Нэгийг авах
curl http://localhost:3000/notes/1

# Үүсгэх
curl -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"title":"Шинэ","content":"Тест"}'

# Шинэчлэх
curl -X PUT http://localhost:3000/notes/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Засав","content":"Шинэ агуулга"}'

# Устгах
curl -X DELETE http://localhost:3000/notes/1
```

> 💡 Postman ашиглавал илүү амар — метод, body-г визуалаар тохируулна. Collection үүсгэж бүх endpoint-оо хадгалж болно.

---

## 10. Юу сурав? (эргэцүүлэл)

Чи яг **backend инженерийн өдөр тутмын ажлыг** хийлээ:
- 5 endpoint, бүх CRUD үйлдэл.
- Зөв HTTP метод, зөв status code.
- Path param, body боловсруулалт.
- Алдааны үндсэн зохицуулалт (404, 400).
- Массив методууд (find, findIndex, splice) практикт.

> ⚠️ Анхаар: одоо өгөгдөл **санах ойд** байгаа тул сервер дахин эхлэхэд **алга болно**. Module 05/06-д өгөгдлийн санд хадгалж, байнга үлдээнэ. Гэхдээ **API логик яг ижил** хэвээр — зөвхөн `notes` массивыг DB query-ээр солино.

---

## 📝 Дүгнэлт

- Бүрэн CRUD API = GET (бүгд/нэг), POST, PUT, DELETE.
- `Number(req.params.id)`, `req.body` (+ `express.json()`).
- Массив методууд: `find` (авах), `findIndex` (устгах байрлал), `push`, `splice`.
- Зөв status: 200, **201** (POST), **204** (DELETE), **404** (олдсонгүй), **400** (буруу).
- Үргэлж эхлээд **байгаа эсэх** (404), дараа нь **зөв эсэх** (400) шалга.
- Санах ойн өгөгдөл сервер дахин эхлэхэд алга — DB-г дараа холбоно.

---

## ✅ Дасгал

1. Дээрх notes API-г бүрэн бичиж, бүх 5 endpoint-ийг Postman/curl-ээр турш.
2. **PATCH** endpoint нэм (`PATCH /notes/:id`) — зөвхөн өгөгдсөн талбарыг шинэчилнэ (PUT нь бүтнээр, PATCH хэсэгчлэн).
3. Тэмдэглэлд `createdAt` талбар нэм (үүсгэх үед `new Date()`).
4. `GET /notes?search=...` query нэм — гарчигт хайлт хийж шүүнэ (`filter` + `includes`).
5. **Бие даасан төсөл:** Ижил загвараар **"номын сан" (books)** CRUD API бич: title, author, year талбартай.

---

➡️ Дараагийн хичээл: [`06-request-validation.md`](./06-request-validation.md)
