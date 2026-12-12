# Модуль 14 — System Design (нэмэлт гүнзгий)

> Жижиг апп-аас **сая сая хэрэглэгчтэй систем** хүртэл хэрхэн зохиох вэ? System design бол том, найдвартай, масштаблахуйц системийг төлөвлөх урлаг. Ахлах инженер, ярилцлагын чухал сэдэв.

## Яагаад энэ модуль чухал вэ?

Курсын туршид чи **апп бүтээж** сурсан. System design нь өөр түвшний асуулт тавьдаг:
- 📈 Хэрэглэгч 100-аас 100 сая болоход яах вэ?
- 🔥 Сервер унавал систем ажиллаж байх уу?
- ⚡ Хэрхэн хурдан (хэдэн миллисекунд) хариулах вэ?
- 🌍 Дэлхийн өнцөг булан бүрт яаж хүргэх вэ?

Энэ нь:
- 💼 **Ярилцлагад** — дунд/ахлах түвшний техникийн ярилцлагын гол хэсэг.
- 🏗️ **Бодит ажилд** — том систем зохиох, шийдвэр гаргах.
- 🧠 **Сэтгэлгээ** — бүхэл систем, trade-off-оор бодох.

> 📌 **Анхаар:** Энэ модуль **код бага, ойлголт их**. System design бол тодорхой нэг хариу биш, **trade-off** (буулт)-оор сэтгэх урлаг. "Хамаарна" (it depends) гэдэг хамгийн түгээмэл хариу.

## Урьдчилсан нөхцөл

Гол курсыг (ялангуяа Module 04 API, 05/06 Database, 07 Auth, 10 Deploy, 12 WebSocket) дуусгасан байх. Энэ модуль тэдгээрийг **том зургийн хүрээнд** холбоно.

## Хичээлүүд (дарааллаар)

| # | Файл | Сэдэв |
|---|------|-------|
| 01 | [`01-what-is-system-design.md`](./01-what-is-system-design.md) | System design гэж юу вэ; үндсэн ойлголтууд |
| 02 | [`02-scalability.md`](./02-scalability.md) | Масштаб (vertical/horizontal), load balancing |
| 03 | [`03-caching.md`](./03-caching.md) | Caching (Redis, CDN), хурд |
| 04 | [`04-database-scaling.md`](./04-database-scaling.md) | DB масштаб (replication, sharding) |
| 05 | [`05-async-queues.md`](./05-async-queues.md) | Message queue, асинхрон боловсруулалт |
| 06 | [`06-api-design-microservices.md`](./06-api-design-microservices.md) | API gateway, monolith vs microservices |
| 07 | [`07-case-studies.md`](./07-case-studies.md) | Бодит жишээ (URL shortener, чат, news feed) |

## Энэ модулийг дуусгахад чи:

- System design-ийн үндсэн ойлголтуудыг мэдэх
- Масштаблах (scaling), load balancing-ийг ойлгох
- Caching, CDN-ээр хурдасгах
- Database-ийг масштаблах (replication, sharding)
- Message queue-гээр асинхрон боловсруулах
- Monolith vs microservices сонгох
- Бодит системийг (URL shortener, чат г.м) зохиож чадах

---

➡️ Эхлэх: [`01-what-is-system-design.md`](./01-what-is-system-design.md)
