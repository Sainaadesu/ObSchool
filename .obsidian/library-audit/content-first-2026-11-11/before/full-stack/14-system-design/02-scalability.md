# 02 — Масштаб (scaling), load balancing

> Хэрэглэгч өсөхөд нэг сервер хүрэлцэхгүй болно. Энэ хичээлд системийг хэрхэн "томруулах" (scale) аргуудыг үзнэ — энэ бол system design-ийн гол сэдэв.

## 🎯 Зорилго

- Vertical vs horizontal scaling
- Load balancing
- Stateless сервер яагаад чухал вэ

---

## 1. Асуудал — нэг сервер хүрэлцэхгүй

Module 11-ийн апп нэг серверт ажиллана:
```
Хэрэглэгчид → [1 Сервер] → DB
```

Хэрэглэгч өсөхөд:
- 🐌 Сервер удаашрана (CPU, санах ой дүүрнэ).
- 💥 Хэт ачаалал → унана.
- 😞 Хэрэглэгчид муу туршлага.

Шийдэл: **scaling** (масштаблах). Хоёр үндсэн арга бий.

---

## 2. Vertical scaling (босоо — томруулах)

**Нэг серверийг илүү хүчтэй болгох** — CPU, RAM, диск нэмэх.

```
[Жижиг сервер]  →  [ТОМ сервер]
 2GB RAM            64GB RAM
 2 CPU              32 CPU
```

**Давуу тал:**
- ✅ Энгийн — код өөрчлөхгүй, зүгээр хүчтэй машин.

**Сул тал:**
- 🚫 **Хязгаартай** — нэг машин хэр том болох вэ? Дээд хязгаар бий.
- 💸 Үнэтэй (маш хүчтэй машин экспоненциалаар үнэтэй).
- 💥 **Нэг цэгийн эвдрэл** — тэр сервер унавал бүх систем унана.

> Vertical scaling нь "нэг ажилчинд илүү их ажил даах хүч өгөх" — гэхдээ нэг хүн хэр их даах вэ?

---

## 3. Horizontal scaling (хэвтээ — олшруулах)

**Олон сервер нэмэх** — ачааллыг тэдгээрт хуваах.

```
              ┌─ [Сервер 1]
Хэрэглэгчид ──┼─ [Сервер 2]  → DB
              └─ [Сервер 3]
```

**Давуу тал:**
- 📈 Нэг машины хязгаараас цааш **олон instance**-д ачаалал тараах боломжтой.
- 🛡️ Зөв health check, redundancy, shared-state design-тай бол нэг instance-ийн доголдлыг тэсвэрлэж болно.
- 💰 Commodity instance ашиглаж болох ч network, coordination, data-store болон ажиллагааны зардал нэмэгдэнэ.

**Сул тал:**
- 🔧 Нийлмэл — ачааллыг хуваах (load balancer) хэрэгтэй.
- 🔄 Сервер хооронд төлөв хуваалцах асуудал (доор).

> 🔑 Horizontal scaling нь "олон ажилчин нэмэх". Энэ нь stateless/partitionable workload-д сайн таардаг ч ганц global lock, нэг DB, ordering шаардлага зэрэг нь хязгаар болж болно. Масштаб нэмэх нь availability-г автоматаар батлахгүй.

---

## 4. Load Balancer — ачаалал хуваагч

Олон сервертэй бол хэн аль серверт хүсэлтийг чиглүүлэх вэ? **Load balancer** энэ ажлыг хийнэ:

```
              ┌─────────────────┐
Хэрэглэгчид → │  Load Balancer  │ → [Сервер 1, 2, 3]
              └─────────────────┘
              (хүсэлтийг тараана)
```

Load balancer нь:
- Хүсэлтийг серверүүдэд **жигд тараана**.
- Тохируулсан health check-ийн дагуу unhealthy instance-ийг pool-оос түр хасна; буруу probe нь эрүүл instance-ийг ч хасаж болно.
- Систем нэг "гарц"-тай харагдана.

### Тараах алгоритмууд
- **Round-robin** — ээлжээр (1, 2, 3, 1, 2, 3...).
- **Least connections** — хамгийн бага ачаалалтай рүү.
- **IP hash** — нэг IP-г үргэлж нэг серверт (Module 12-08-ийн sticky sessions).

> Жишээ: Nginx, cloud load balancer, managed platform. Provider/product-ийн нэр, боломж, үнэ өөрчлөгдөж болох тул сонголтын үед албан ёсны баримтыг шалга.

---

## 5. Stateless сервер — horizontal scaling-ийн түлхүүр

Horizontal scaling амжилттай байхын тулд серверүүд **stateless** (төлөвгүй) байх ёстой.

> ⚠️ **Асуудал:** Хэрэв сервер хэрэглэгчийн төлвийг (session, өгөгдөл) **дотроо** хадгалбал — хэрэглэгч өөр серверт чиглэгдэхэд тэр төлөв алга.

```
❌ Stateful (муу):
Хэрэглэгч → Сервер 1-д нэвтрэв (session Сервер 1-д хадгалагдав)
Дараагийн хүсэлт → Load balancer Сервер 2 руу
Сервер 2: "Чамайг танихгүй" (session байхгүй) 🔥
```

**Шийдэл — stateless:** Сервер төлөв хадгалахгүй. Төлвийг **гадаад газар** (DB, Redis cache) хадгална:

```
✅ Stateless (сайн):
Бүх сервер → нийтлэг Redis/DB-ээс session уншина
Хэрэглэгч аль ч серверт очсон ижил ажиллана
```

> 🔑 Signed JWT-г аль ч instance cryptographically verify хийж чадна. Гэхдээ Module 07-ийн аюулгүй contract current user/role/active төлөвийг DB-ээс уншдаг, refresh/revocation/rate-limit мөн shared state шаардаж болно — “JWT = систем бүхэлдээ stateless” биш. Opaque session-ийг Redis/DB-д shared байдлаар хадгалах нь ч horizontal scale-д хүчинтэй сонголт.

---

## 6. Масштаблах ерөнхий зам

```
1. Нэг сервер (Module 11)
       ↓ ачаалал өслөө
2. Vertical scale (хүчтэй машин) — түр зуурын шийдэл
       ↓ хязгаарт хүрлээ
3. Horizontal scale (олон сервер) + Load balancer
       ↓ серверүүд stateless байх ёстой
4. Session/cache-ийг гадагш (Redis) — Module 14-03
       ↓ DB bottleneck болов
5. DB scaling — Module 14-04
```

> Энэ нь заавал мөрдөх шатлал биш. Хэмжсэн bottleneck-д vertical, horizontal, query optimization, queue эсвэл data partitioning-оос хамгийн бага нийлмэл шийдлийг сонго.

---

## 7. Auto-scaling

Орчин үеийн cloud (AWS, GCP) нь **auto-scaling** хийдэг — ачааллаас хамаарч серверийн тоог **автоматаар** нэмж/хасна:

```
Өдөр (их ачаалал) → 10 сервер
Шөнө (бага ачаалал) → 2 сервер
```

> Auto-scaling нь metric, min/max, cooldown, resource request, quota болон node capacity-г зөв тохируулсан үед тусална. Scale-out хоцролт, downstream DB-ийн хязгаар, minimum capacity болон oscillation-ийг load test-ээр шалгана; зардал заавал буурна гэсэн үг биш.

---

## 📝 Дүгнэлт

- Нэг сервер хүрэлцэхгүй болоход **scale** хийнэ.
- **Vertical scaling** — нэг серверийг хүчтэй болгох. Энгийн, гэхдээ хязгаартай, нэг цэгийн эвдрэл.
- **Horizontal scaling** — олон instance нэмэх. Capacity ба failure isolation нэмэх боломжтой ч coordination/data-store зэрэг шинэ хязгаар, нийлмэл байдалтай.
- **Load balancer** — хүсэлтийг серверүүдэд тараана (round-robin, least connections), унасныг илрүүлнэ.
- **Stateless app instance** — horizontal scaling-д тустай; durable/session/revocation state shared store-д. JWT verification lookup-ийг багасгаж болох ч authorization current truth-ийг орлохгүй.
- **Auto-scaling** — ачааллаас хамаарч автоматаар сервер нэмэх/хасах (cloud).

---

## ✅ Дасгал

1. Vertical ба horizontal scaling-ийн ялгаа, давуу/сул талыг хэл.
2. Load balancer юу хийдэг вэ? 2 тараах алгоритм нэрлэ.
3. Stateful сервер яагаад horizontal scaling-д асуудалтайг жишээгээр тайлбарла.
4. JWT (Module 07) яагаад stateless scaling-д тустайг тайлбарла.
5. Бод: чиний capstone (Module 11) апп-д хэрэглэгч 1 саяд хүрвэл ямар дарааллаар scale хийх вэ?
6. Auto-scaling ямар асуудал шийддэг вэ?

---

➡️ Дараагийн хичээл: [`03-caching.md`](./03-caching.md)
