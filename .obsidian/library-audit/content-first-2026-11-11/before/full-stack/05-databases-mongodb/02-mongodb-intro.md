# 02 — MongoDB танилцуулга ба тохиргоо

> MongoDB бол хамгийн түгээмэл NoSQL document database. JSON-тэй төстэй учраас JavaScript хөгжүүлэгчдэд байгалийн. MERN-ийн "M".

## 🎯 Зорилго

- MongoDB-ийн бүтэц (database, collection, document)
- MongoDB Atlas (cloud) тохируулах
- Үндсэн ойлголтуудыг эзэмших

---

## 1. MongoDB гэж юу вэ?

**MongoDB** бол өгөгдлийг **document** хэлбэрээр (JSON-тэй маш төстэй) хадгалдаг NoSQL database. Нэр нь "humongous" (асар том)-оос гаралтай.

**Яагаад JavaScript хөгжүүлэгчид хайрладаг вэ?**
- Document нь JavaScript объекттой бараг ижил.
- Уян хатан схем — хурдан хөгжүүлэлт.
- JavaScript-тэй төстэй query синтакс.
- MERN stack-ийн нэг хэсэг.

---

## 2. MongoDB-ийн бүтэц

SQL-ийн нэр томьёотой харьцуулбал:

| SQL | MongoDB | Тайлбар |
|-----|---------|---------|
| Database | Database | Өгөгдлийн сан |
| Table | **Collection** | Баримтуудын цуглуулга |
| Row | **Document** | Нэг бичлэг (JSON-тэй төстэй) |
| Column | **Field** | Баримтын талбар |

Шатлал:
```
Database (жнь: "blog_app")
  └── Collection (жнь: "users")
        ├── Document { _id, name, email }
        ├── Document { _id, name, email }
        └── Document { ... }
```

---

## 3. Document — MongoDB-ийн зүрх

Document бол JSON-тэй төстэй (техникийн хувьд **BSON** — Binary JSON). Жишээ:

```javascript
// mongosh representation (strict JSON биш: ObjectId, ISODate constructor-той)
{
  "_id": ObjectId("507f1f77bcf86cd799439011"),
  "name": "Bat",
  "email": "bat@mail.com",
  "age": 25,
  "isActive": true,
  "hobbies": ["ном", "хөгжим"],
  "address": {
    "city": "Улаанбаатар",
    "district": "Сүхбаатар"
  },
  "createdAt": ISODate("2026-01-15T...")
}
```

**Гол онцлогууд:**
- **`_id`** — баримт бүрийн **давтагдашгүй** танигч. MongoDB автоматаар үүсгэнэ (`ObjectId`). SQL-ийн primary key-тэй адил.
- Талбарын утга нь массив, үүрлэсэн объект байж болно (SQL-д хэцүү).
- Баримт бүр **өөр бүтэцтэй** байж болно (уян хатан схем) — нэг нь `age`-тэй, нөгөө нь үгүй байж болно.

---

## 4. MongoDB-г хаана ажиллуулах вэ?

Хоёр сонголт:

### A. MongoDB Atlas (cloud)

Atlas бол MongoDB-ийн managed cloud үйлчилгээ. Тухайн үед харагдаж буй free/shared сонголт байвал суралцахад ашиглаж болно; tier, үнэ, UI өөрчлөгдөж болох тул үүсгэхийн өмнө нөхцөлийг шалга.

### B. Локал суулгах

Өөрийн компьютерт MongoDB Community Server суулгах. Илүү төвөгтэй, гэхдээ интернэтгүй ажиллана.

> Atlas нь setup хурдан; локал Community Server нь интернэтгүй сурах, cloud зардал/данснаас зайлсхийх сонголт. Аль алинд нь query ойлголт ижил.

---

## 5. MongoDB Atlas тохируулах (алхам алхмаар)

1. **Бүртгэл:** [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) → үнэгүй бүртгүүл.
2. **Cluster үүсгэх:** Database үүсгэх урсгалаас суралцахад тохирох хамгийн бага/free tier харагдаж байвал сонго → ойр region → Create. Үнэ/лимитийг баталгаажуул.
3. **Хэрэглэгч үүсгэх:** Database Access → Add New User → username, password (тэмдэглэж ав!).
4. **Сүлжээ зөвшөөрөх:** Network Access → Add IP Address → **Add Current IP Address** (ихэвчлэн нэг `/32`) сонго. Боломжтой хамгийн жижиг trusted IP/range хэрэглэ; `0.0.0.0/0` нь бүх IPv4 хаягаас оролдлого зөвшөөрдөг тул local demo-д ч default зөвлөмж биш. Түр IP entry ашиглавал expiry тохируул.
5. **Холболтын мөр (connection string) авах:** Database → Connect → "Drivers" → string-ийг хуул:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxx.mongodb.net/myDatabase
   ```
   `<username>`, `<password>`-ийг өөрийнхөөр сольж, `/myDatabase` нэр нэм. Password-д `@`, `:`, `/`, `%` зэрэг URI тэмдэгт байвал percent-encode хийнэ; Atlas-аас өгсөн driver string/зааврыг дага.

> ⚠️ Энэ холболтын мөрөнд **нууц үг** байгаа тул `.env` файлд хадгалж, GitHub-д **хэзээ ч** push хийж болохгүй (Module 07-д дэлгэрэнгүй).

---

## 6. Холболтыг туршихад — Compass

**MongoDB Compass** бол MongoDB-ийн албан ёсны **визуал хэрэгсэл** (GUI). Холболтын мөрийг оруулж, өгөгдлөө нүдээр харж, засаж болно. Эхлэгчдэд маш тустай.

[mongodb.com/products/compass](https://www.mongodb.com/products/compass) → татаж суулга → connection string оруул → холбогд.

---

## 7. Mongo Shell — командын мөр (товч)

Compass-аас гадна `mongosh` командаар MongoDB-тэй харьцаж болно:

```javascript
// Database сонгох/үүсгэх
use blog_app

// Document нэмэх
db.users.insertOne({ name: "Bat", age: 25 })

// Бүгдийг харах
db.users.find()

// Шүүх
db.users.find({ age: { $gt: 20 } })
```

> Энэ нь MongoDB-ийн "түүхий" синтакс. Бид удахгүй **Mongoose** (Node-ийн сан)-аар илүү цэвэрхэн бичнэ. Гэхдээ доод түвшний синтаксийг мэдэх нь хэрэгтэй (дараагийн хичээл).

---

## 8. Node-оос холбохын тулд (урьдчилсан)

Node программаас MongoDB-тэй холбохын тулд **Mongoose** (эсвэл албан ёсны driver) суулгана:

```bash
npm install mongoose
```

```javascript
import mongoose from "mongoose";

await mongoose.connect(process.env.MONGODB_URI);
console.log("MongoDB-тэй холбогдлоо");
```

> Холбох, schema хийх, CRUD хийхийг дараагийн хичээлүүдэд (03, 04) гүн үзнэ. Одоо MongoDB-ийн **ойлголт, бүтцийг** ойлгоход төвлөрөв.

---

## 📝 Дүгнэлт

- **MongoDB** = NoSQL document database. Document нь JSON-тэй төстэй (BSON).
- Бүтэц: **Database → Collection → Document → Field**.
- **`_id`** — баримт бүрийн давтагдашгүй танигч (автомат ObjectId).
- Уян хатан схем — баримт бүр өөр бүтэцтэй байж болно.
- **Atlas** managed cloud, **Compass** визуал хэрэгсэл; tier/үнэ өөрчлөгдөж болдог.
- Холболтын мөр (connection string) нь нууц үгтэй — `.env`-д хадгал, push хийхгүй.
- Node-оос **Mongoose**-ээр холбоно.

---

## ✅ Дасгал

1. MongoDB Atlas-д тухайн үед санал болгож буй free/хамгийн бага сургалтын tier-ийг үнэ, лимиттэй нь шалгаад cluster үүсгэ. Хэрэглэгч болон зөвхөн өөрийн current IP access-ийг тохируул.
2. Connection string-ээ ав, аюулгүй газар тэмдэглэ.
3. MongoDB Compass суулгаж, cluster-тэйгээ холбогд.
4. Compass-аар `test` database-д `users` collection үүсгэж, 2-3 баримт нэм.
5. Өөрийн үгээр: collection, document, field гэж юу вэ? SQL-ийн ямар ойлголттой тохирох вэ?

---

➡️ Дараагийн хичээл: [`03-crud-mongodb.md`](./03-crud-mongodb.md)

> **Хувилбарын тэмдэглэл (2026-08-01):** Atlas-ийн UI/tier өөрчлөгдөж болно. [Atlas IP access list](https://www.mongodb.com/docs/atlas/security/add-ip-address-to-list/), [Atlas network security](https://www.mongodb.com/docs/atlas/architecture/current/network-security/).
