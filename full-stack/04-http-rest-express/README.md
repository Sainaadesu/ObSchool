# Модуль 04 — HTTP, REST API ба Express.js

> 🎯 Энэ модуль API/backend-ийн ойлголтыг шаталж практикт буулгах гол хэсэг. Жишээнүүд **Node.js 24 LTS + Express 5** дээр суурилна.

## Яагаад энэ модуль онцгой чухал вэ?

Чи backend-ийн гол ур чадвар болох **API зохиож бичих**-ийг сул гэж дүгнэсэн. API бол frontend ба өгөгдлийн сангийн хоорондын "гүүр". Backend инженерийн өдөр тутмын ажил бол ихэвчлэн API бичих явдал.

Энэ модуль маш **дэлгэрэнгүй** — учир нь:
1. Эхлээд HTTP протоколыг (API доор юу ажилладаг) гүн ойлгоно.
2. REST зарчмыг (API-г хэрхэн **зөв** зохиох) сурна.
3. Express-ээр бодит, бүрэн **CRUD API** бүтээнэ.
4. Validation, алдаа боловсруулалт, төслийн бүтэц зэрэг **мэргэжлийн** дадлыг эзэмшинэ.

Хичээл бүрийн жишээ, дасгалыг өөрөө ажиллуулж тайлбарласнаар API-ийн суурь илүү бат болно.

## Хичээлүүд (дарааллаар)

| # | Файл | Сэдэв |
|---|------|-------|
| 01 | [`01-http-protocol.md`](./01-http-protocol.md) | HTTP протокол гүнзгий |
| 02 | [`02-rest-principles.md`](./02-rest-principles.md) | REST зарчим, API дизайн |
| 03 | [`03-express-intro.md`](./03-express-intro.md) | Express танилцуулга, эхний сервер |
| 04 | [`04-middleware.md`](./04-middleware.md) | Middleware — request-ийн урсгал |
| 05 | [`05-crud-api.md`](./05-crud-api.md) | Бүрэн CRUD API бүтээх |
| 06 | [`06-request-validation.md`](./06-request-validation.md) | Орж ирэх өгөгдлийг шалгах |
| 07 | [`07-error-handling-api.md`](./07-error-handling-api.md) | API дахь алдаа боловсруулалт |
| 08 | [`08-api-structure.md`](./08-api-structure.md) | Төслийн бүтэц (route/controller/service) |
| 09 | [`09-rest-best-practices.md`](./09-rest-best-practices.md) | Pagination, filtering, versioning |

## Энэ модулийг дуусгахад чи:

- HTTP request/response, method, status code-ийг гүн ойлгоно
- REST зарчмаар цэвэр API дизайн хийнэ
- Express-ээр бүрэн CRUD API бие даан бүтээнэ
- Middleware-ийн урсгалыг ойлгож, өөрөө бичнэ
- Орж ирэх өгөгдлийг шалгаж (validate), алдааг зохистой зохицуулна
- Том төсөлд тохирох цэгцтэй бүтэц зохион байгуулна

> **Тэмдэглэл:** Энэ модульд эхлээд өгөгдлийг **санах ойд** (массивт) хадгална — DB-г Module 05/06-д үзнэ. Ингэснээр API-ийн **логик**-д төвлөрнө, дараа нь DB холбоно.

---

➡️ Эхлэх: [`01-http-protocol.md`](./01-http-protocol.md)
