# 06 — Нарийн query ба aggregation

> Энгийн `find`-аас цааш. Бодит апп-д өгөгдлийг бүлэглэх, тооцоолох, хувиргах хэрэгтэй болдог. Aggregation pipeline бол MongoDB-ийн хүчирхэг хэрэгсэл.

## 🎯 Зорилго

- Нарийвчилсан query техникүүд
- Aggregation pipeline ойлгох
- Бүлэглэх, тооцоолох ($group, $match, $sort)

---

## 1. Нарийн query техникүүд (Mongoose)

### Тодорхой талбар сонгох (select)

```javascript
const users = await User.find().select("name email");   // зөвхөн эдгээр
const users2 = await User.find().select("-password");    // password-г хас
```

### Хязгаарлах, эрэмбэлэх, алгасах (chaining)

```javascript
const result = await Product.find({ category: "tech" })
  .sort({ price: -1 })   // үнээр буурахаар
  .skip(10)              // эхний 10-ыг алгас
  .limit(10)             // 10 ширхэг
  .select("name price"); // эдгээр талбар
```

### Тоолох

```javascript
const count = await User.countDocuments({ isActive: true });
```

### Текст хайлт (regex)

```javascript
// Нэрэнд "bat" агуулсан (том/жижиг үсэг үл хамаарах)
const users = await User.find({ name: { $regex: "bat", $options: "i" } });
```

---

## 2. Aggregation гэж юу вэ?

**Aggregation** нь өгөгдлийг олон **үе шат (stage)**-аар дамжуулж боловсруулдаг хүчирхэг систем. Үе шат бүр өмнөхийн гаралтыг авч хувиргана — **pipeline** (дамжуулах хоолой).

> 🏭 **Зүйрлэл:** Үйлдвэрийн конвейер. Түүхий өгөгдөл орж ирээд, үе шат бүрт (шүүх → бүлэглэх → эрэмбэлэх) боловсрогдож, эцэст нь үр дүн гарна.

```javascript
const result = await Order.aggregate([
  { $match: { status: "completed" } },   // 1. шүүх
  { $group: { _id: "$userId", total: { $sum: "$amount" } } },  // 2. бүлэглэх
  { $sort: { total: -1 } },              // 3. эрэмбэлэх
]);
```

---

## 3. Гол aggregation stage-ууд

### `$match` — шүүх (find шиг)

```javascript
{ $match: { age: { $gte: 18 }, isActive: true } }
```

> Performance-ийн төлөө `$match`-ийг **эхэнд** тавь — өгөгдлийг эрт багасгана.

### `$group` — бүлэглэж тооцоолох (хамгийн чухал)

```javascript
// Ангилал бүрийн бүтээгдэхүүний тоо ба дундаж үнэ
{
  $group: {
    _id: "$category",              // юугаар бүлэглэх
    count: { $sum: 1 },           // тоолох
    avgPrice: { $avg: "$price" }, // дундаж үнэ
    maxPrice: { $max: "$price" }, // хамгийн их
    totalValue: { $sum: "$price" } // нийлбэр
  }
}
```

Тооцоолох операторууд: `$sum`, `$avg`, `$min`, `$max`, `$count`.

### `$sort`, `$limit`, `$skip`

```javascript
{ $sort: { total: -1 } }   // буурахаар
{ $limit: 5 }              // эхний 5
```

### `$project` — талбар сонгох/хувиргах

```javascript
{
  $project: {
    name: 1,
    priceWithTax: { $multiply: ["$price", 1.1] },  // тооцоолсон шинэ талбар
  }
}
```

---

## 4. Бүрэн жишээ — борлуулалтын тайлан

"Хэрэглэгч бүрийн нийт зарцуулсан дүнг тооцоолж, өндрөөр эрэмбэлж, эхний 5-ыг авах":

```javascript
const topСustomers = await Order.aggregate([
  // 1. Зөвхөн дууссан захиалга
  { $match: { status: "completed" } },

  // 2. Хэрэглэгчээр бүлэглэж, нийт дүнг тооцоолох
  {
    $group: {
      _id: "$userId",
      totalSpent: { $sum: "$amount" },
      orderCount: { $sum: 1 },
    },
  },

  // 3. Нийт дүнгээр буурахаар эрэмбэлэх
  { $sort: { totalSpent: -1 } },

  // 4. Эхний 5
  { $limit: 5 },
]);
```

Үр дүн:
```javascript
[
  { _id: "user3", totalSpent: 5000000, orderCount: 12 },
  { _id: "user1", totalSpent: 3200000, orderCount: 8 },
  // ...
]
```

> Энэ нь SQL-ийн `GROUP BY`-тэй яг ижил санаа (Module 06-д харьцуулна). Тайлан, аналитик, dashboard хийхэд зайлшгүй.

---

## 5. `$lookup` — collection хооронд нэгтгэх (JOIN)

Reference хийсэн өгөгдлийг aggregation дотор нэгтгэх (populate-ийн aggregation хувилбар):

```javascript
const result = await Order.aggregate([
  {
    $lookup: {
      from: "users",          // аль collection-той нэгтгэх
      localField: "userId",   // энэ collection-ийн талбар
      foreignField: "_id",    // нөгөө collection-ийн талбар
      as: "userInfo",         // үр дүнг хадгалах нэр
    },
  },
]);
```

> `$lookup` бол SQL-ийн JOIN-ийн MongoDB хувилбар. Нарийн тайланд хэрэгтэй.

---

## 6. Хэзээ aggregation ашиглах вэ?

- **Энгийн авах/шүүх** → `find` хангалттай.
- **Бүлэглэх, тооцоолох, тайлан** → aggregation.
- **Олон үе шатын хувиргалт** → aggregation pipeline.

> Aggregation эхэндээ төвөгтэй санагдана. Гол нь: **pipeline = үе шатуудын дараалал**, өгөгдөл шат дамжин боловсрогдоно. `$match` (шүүх) → `$group` (бүлэглэх) → `$sort` (эрэмбэлэх) гэсэн үндсэн загварыг тогтоо.

---

## 📝 Дүгнэлт

- Нарийн query: `select`, `sort`, `skip`, `limit`, `countDocuments`, `$regex`.
- **Aggregation** = өгөгдлийг үе шат (pipeline)-аар боловсруулах.
- Гол stage: **`$match`** (шүүх), **`$group`** (бүлэглэж тооцоолох), `$sort`, `$limit`, `$project`.
- `$group`-д `$sum`, `$avg`, `$min`, `$max`.
- **`$lookup`** = collection хооронд JOIN.
- Тайлан, аналитик, бүлэглэлд aggregation; энгийн авахад `find`.

---

## ✅ Дасгал

1. `Product` collection-д `select`, `sort`, `limit`-ийг chain-лэн "хамгийн үнэтэй 5 бүтээгдэхүүний нэр, үнэ"-г ав.
2. `$regex`-ээр нэрэнд тодорхой үг агуулсан бүтээгдэхүүн хай.
3. **Aggregation:** Ангилал бүрийн бүтээгдэхүүний тоо, дундаж үнийг тооцоол (`$group`).
4. **Aggregation:** Зөвхөн нөөцтэй бүтээгдэхүүнийг (`$match`) ангиллаар бүлэглэж, нийт үнийг тооцоолоод, өндрөөр эрэмбэл.
5. Бод: aggregation pipeline-ийн дараалал (`$match` эхэнд) яагаад чухал вэ?

---

➡️ Дараагийн хичээл: [`07-indexing-performance.md`](./07-indexing-performance.md)
