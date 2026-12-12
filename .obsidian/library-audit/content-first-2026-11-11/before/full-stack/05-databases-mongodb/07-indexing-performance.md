# 07 — Index ба гүйцэтгэл

> Өгөгдөл олшрох тусам query удаашрах эрсдэлтэй. **Index** нь хайлтыг хэдэн зуу/мянга дахин хурдасгана. Энэ нь production database-ийн чухал ойлголт.

## 🎯 Зорилго

- Index гэж юу вэ, яагаад хурдасгадгийг ойлгох
- Mongoose-д index үүсгэх
- Performance-ийн суурь зөвлөмж

---

## 1. Асуудал — индексгүй хайлт удаан

1 сая хэрэглэгчтэй collection-д `db.users.find({ email: "bat@mail.com" })` хийвэл MongoDB **бүх 1 сая баримтыг нэг нэгээр шалгана** (collection scan). Маш удаан.

> 📚 **Зүйрлэл:** 1000 хуудас номноос тодорхой үг хайхад — нэг нэг хуудсыг харах уу (индексгүй), эсвэл номын ард байгаа **индексээс** (тайлбар) шууд хуудсын дугаар олох уу (индекстэй)? Индекс нь маш хурдан.

---

## 2. Index гэж юу вэ?

**Index** бол тодорхой талбараар хайхад зориулсан тусгай өгөгдлийн бүтэц (B-tree). Энэ нь "тэр талбарын утга → баримтын байршил" гэсэн эрэмбэлэгдсэн жагсаалт хадгалдаг.

Index байвал MongoDB бүх баримтыг шалгахгүй, индексээс **шууд** олно.

```
Индексгүй:  1,000,000 баримт шалгана  →  удаан
Индекстэй:  ~20 алхамд олно           →  хурдан
```

---

## 3. Index үүсгэх

### Mongoose schema-д

```javascript
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    unique: true,   // unique нь автоматаар index үүсгэнэ
  },
  name: {
    type: String,
    index: true,    // энгийн index
  },
});

// Эсвэл тусдаа:
userSchema.index({ name: 1 });        // нэрээр өсөхөөр index
userSchema.index({ age: -1 });        // насаар буурахаар
```

> `unique: true` нь Mongoose validator биш; MongoDB unique index үүсгэх тохиргоо. Давхардвал `ValidationError` биш, ихэвчлэн duplicate key (`code: 11000`) алдаа ирнэ.

### Compound index (олон талбар)

Хэд хэдэн талбараар хамт хайдаг бол:

```javascript
// category + price хослолоор хайхад
productSchema.index({ category: 1, price: -1 });
```

> Жишээ: `find({ category: "tech" }).sort({ price: -1 })` query нь энэ compound index-ийг ашиглаж хурдан ажиллана.

---

## 4. Ямар талбарт index хийх вэ?

**Index хий:**
- ✅ Байнга **хайдаг** талбар (`email`, `username`).
- ✅ Байнга **эрэмбэлдэг** талбар (`createdAt`).
- ✅ **unique** байх ёстой талбар (`email`).
- ✅ Reference талбар (`author`, `userId`).

**Index хийх шаардлагагүй:**
- ❌ Ховор хайдаг талбар.
- ❌ Цөөн утгатай талбар (жнь: `isActive` — зөвхөн true/false).

---

## 5. Index-ийн зардал (trade-off)

Index үнэгүй биш:

| Давуу | Сул |
|-------|-----|
| ✅ Хайлт маш хурдан | ❌ Нэмэлт диск зай эзэлнэ |
| ✅ Эрэмбэ хурдан | ❌ Бичих (insert/update) бага зэрэг удаашрана |

> Бичих бүрд index-ийг шинэчлэх ёстой тул бичилт бага зэрэг удаашрана. Тиймээс **хэрэгтэй талбарт л** index хий, бүгдэд биш. Унших нь бичихээс олон бол index ашигтай (ихэнх апп ийм).

---

## 6. Query гүйцэтгэлийг шинжлэх — `explain`

Query хэрхэн ажиллаж байгааг шалгах:

```javascript
const result = await User.find({ email: "bat@mail.com" }).explain("executionStats");
```

Үр дүнд:
- `COLLSCAN` — бүх collection шалгасан (index байхгүй, **удаан**).
- `IXSCAN` — index ашигласан (**хурдан**).

> Production-д удаан query олвол `explain`-ээр шалгаж, шаардлагатай index нэмнэ.

---

## 7. Performance-ийн ерөнхий зөвлөмж

- 🎯 Байнга хайдаг талбарт **index** хий.
- 📊 Зөвхөн **хэрэгтэй талбарыг** буцаа (`select`) — сүлжээ, санах ой хэмнэнэ.
- 📄 Том өгөгдлийг **pagination**-аар хэсэгчил (`limit`, `skip`).
- 🔍 Aggregation-д `$match`-ийг **эхэнд** тавь.
- ⚡ `lean()` ашиглах — зөвхөн унших үед энгийн объект буцааж хурдасгана:
  ```javascript
  const users = await User.find().lean();  // Mongoose document биш, цэвэр объект
  ```
- 🚫 Давтагдсан query-г кэшлэх (Redis — дэвшилтэт).

---

## 📝 Дүгнэлт

- **Index** = хайлтыг хурдасгах тусгай бүтэц (номын индекстэй адил).
- Индексгүй → бүх баримт шалгана (`COLLSCAN`, удаан). Индекстэй → шууд олно (`IXSCAN`).
- Mongoose: `index: true`, `unique: true`, эсвэл `schema.index({ field: 1 })`.
- **Compound index** — олон талбарын хослолд.
- Байнга хайх/эрэмбэлэх/unique талбарт index хий; цөөн утгатай талбарт битгий.
- Зардал: диск + бичилт удаашрах. Тиймээс зөвхөн хэрэгтэйд.
- `explain`-ээр шалга; `select`, pagination, `lean()`-ээр хурдасга.

---

## ✅ Дасгал

1. `User` schema-д `email`-д unique index, `name`-д энгийн index нэм.
2. `Product`-д `category` + `price` compound index үүсгэ.
3. `explain("executionStats")`-ээр нэг query-г index-тэй ба индексгүй үед ажиллуулж, `COLLSCAN` vs `IXSCAN`-ийг хар.
4. `lean()`-тэй ба `lean()`-гүй query-г харьцуул.
5. Бод: яагаад `isActive` (true/false) талбарт index хийх нь үр ашиггүй вэ?

---

➡️ Дараагийн хичээл: [`08-connect-api-db.md`](./08-connect-api-db.md)
