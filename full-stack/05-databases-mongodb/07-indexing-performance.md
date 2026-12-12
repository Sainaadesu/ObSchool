# 07 — Index ба гүйцэтгэл

> Нэг хэрэгтэй баримтыг олохын тулд хэдийг уншиж байгаагаа ажиглая. **Index** нь зарим query-ийн унших ажлыг багасгаж чадна; ашиг нь query, өгөгдлийн тархалт, эрэмбэ ба бичилтийн зардлаас хамаарна.

## 🎯 Зорилго

- Index гэж юу вэ, яагаад хурдасгадгийг ойлгох
- Mongoose-д index үүсгэх
- Index-ийн ашиг/зардлыг selectivity ба executionStats-тай холбох

---

## 1. Асуудал — индексгүй хайлт удаан

**Нэмэлт тайлбар — зохиосон жижиг өгөгдөл.** Сургалтын сангийн 20 хэрэглэгчээс 19 нь идэвхтэй (`isActive: true`), зөвхөн нэг нь идэвхгүй (`false`) байг. Бүгдийг нь авах биш, тэр нэг идэвхгүй хүний нэрийг олох хэрэгтэй. Хүсэлтэд туслах index сонгогдоогүй бол баримтуудыг шалгаж тохирохыг нь ялгана; ийм төлөвлөгөөг `COLLSCAN` буюу collection scan гэнэ. Олон баримтаас маш цөөнг олох хүсэлтэд энэ нь хэрэггүй уншилт их үүсгэж болно.

Номын индексээс нэг үг орсон хуудсыг олохтой төстэй. Гэхдээ номын бараг бүх хуудсыг унших шаардлагатай бол индексээр хуудсыг нэг нэгээр нь хайх давуу тал багасна. Өгөгдлийн санд ч «index байна» гэдгээс өмнө **ямар хэсгийг буцаах хэрэгтэй вэ?** гэдгийг асууна.

---

## 2. Index гэж юу вэ?

Эдгээр 20 баримтын `isActive` талбарт index байгуулбал `false` утгатай баримтад хүрэх entry ба `true` утгатай баримтуудын entry-үүдийг тусдаа бүтэц дотор хайж болно. **Index** нь хайлт/эрэмбэд туслах нэмэлт өгөгдлийн бүтэц; MongoDB-ийн ердийн index-үүд B-tree ашигладаг. Index entry олох, шаардлагатай бол эх баримтыг унших гэсэн ажил хэвээр бий.

Манай жишээний хүссэн үр дүнг эхлээд DB-гүйгээр тооцоолж болно:

| Query | Нийт 20-оос тохирох баримт | Ямар ялгаа байна вэ? |
|---|---:|---|
| `{ isActive: false }` |1|Нийт өгөгдлийн цөөн хэсгийг хүсэж байна.|
| `{ isActive: true }` |19|Бараг бүх баримтыг хүсэж байна.|

Эдгээр нь өгсөн өгөгдлөөс бодсон **үр дүнгийн тоо**, ажиллуулсан MongoDB-ийн хурд эсвэл index-ийн алхмын тоо биш. Index ашиглахад яг хэдэн key/document шалгах, хэр удахыг plan ба хэмжилтээс харна. «Нэг сая мөрийг 20 алхамд олно» гэсэн тогтмол амлалт өгөхгүй.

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

> `find({ category: "tech" }).sort({ price: -1 })` хүсэлтэд энэ compound index шүүлт/эрэмбэд тусалж болох нэр дэвшигч. Бодитоор сонгосон plan, шалгасан key/document ба үр дүнг харж ашигтай эсэхийг шийднэ.

---

## 4. Ямар талбарт index хийх вэ?

Unique email зэрэг өгөгдлийн дүрэмд unique index хэрэгтэй. Performance-ийн index-ийг харин бодит query-гээс сонго: байнга хайдаг/эрэмбэлдэг талбарууд, хамт хэрэглэдэг нөхцөл, буцаах мөрийн хэмжээ, бичилтийн ачааллыг харгалзана. Reference талбар байгаа нь тэр талбараар query хийдэг гэсэн автомат баталгаа биш.

Манай `isActive` ердөө хоёр өөр утгатай. Үүнийг талбарын **cardinality** буюу өөр утгын тоо гэдэг. Гэвч `false` хайхад 1/20, `true` хайхад 19/20 таарна. Query нийт өгөгдлийн ямар хэсгийг сонгож байгааг **selectivity**-тэй холбож ярьдаг: харьцангуй цөөн мөр сонгосон query нь өндөр selectivity-тэй. Тиймээс «boolean index хэрэггүй» гэсэн нэг дүрэм хоёр query-г ялгаж чадахгүй. [MongoDB — Selectivity with many common values](https://www.mongodb.com/docs/manual/tutorial/create-queries-that-ensure-selectivity/) — 2026-11-12-нд нээв.

Ховор query-д нэмсэн index-ийн хадгалах/бичих зардал ашигтайгаа харьцуулахад их байж болно. Талбарын төрөл эсвэл утгын тоогоор нь ганцааранг нь шийдэхгүй; хэрэгцээтэй query-ийн хэмжилтээр үндэслэнэ.

---

## 5. Index-ийн зардал (trade-off)

Index үнэгүй биш:

| Давуу | Сул |
|-------|-----|
| Query-д тохирвол унших key/document-ийн ажил багасч болно | Нэмэлт диск, санах ойн зардалтай |
| Тохирох index эрэмбэд тусалж болно | Insert/update/delete үед холбогдох index-ийг арчилна |

Ашигтай index ч үнэгүй биш. Тухайн workload-ийн уншилт, бичилт, storage-ийн хэрэгцээг харьцуулна. «Уншилт олон» гэдэг нь ямар ч index ашигтай гэсэн үг биш.

---

## 6. Query гүйцэтгэлийг шинжлэх — `explain`

Query хэрхэн ажиллаж байгааг шалгах:

```javascript
const result = await User.find({ email: "bat@mail.com" }).explain("executionStats");
```

`COLLSCAN` нь collection scan; index байсан ч planner түүнийг сонгоогүй байж болно. `IXSCAN` нь index scan; өөрөө «хурдан» гэсэн хэмжилт биш. Plan-ийн stage нь `FETCH` зэрэг өөр stage-ийн дотор үүрлэж болно; top-level stage-ийн нэрийг ганцааранг нь уншихгүй.

`executionStats`-аас дараах талбарыг query-ийн үр дүнтэй нь хамт унш:

| Талбар | Юуг тоолох вэ? |
|---|---|
| `nReturned` | Client-д буцаасан баримтын тоо |
| `totalDocsExamined` | Төлөвлөгөөний шалгасан баримтын тоо |
| `totalKeysExamined` | Шалгасан index entry-ийн тоо |
| `executionTimeMillis` | Энэ explain ажиллуулалтын хугацаа; ганц жижиг run-ийн тоо бүх ачааллыг төлөөлөхгүй |

Ижил filter/projection/limit, ижил өгөгдөл дээр ижил үр дүн буцаж байж before/after харьцуулалт утгатай. Бага collection-д хугацаа 0ms гарч болох тул зөвхөн түүнд тулгуурлан «хэд дахин хурдсан» гэж дүгнэхгүй. [MongoDB — Interpret explain plan results](https://www.mongodb.com/docs/manual/tutorial/analyze-query-plan/) — 2026-11-12-нд нээв.

### Ажилласан загвар: хоёр query-г нэг өгөгдөл дээр харьцуулах

Дараах нь **зөвхөн өөрийн тусгаарласан local сургалтын DB** дээр ажиллуулах `mongosh` жишээ. Одоо ажиллаж байгаа үндсэн/production санг цэвэрлэхгүй. Бэлтгэлгүй бол Module 05-02-ын орчноо эхлээд тулга; шинэ DB install хийх шаардлага энэ текстээс автоматаар үүсэхгүй. Collection-ийн нэр шинэ ObjectId агуулж байгаа тул өмнөх collection-ийг дарж бичихгүй.

```javascript
const lab = db.getSiblingDB("course_index_practice");
const collectionName = `users_${new ObjectId().toHexString()}`;
const users = lab.getCollection(collectionName);
const demoUsers = Array.from({ length: 20 }, (_, index) => ({
  name: `Learner ${index + 1}`,
  isActive: index < 19,
}));
await users.insertMany(demoUsers);

const before = await users.find({ isActive: false })
  .hint({ $natural: 1 }).explain("executionStats");
await users.createIndex({ isActive: 1 }, { name: "active_demo" });
const rareAfter = await users.find({ isActive: false })
  .hint("active_demo").explain("executionStats");
const commonAfter = await users.find({ isActive: true })
  .hint("active_demo").explain("executionStats");

console.table([before, rareAfter, commonAfter].map((plan) => ({
  returned: plan.executionStats.nReturned,
  docs: plan.executionStats.totalDocsExamined,
  keys: plan.executionStats.totalKeysExamined,
  ms: plan.executionStats.executionTimeMillis,
})));
```

Эхний хоёр мөр нь **ижил false query**-ийн collection scan ба index scan-ийг харьцуулна. Гурав дахь нь true query учраас performance-ийн шударга before/after биш;19 мөр буцаах өөр ажил гэдгийг харуулах нэмэлт харьцуулалт. `hint` нь энэ туршилтад plan-ийг зориуд сонгуулсан. Дараа нь ижил query-үүдийг `hint`-гүй explain хийгээд planner өөрөө юу сонгосныг хар; production кодод хэмжилтгүйгээр `hint` хуулж тавихгүй.

Энэ 20 хүний fixture-д false query1, true query19 мөр буцаах ёстой. Харин key/document-ийн яг тоо, plan-ийн бүтэц, хугацааг урьдчилж зохиож өгөөгүй: өөрийн MongoDB хувилбар, бодит гаралтаар бөглөнө. Index ашигласан ховор query-д ч barimt буцаах ажил бий; өргөн query-д олон entry болон олон баримт унших шаардлага хэвээр үлдэж болно.

---

## 7. Performance-ийн ерөнхий зөвлөмж

- 🎯 Түгээмэл query-ийн filter/sort ба explain-д үндэслэн **index** сонго.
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
- `COLLSCAN`/`IXSCAN` нь төлөвлөгөөний ажил; хурдыг баталсан шошго биш. `nReturned`, шалгасан key/document, хугацаа, ижил үр дүнг хамт харьцуул.
- Mongoose: `index: true`, `unique: true`, эсвэл `schema.index({ field: 1 })`.
- **Compound index** — олон талбарын хослолд.
- Cardinality нь өөр утгын тоо; selectivity нь query-д таарах хэсэгтэй холбоотой. Boolean талбар ч хазайлттай тархалттай бол зарим query-д хэрэгтэй index байж болно.
- Зардал: диск + бичилт удаашрах. Тиймээс зөвхөн хэрэгтэйд.
- `explain`-ээр шалга; `select`, pagination, `lean()`-ээр хурдасга.

---

## ✅ Дасгал

1. `User` schema-д `email`-д unique index, `name`-д энгийн index нэм.
2. `Product`-д `category` + `price` compound index үүсгэ.
3. Дээрх тусгаарласан fixture дээр `nReturned`, `totalDocsExamined`, `totalKeysExamined`, `executionTimeMillis`-ийг тэмдэглэ. Ижил query-ийн үр дүн хэвээр үү гэдгийг эхэлж батлаад plan-ийн ялгааг тайлбарла.
4. `lean()`-тэй ба `lean()`-гүй query-г харьцуул.
5. **Бие даасан өөрчилсөн кейс:** шинэ collection-д 30 зохиомол ажил үүсгэ;15 нь `done: true`,15 нь `false`. Өмнөх 19:1 тархалттай case-ээс selectivity нь яаж өөрчлөгдөхийг таа. `done`-оор шүүх хоёр query, дараа нь `ownerId` ба `done`-ийг хамт шүүх шинэ шаардлагад index-ийг яаж үнэлэх төлөвлөгөө гарга. Нэг universal зөв index амлахгүй; query/өгөгдөл, ижил үр дүн, examined/returned тоо, бичилтийн зардлаа тайлбарласан байх нь шалгуур. Шинэ index-ийн шийдлийг энд өгөөгүй.

Бэлтгэлийн шалгалт, 2026-11-12: 20 баримтын fixture-ийн 19/1 тоог Node v24.13.1 дээр assertions-аар шалгасан. MongoDB/mongosh server энэ засварт ажиллуулаагүй; дээрх explain гаралт, хугацаа, planner-ийн сонголт **local DB дээр шалгах үлдсэн хүрээ**. Албан ёсны эхийн selectivity/executionStats тайлбарыг одоо нээж тулгасан; зохиомол DB хэмжилт тайлагнаагүй.

---

➡️ Дараагийн хичээл: [`08-connect-api-db.md`](./08-connect-api-db.md)
