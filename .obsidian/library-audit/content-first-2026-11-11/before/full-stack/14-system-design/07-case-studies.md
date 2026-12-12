# 07 — Бодит жишээ (URL shortener, чат, news feed)

> Онолыг практикт нэгтгэе. Гурван сонгодог system design асуудлыг (ярилцлагад түгээмэл) алхам алхмаар зохиож, сурсан бүх ойлголтоо ашиглана.

## 🎯 Зорилго

- System design хүрээг (Module 14-01) практикт хэрэглэх
- Бодит системийг зохиох
- Trade-off-оор сэтгэх

> Энэ хичээл нь Module 14-01-ийн **хүрээ** (шаардлага → хэмжээ → API → өгөгдөл → архитектур → bottleneck)-г ашиглана. Хариу нь "цорын ганц зөв" биш — сэтгэх **арга**-д анхаар.

---

## Жишээ 1 — URL Shortener (bit.ly шиг)

Урт URL-ийг богино болгох (`bit.ly/abc123` → урт хаяг). Энгийн ч сонгодог асуудал.

### 1. Шаардлага
- **Функциональ:** урт URL → богино код; богино код → урт руу чиглүүлэх.
- **Функциональ бус:** маш read-heavy (чиглүүлэлт олон), бага latency, өндөр availability.

### 2. Хэмжээ (Module 14-01)
- Өдөрт 1 сая шинэ URL (бичих).
- Уншилт бичихээс ~100 дахин олон (read-heavy) → секундэд олон мянган чиглүүлэлт.
- → **Caching чухал** (Module 14-03).

### 3. API (Module 04)
```
POST /shorten     { url } → { shortCode }
GET  /:shortCode  → 302/307 redirect урт URL руу
```

### 4. Өгөгдлийн загвар (Module 05/06)
```
url_mappings:
  short_code (PK, index — Module 05-07)
  long_url
  created_at
```

### 5. Гол асуудал — богино код хэрхэн үүсгэх?
- **Counter + base62** — нэмэгдэх тоог base62 (a-z, A-Z, 0-9) болгох. Богино, unique үүсгэхэд амар ч нийт URL-ийн тоо/дарааллыг таамаглуулах боломжтой.
- **Hash** — урт URL-ийн hash эхний хэдэн тэмдэгт (давхцал шалгах).

### 6. Архитектур
```
Client → Load Balancer (14-02) → Сервер-үүд → Cache (Redis, 14-03) → DB
                                                    ↑
                              (богино код → урт URL ихэвчлэн cache-ээс)
```

### 7. Trade-off
- Read-heavy redirect path-д **caching** тустай. Immutable mapping урт TTL-д тохирч болно; edit/disable/abuse takedown шаардвал purge/version ба bounded TTL хэрэгтэй.
- DB **replication** (Module 14-04) — олон уншилт replica-аас.
- Богино код unique байх → counter (энгийн) vs hash (давхцал шалгах).

**Abuse/security contract:** зөвхөн `https:`/`http:` URL зөвшөөрч normalize хийнэ; credential агуулсан URL, control character, хэт урт input-ийг хориглоно. Rate limit, malware/phishing report/disable урсгал, reserved path (`admin`, `api`) хамгаалалт, audit log төлөвлө. Preview/fetch feature нэмбэл private/link-local IP, redirect chain, DNS rebinding-ээс SSRF хамгаална. Editable link бол default 302/307; үнэхээр immutable бөгөөд permanent caching хүссэн үед л 301 сонго.

> 🔑 Энэ жишээ нь **caching** ба **read scaling**-ийн сонгодог хэрэглээ. Богино код өөрчлөгддөггүй тул cache invalidation (Module 14-03) асуудал бараг байхгүй — амар.

---

## Жишээ 2 — Real-time Chat (WhatsApp шиг)

Module 12-ийн чатыг системийн түвшинд масштаблах.

### 1. Шаардлага
- **Функциональ:** 1-1 ба бүлгийн мессеж; онлайн төлөв; мессеж хүргэлт.
- **Функциональ бус:** бага latency, conversation дотор тодорхой ordering, offline history, давхардлыг тэсвэрлэх, хэмжигдэх durability/availability SLO.

### 2. Хэмжээ
- Сая сая зэрэг холболт → **WebSocket** (Module 12), олон сервер.
- Мессеж асар олон → DB бичилт их.

### 3. Архитектур
```
Client ⟷ WebSocket gateway-үүд
                ↓  validate/auth + clientMessageId dedupe
        Durable message store/log  → sender ack
                ↓
        Fan-out worker/queue → online socket routing
                ↓                 ↘ offline recipient дараа history sync
        DB/partition (capacity шаардвал)
```

### 4. Гол шийдлүүд
- **WebSocket** (Module 12) — real-time холболт.
- **Durable commit before success ack** — message id/idempotency key + conversation sequence хадгалагдсаны дараа sender-д accepted ack өгнө.
- **Durable queue/log** — at-least-once fan-out; consumer eventId-аар idempotent. Redis Pub/Sub-ийг online hint/routing-д ашиглаж болох ч history/durability гэж тооцохгүй.
- **Partition/sharding** — хэмжсэн capacity шаардахад conversation id-г candidate key болгон hotspot, ordering, migration-тай нь үнэлнэ; эхнээс заавал биш.
- **Онлайн төлөв** — TTL-тэй ephemeral presence store-д байж болно; privacy setting, block list, “last seen” access policy-г event бүрд шалгана (Module 12-06).

### 5. Trade-off
- Ack semantics: “server хүлээн авсан”, “durable хадгалсан”, “recipient device хүрсэн”, “user уншсан” тусдаа state/event.
- Retry/out-of-order/duplicate: clientMessageId dedupe, per-conversation sequence/cursor, reconnect history sync.
- Durability latency нэмнэ; SLO/RPO/RTO-д тааруулсан quorum/replication сонго. Sharding нь зөвхөн capacity нотолгоотой үед.

> 🔑 WebSocket бол transport, Redis Pub/Sub бол ephemeral fan-out; аль аль нь message durability биш. Durable store/log, idempotency, ack state, reconnect sync нийлж байж “мессеж алдагдахгүй” зорилгод ойртоно.

---

## Жишээ 3 — News Feed (Instagram/Twitter шиг)

Дагасан хүмүүсийн постыг цаг хугацааны дарааллаар харуулах. Хамгийн нийлмэл жишээ.

### 1. Шаардлага
- **Функциональ:** пост үүсгэх; дагасан хүмүүсийн feed харах.
- **Функциональ бус:** маш read-heavy, бага latency, eventual consistency OK (Module 14-04).

### 2. Гол асуудал — feed хэрхэн үүсгэх?

**Сонголт A — Pull (fan-out on read):**
- Feed асуухад тэр үед дагасан бүх хүний постыг цуглуулна.
- ✅ Бичих энгийн. ❌ Унших удаан (олон хүн дагасан бол).

**Сонголт B — Push (fan-out on write):**
- Пост бичихэд тэр постыг **бүх дагагчийн** feed-д урьдчилан хийнэ (precompute).
- ✅ Унших хурдан (feed бэлэн). ❌ Бичих үнэтэй (сая дагагчтай бол сая бичилт).

### 3. Гибрид шийдэл (бодит)
- Энгийн хэрэглэгч → **push** (feed урьдчилан бэлдэх, унших хурдан).
- Алдартай хүн (сая дагагчтай, жнь: селебрити) → **pull** (push нь хэт үнэтэй).
- Хослуулна.

### 4. Архитектур
```
Пост бичих → Queue (14-05) → Worker: дагагчдын feed-д тараах (fan-out)
Feed унших → Cache (Redis, 14-03, урьдчилан бэлдсэн feed) → хурдан
```

### 5. Trade-off
- **Push vs Pull** — read latency/storage vs write amplification/fan-out cost-ын trade-off; энэ нь CAP теорем өөрөө биш.
- **Eventual consistency** (Module 14-04) — пост хэдэн секундын дараа feed-д гарч магадгүй (OK).
- **Caching** (Module 14-03) маш чухал (read-heavy).

> 🔑 News feed нь хамгийн нийлмэл — push/pull trade-off, queue (fan-out), caching, eventual consistency бүгд нэгдэнэ. Энэ нь "нэг зөв хариу байхгүй, trade-off" гэдгийн (Module 14-01) тод жишээ.

---

## System design ярилцлагын зөвлөмж

1. **Шаардлага тодруул** — шууд зурахгүй, асуу (хэдэн хэрэглэгч? ямар функц?).
2. **Чанга бод** — сэтгэлгээгээ ярь (ярилцагч процессыг харахыг хүснэ).
3. **Энгийнээс эхэл** — суурь зураг, дараа нь bottleneck шийд.
4. **Trade-off ярь** — "X сонгож болно, гэхдээ Y trade-off-той" (Module 14-01).
5. **Тоо хэл** — back-of-envelope (Module 14-01).
6. **"It depends"** — нөхцлийг тодруулж сонголтыг үндэслэ.

> Ярилцлага бол "төгс хариу" биш, **сэтгэх арга**-г харуулах. Trade-off-оор бодож, шийдвэрээ үндэслэ.

---

## 📝 Дүгнэлт

- System design хүрээ (Module 14-01): шаардлага → хэмжээ → API → өгөгдөл → архитектур → bottleneck → trade-off.
- **URL shortener** — caching + read scaling (replication). Богино код unique.
- **Chat** — WebSocket transport + durable message store/log + idempotent fan-out; Redis Pub/Sub, queue, sharding-ийг хэмжсэн хэрэгцээгээр нэмнэ.
- **News feed** — push vs pull (fan-out) trade-off, caching, eventual consistency. Гибрид.
- Ярилцлага: шаардлага тодруул, чанга бод, энгийнээс эхэл, trade-off ярь, тоо хэл.
- "Нэг зөв хариу" байхгүй — **trade-off**-оор сэтгэх (Module 14-01).

---

## ✅ Дасгал

1. URL shortener-ийг өөрөө зураад тайлбарла (хүрээгээр).
2. Богино код үүсгэх 2 аргын (counter, hash) trade-off-ийг хэл.
3. Chat системд Redis Pub/Sub ямар online routing үүрэг гүйцэтгэж болох, яагаад durability/history-г орлохгүйг (Module 12-08) тайлбарла.
4. News feed-ийн push vs pull-ийн trade-off-ийг тайлбарла. Яагаад гибрид сонгох вэ?
5. **Бие даасан:** "Instagram шиг зураг хуваалцах апп"-ийг хүрээгээр зохио (шаардлага → архитектур → trade-off).
6. **Бие даасан:** Module 11-ийн capstone-оо 1 сая хэрэглэгчтэй болгож масштаблах төлөвлөгөө гарга (Module 14-02→06 ашигла).

---

## 🎉 Модуль 14 дууслаа!

Чи одоо:
- ✅ System design-ийн үндсэн ойлголт, trade-off сэтгэлгээ
- ✅ Scaling (vertical/horizontal), load balancing
- ✅ Caching (Redis, CDN), cache invalidation
- ✅ DB scaling (replication, sharding), CAP теорем
- ✅ Message queue, асинхрон боловсруулалт
- ✅ Monolith vs microservices, API Gateway
- ✅ Бодит системийг (URL shortener, чат, feed) зохиодог

**Чи одоо том системийн суурь trade-off-уудыг тайлбарлах хүрээтэй боллоо.** Бодит түвшний чадварыг design review, prototype, load/failure test, ажиллагааны хэмжүүрээр давтан бататгана.

---

➡️ Гол курс руу буцах: [`../README.md`](../README.md)

💡 **Цаашид:** system design бол насан туршийн суралцал. Бодит системийн дизайны блог (engineering blogs — Netflix, Uber, Discord), "System Design Interview" номнууд, бодит төсөл дээр эдгээр зарчмыг хэрэглэж гүнзгийрүүл. Хамгийн чухал нь — **бодит систем бүтээж, асуудалтай тулгарч, шийдэх**!
