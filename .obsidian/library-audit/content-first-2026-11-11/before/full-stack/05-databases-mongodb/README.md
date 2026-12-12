# Модуль 05 — Өгөгдлийн сан ба MongoDB

> Одоо хүртэл өгөгдлийг **санах ойд** хадгалж байсан — сервер дахин эхлэхэд алга болдог. Энэ модулиас өгөгдлийг **байнга** хадгалж сурна. MERN-ийн "M".

> **Хувилбарын суурь (2026-08-01):** Node.js 24 LTS, Express 5, Mongoose 9, Zod 4.

## Яагаад энэ модуль чухал вэ?

Чи "database сайн ойлгоогүй" гэсэн. Өгөгдлийн сан бол аливаа жинхэнэ аппликейшний суурь — хэрэглэгч, бүтээгдэхүүн, захиалга бүгд хадгалагдах ёстой. Энэ модульд:

1. Эхлээд **өгөгдлийн сангийн ерөнхий зарчмыг** (SQL vs NoSQL) ойлгоно.
2. MongoDB (NoSQL, document database)-г гүн сурна.
3. Mongoose-ээр загвар (schema/model) хийнэ.
4. Module 04-ийн API-аа **бодит DB**-тэй холбоно.

> Энэ модуль document DB-ийн жишээг MongoDB-ээр заана. Module 06 relational загварыг PostgreSQL-ээр үзнэ. Хоёр загварыг харьцуулж чадвал төслийн хэрэгцээнд тохируулан сонгоход тусална.

## Хичээлүүд (дарааллаар)

| # | Файл | Сэдэв |
|---|------|-------|
| 01 | [`01-database-fundamentals.md`](./01-database-fundamentals.md) | Өгөгдлийн сангийн суурь, SQL vs NoSQL |
| 02 | [`02-mongodb-intro.md`](./02-mongodb-intro.md) | MongoDB, document model, тохиргоо |
| 03 | [`03-crud-mongodb.md`](./03-crud-mongodb.md) | MongoDB дахь CRUD үйлдлүүд |
| 04 | [`04-mongoose-models.md`](./04-mongoose-models.md) | Mongoose, schema, model, validation |
| 05 | [`05-relationships.md`](./05-relationships.md) | Баримтуудын хамаарал |
| 06 | [`06-queries-aggregation.md`](./06-queries-aggregation.md) | Нарийн query, aggregation |
| 07 | [`07-indexing-performance.md`](./07-indexing-performance.md) | Index, гүйцэтгэл |
| 08 | [`08-connect-api-db.md`](./08-connect-api-db.md) | API-аа MongoDB-тэй холбох (дадлага) |

## Энэ модулийг дуусгахад чи:

- Өгөгдлийн сан гэж юу вэ, SQL/NoSQL ялгааг ойлгоно
- MongoDB-д өгөгдөл загварчилж, CRUD хийнэ
- Mongoose-ээр schema, validation хийнэ
- Баримтуудын хамаарлыг зохион байгуулна
- Module 04-ийн API-аа бодит DB-тэй холбож, өгөгдлийг байнга хадгална

---

➡️ Эхлэх: [`01-database-fundamentals.md`](./01-database-fundamentals.md)
