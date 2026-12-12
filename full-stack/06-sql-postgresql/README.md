# Модуль 06 — SQL ба PostgreSQL

> Relational өгөгдлийн сан ба SQL нь backend ажилд өргөн хэрэглэгддэг суурь чадвар. Энэ модуль түүнийг PostgreSQL дээр практикт сургана.

> **Хувилбарын суурь (2026-08-01):** Node.js 24 LTS, Prisma 7, PostgreSQL-ийн дэмжигдэж буй хувилбар.

## Яагаад энэ модуль чухал вэ?

Чи MERN-ээр MongoDB (NoSQL) хэрэглэсэн ч SQL мэддэггүй байх. Гэтэл:
- 🏦 Ихэнх том компани, банк, нягтлан SQL ашигладаг.
- 💼 Backend ажлын байрны зар бараг бүгд SQL шаарддаг.
- 🔗 Relational сэтгэлгээ (хүснэгт, хамаарал) нь өгөгдлийн загварчлалын суурь.

Энэ модуль нь:
1. Relational загвар, SQL хэлийг **тэгээс** заана.
2. PostgreSQL (өргөн хэрэглэгддэг нээлттэй эх relational DB)-г сурна.
3. Prisma ORM-ээр Node-оос ажиллана.
4. **Хэзээ SQL, хэзээ NoSQL** сонгохыг тодорхой болгоно.

## Хичээлүүд (дарааллаар)

| # | Файл | Сэдэв |
|---|------|-------|
| 01 | [`01-relational-model.md`](./01-relational-model.md) | Relational загвар, хүснэгт, түлхүүр |
| 02 | [`02-postgresql-setup.md`](./02-postgresql-setup.md) | PostgreSQL тохируулах |
| 03 | [`03-sql-basics.md`](./03-sql-basics.md) | SQL үндэс (SELECT, INSERT, UPDATE, DELETE) |
| 04 | [`04-joins.md`](./04-joins.md) | JOIN — хүснэгт нэгтгэх |
| 05 | [`05-constraints-relations.md`](./05-constraints-relations.md) | Constraints, foreign key, normalization |
| 06 | [`06-advanced-queries.md`](./06-advanced-queries.md) | GROUP BY, subquery, transaction |
| 07 | [`07-orm-prisma.md`](./07-orm-prisma.md) | Prisma ORM-ээр Node-оос ажиллах |
| 08 | [`08-sql-vs-nosql.md`](./08-sql-vs-nosql.md) | Хэзээ SQL, хэзээ NoSQL (шийдвэрийн гарын авлага) |

## Энэ модулийг дуусгахад чи:

- Relational загвар, хүснэгт хоорондын хамаарлыг ойлгоно
- SQL query (SELECT, JOIN, GROUP BY...) бие даан бичнэ
- Өгөгдлийг зөв загварчилна (normalization)
- Prisma ORM-ээр Node-оос PostgreSQL-тэй ажиллана
- SQL ба NoSQL-ийн алийг хэзээ сонгохоо мэднэ

---

➡️ Эхлэх: [`01-relational-model.md`](./01-relational-model.md)
