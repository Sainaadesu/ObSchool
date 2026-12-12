# Модуль 13 — GraphQL (нэмэлт гүнзгий)

> REST API-ийн өөр хувилбар. Client өөрт хэрэгтэй яг тэр өгөгдлийг **нэг хүсэлтээр**, **яг хэрэгтэй хэлбэрээр** авах боломж олгодог query хэл ба runtime.

## Яагаад энэ модуль чухал вэ?

Module 04-д REST API-г гүн үзсэн. REST маш сайн ч, зарим сул талтай:
- 🔻 **Over-fetching** — хэрэгцээгүй өгөгдөл хэт их ирэх.
- 🔺 **Under-fetching** — нэг дэлгэцэд олон endpoint дуудах шаардлагатай болох.
- 🔢 **Олон round-trip** — холбоотой өгөгдөлд олон хүсэлт.

**GraphQL** энэ асуудлуудыг өөр өнцгөөс шийднэ — client **юу хэрэгтэйгээ нарийн зааж**, сервер яг түүнийг буцаана. Орчин үеийн олон том компани (GitHub, Shopify, Facebook) ашигладаг.

> 📌 **Анхаар:** GraphQL нь REST-ийг **орлуулдаггүй** — өөр нэг сонголт. Хоёуланг ойлгож, төсөлдөө тохирохыг сонгох нь чухал (Module 13-06-д харьцуулна).

## Урьдчилсан нөхцөл

Энэ бол нэмэлт гүнзгий модуль. Эдгээрийг эзэмшсэн байх ёстой:
- Module 04 — HTTP, REST API
- Module 05 — Database (MongoDB) ба/эсвэл Module 06 (SQL)
- Module 08 — React

## Хичээлүүд (дарааллаар)

| # | Файл | Сэдэв |
|---|------|-------|
| 01 | [`01-what-is-graphql.md`](./01-what-is-graphql.md) | GraphQL гэж юу вэ; REST-тэй харьцуулалт |
| 02 | [`02-schema-types.md`](./02-schema-types.md) | Schema, types, query, mutation |
| 03 | [`03-apollo-server.md`](./03-apollo-server.md) | Apollo Server (backend тохируулах) |
| 04 | [`04-resolvers-data.md`](./04-resolvers-data.md) | Resolvers, DB холболт |
| 05 | [`05-apollo-client-react.md`](./05-apollo-client-react.md) | Apollo Client (React frontend) |
| 06 | [`06-advanced-graphql.md`](./06-advanced-graphql.md) | Subscriptions, N+1, DataLoader, REST vs GraphQL |

## Энэ модулийг дуусгахад чи:

- GraphQL ба REST-ийн ялгааг гүн ойлгоно
- GraphQL schema, type, query, mutation бичнэ
- Apollo Server-ээр GraphQL API бүтээнэ
- Resolver-ээр DB-тэй холбоно
- React-д Apollo Client-ээр өгөгдөл татна
- N+1 асуудал, DataLoader-ийг мэднэ
- REST vs GraphQL алийг хэзээ сонгохоо мэднэ

---

➡️ Эхлэх: [`01-what-is-graphql.md`](./01-what-is-graphql.md)
