# 03 — MongoDB дахь CRUD үйлдлүүд

> MongoDB-д өгөгдөл үүсгэх, унших, шинэчлэх, устгах. Эхлээд "түүхий" MongoDB синтаксийг ойлгоё — дараа нь Mongoose-аар цэвэрлэнэ.

## 🎯 Зорилго

- MongoDB-ийн CRUD командуудыг ойлгох
- Query operators (шүүлтийн оператор)
- Update operators

> Эдгээр командыг Compass-ийн shell, mongosh, эсвэл Mongoose дотроос хэрэглэж болно. Синтаксийг ойлгох нь чухал.

---

## 1. CREATE — баримт нэмэх

### Нэг баримт

```javascript
db.users.insertOne({
  name: "Bat",
  email: "bat@mail.com",
  age: 25,
});
```

`_id` автоматаар үүснэ. Үр дүнд үүссэн баримтын `_id` буцна.

### Олон баримт

```javascript
db.users.insertMany([
  { name: "Saraa", age: 24 },
  { name: "Dorj", age: 30 },
  { name: "Tuya", age: 28 },
]);
```

---

## 2. READ — баримт унших (`find`)

### Бүгдийг авах

```javascript
db.users.find()              // бүх баримт
db.users.findOne({ name: "Bat" })  // эхний тохирох нэг
```

### Нөхцөлөөр шүүх

```javascript
db.users.find({ age: 25 })           // age = 25
db.users.find({ name: "Bat" })       // name = "Bat"
```

### Query operators — харьцуулах

```javascript
db.users.find({ age: { $gt: 25 } })   // age > 25 (greater than)
db.users.find({ age: { $gte: 25 } })  // age >= 25
db.users.find({ age: { $lt: 30 } })   // age < 30
db.users.find({ age: { $lte: 30 } })  // age <= 30
db.users.find({ age: { $ne: 25 } })   // age != 25 (not equal)
db.users.find({ age: { $in: [25, 30] } })  // age нь 25 эсвэл 30
```

> Эдгээр `$` оператор бол MongoDB query-ийн зүрх. `$gt`, `$lt`, `$in` зэрэг олон бий.

### Логик операторууд

```javascript
// AND (хоёулаа)
db.users.find({ age: { $gte: 25 }, isActive: true })

// OR (аль нэг)
db.users.find({ $or: [{ age: { $lt: 20 } }, { age: { $gt: 60 } }] })
```

### Талбар сонгох (projection)

```javascript
// Зөвхөн name, email буцаах (1 = оруул); _id default-аар ордог тул тусад нь хасав
db.users.find({}, { name: 1, email: 1, _id: 0 })

// password-г хасах (0 = хас)
db.users.find({}, { password: 0 })
```

### Эрэмбэ, хязгаар (pagination)

```javascript
db.users.find().sort({ age: 1 })    // age-аар өсөхөөр (1), буурахаар (-1)
db.users.find().limit(10)            // эхний 10
db.users.find().skip(20).limit(10)   // 21-30 (pagination!)
```

> 📌 Module 04-09-ийн pagination-ийг сана — `skip` ба `limit` энд яг тэр зорилгоор.

---

## 3. UPDATE — баримт шинэчлэх

### Нэг баримт шинэчлэх

```javascript
db.users.updateOne(
  { name: "Bat" },              // аль баримт (filter)
  { $set: { age: 26 } }         // юу өөрчлөх
);
```

> `updateOne()`-ийн update document-д `$set`, `$inc` зэрэг update operator хэрэглэнэ. Бүтэн баримтыг зориуд солих бол тусдаа `replaceOne()` хэрэглэ (`_id` солигдохгүй):

```javascript
db.users.replaceOne(
  { name: "Bat" },
  { name: "Bat", email: "bat@mail.com", age: 26 }
)
```

### Update operators

```javascript
// $set — талбар тохируулах/нэмэх
db.users.updateOne({ name: "Bat" }, { $set: { city: "УБ" } })

// $inc — тоо нэмэгдүүлэх/хорогдуулах
db.users.updateOne({ name: "Bat" }, { $inc: { age: 1 } })  // age + 1

// $push — массивт нэмэх
db.users.updateOne({ name: "Bat" }, { $push: { hobbies: "зураг" } })

// $pull — массиваас хасах
db.users.updateOne({ name: "Bat" }, { $pull: { hobbies: "ном" } })

// $unset — талбар устгах
db.users.updateOne({ name: "Bat" }, { $unset: { city: "" } })
```

### Олон баримт шинэчлэх

```javascript
db.users.updateMany(
  { isActive: false },
  { $set: { status: "идэвхгүй" } }
);
```

---

## 4. DELETE — баримт устгах

```javascript
db.users.deleteOne({ name: "Bat" })       // эхний тохирохыг устгах
db.users.deleteMany({ isActive: false })  // бүх тохирохыг устгах
db.users.deleteMany({})                   // ⚠️ БҮГДИЙГ устгах (болгоомжтой!)
```

---

## 5. Бүрэн жишээ — нэг урсгал

```javascript
// 1. Үүсгэх
db.products.insertMany([
  { name: "Лаптоп", price: 1500000, category: "tech", inStock: true },
  { name: "Хулгана", price: 25000, category: "tech", inStock: true },
  { name: "Ширээ", price: 200000, category: "furniture", inStock: false },
]);

// 2. Унших — tech ангиллын, нөөцтэй, үнээр эрэмбэлсэн
db.products.find({ category: "tech", inStock: true }).sort({ price: -1 });

// 3. Шинэчлэх — Хулганы үнийг нэмэх
db.products.updateOne({ name: "Хулгана" }, { $inc: { price: 5000 } });

// 4. Устгах — нөөцгүй бүтээгдэхүүн
db.products.deleteMany({ inStock: false });
```

---

## 6. MongoDB query → API холбоо

Эдгээр CRUD команд нь Module 04-ийн API үйлдлүүдтэй яг тохирно:

| API endpoint | MongoDB |
|--------------|---------|
| `GET /products` | `db.products.find()` |
| `GET /products/:id` | `db.products.findOne({ _id })` |
| `POST /products` | `db.products.insertOne(...)` |
| `PATCH /products/:id` | `db.products.updateOne(..., { $set: ... })` |
| `PUT /products/:id` (бүтэн replacement contract) | `db.products.replaceOne(...)` |
| `DELETE /products/:id` | `db.products.deleteOne(...)` |

> 🔑 Module 04-д массивын `find`, `push`, `splice` ашигласан газар бүрийг эдгээр DB командаар солих юм. API логик ижил, зөвхөн **хадгалах давхарга** өөрчлөгдөнө. Module 05-08-д үүнийг Mongoose-ээр бодитоор хийнэ.

---

## 📝 Дүгнэлт

- **CREATE:** `insertOne`, `insertMany`.
- **READ:** `find`, `findOne`. Query operators: `$gt`, `$lt`, `$in`, `$or`. Projection, `sort`, `skip`, `limit`.
- **UPDATE:** `updateOne`, `updateMany`. Operators: `$set`, `$inc`, `$push`, `$pull`, `$unset`.
- **DELETE:** `deleteOne`, `deleteMany`.
- `updateOne`-д update operator хэрэглэнэ; бүтэн солиход `replaceOne`. `deleteMany({})` бүгдийг устгана.
- Эдгээр нь API CRUD-тэй яг тохирно (массивыг DB-ээр солино).

---

## ✅ Дасгал

Compass shell эсвэл mongosh ашиглан:

1. `books` collection-д `insertMany`-аар 5 ном нэм (title, author, year, price).
2. 2000 оноос хойш хэвлэгдсэн номуудыг ол (`$gt`).
3. Үнээр буурахаар эрэмбэлж, эхний 3-ыг ав (`sort`, `limit`).
4. Нэг номын үнийг `$inc`-ээр нэмэгдүүл.
5. Тодорхой зохиогчийн бүх номыг устга (`deleteMany`).
6. Зөвхөн title, author талбарыг буцаах query бич (`_id: 0`-г марталгүй projection хий).

---

➡️ Дараагийн хичээл: [`04-mongoose-models.md`](./04-mongoose-models.md)
