# 06 — API gateway, monolith vs microservices

> Систем том болоход "бүгдийг нэг апп-д байлгах уу, олон жижиг үйлчилгээнд хуваах уу?" гэсэн архитектурын том шийдвэр гарна. Энэ хичээлд monolith vs microservices-ийг үзнэ.

## 🎯 Зорилго

- Monolith vs microservices
- API Gateway
- Үйлчилгээ хооронд харилцах
- Аль нь хэзээ тохирох

---

## 1. Monolith — нэг том апп

**Monolith** бол олон business capability-г нэг deployable application-д багтаах загвар. Дотроо модульчилж болно; “нэг том замбараагүй файл” гэсэн үг биш. Module 11-ийн capstone бол modular monolith байж болно.

```
┌─────────────────────────────┐
│        Нэг апп (monolith)    │
│  ┌──────┐ ┌──────┐ ┌──────┐  │
│  │ Auth │ │ Posts│ │ Pay  │  │
│  └──────┘ └──────┘ └──────┘  │
│         нэг codebase          │
└─────────────────────────────┘
            ↓
        Нэг DB
```

**Давуу тал:**
- ✅ **Энгийн** — нэг codebase, нэг deploy (Module 10-07).
- ✅ Хурдан хөгжүүлэх (эхэндээ).
- ✅ Debug, тест амар (бүгд нэг газар).
- ✅ Үйлчилгээ хооронд шууд функц дуудах (хурдан).

**Сул тал:**
- 📈 Том болоход нийлмэл, удаан болно.
- 🔧 Нэг хэсэг өөрчлөхөд бүгдийг дахин deploy.
- 🧩 Ихэвчлэн нэг runtime/release cadence-д холбогдоно (заавал нэг хэл гэсэн үг биш).
- 💥 Нэг process дахь хамгаалагдаагүй failure бүх deployment-д нөлөөлж болно; process isolation, timeout, resource limit-ээр хязгаарлана.

---

## 2. Microservices — олон жижиг үйлчилгээ

**Microservices** бол системийг business capability-аар нь бие даан deploy хийх үйлчилгээнүүдэд хуваах загвар. Үйлчилгээ өөрийн өгөгдлийн **ownership**-той байх нь чухал; заавал тус бүр тусдаа physical DB server авах албагүй.

```
┌─────────┐  ┌─────────┐  ┌─────────┐
│  Auth   │  │  Posts  │  │ Payment │
│ service │  │ service │  │ service │
│  + DB   │  │  + DB   │  │  + DB   │
└─────────┘  └─────────┘  └─────────┘
     (бие даан, API-аар харилцана)
```

**Давуу тал:**
- 📦 **Бие даасан** — үйлчилгээ бүр тусдаа deploy, scale.
- 🔧 Өөр өөр технологи (auth Node, ML Python).
- 👥 Баг бүр өөр үйлчилгээ хариуцна.
- 🛡️ Dependency, timeout, bulkhead, fallback зөв бол нэг үйлчилгээний доголдлын blast radius-ийг хязгаарлаж болно; эс тэгвээс cascading failure гарна.
- 📈 Зөвхөн ачаалалтай үйлчилгээг scale (жнь: posts).

**Сул тал:**
- 🔧 **Маш нийлмэл** — олон үйлчилгээ удирдах.
- 🌐 Сүлжээний харилцаа (latency, алдаа).
- 🔍 Debug хэцүү (олон үйлчилгээ дамжина).
- 📊 Тархмал transaction, тогтвор (Module 14-04 CAP).
- 🚀 DevOps ачаалал (Module 10) их.

---

## 3. Харьцуулалт

| Тал | Monolith | Microservices |
|-----|----------|---------------|
| Нийлмэл байдал | Энгийн | Маш нийлмэл |
| Deploy | Нэг | Олон, бие даасан |
| Scale | Бүхэлдээ | Үйлчилгээ тус бүр |
| Технологи | Нэг | Олон |
| Багийн ажил | Жижиг багт сайн | Олон багт сайн |
| Эхлэхэд | Хурдан | Удаан (overhead) |
| Debug | Амар | Хэцүү |

---

## 4. Аль нь хэзээ? (чухал шийдвэр)

> 🔑 **Аюулгүй default:** домэйн ба багийн шаардлага эсрэг нотлоогүй бол modular monolith-аас эхлэх нь ажиллагааны нийлмэл байдлыг бага байлгана. Харин хатуу тусгаарлалт, өөр release cadence, зохицуулалтын boundary нь эхнээс үйлчилгээ салгах үндэслэл байж болно.

**Monolith сонго хэрэв:**
- 🔰 Жижиг/дунд төсөл, жижиг баг.
- 🚀 Хурдан эхлэх, прототип.
- 🤷 Шаардлага тодорхойгүй (хувьсаж байгаа).
- Нэг баг удирдах, нэг release boundary тохирох төсөл.

**Microservices сонго хэрэв:**
- 🏢 Маш том систем, олон баг.
- 📈 Хэсгүүд **өөр өөрөөр** scale хэрэгтэй.
- 🔧 Хэсгүүд бие даан, өөр технологиор хөгжих ёстой.
- 💪 DevOps хүчин чадал, туршлага бий.

> 💬 **Алдартай зөвлөгөө (Martin Fowler):** "Monolith first" — эхлээд monolith бүтээ, том болж, хэрэгцээ тодорхой болоход л microservices рүү **аажмаар** хуваа. Олон амжилттай компани (Amazon, Netflix) monolith-аас эхэлж, дараа нь хуваасан.

---

## 5. API Gateway

Microservices-д client олон үйлчилгээтэй шууд харьцах нь төвөгтэй. **API Gateway** бол нэг "хаалга" — бүх хүсэлтийг хүлээж аваад, зөв үйлчилгээ рүү чиглүүлнэ.

```
              ┌─────────────┐  ┌─ Auth service
Client ────→  │ API Gateway │ ─┼─ Posts service
              └─────────────┘  └─ Payment service
```

API Gateway-ийн үүрэг:
- 🚦 **Routing** — хүсэлтийг зөв үйлчилгээ рүү (Module 04-ийн router-ийн системийн хувилбар).
- 🔐 **Auth** — нэг газар токен шалгах (Module 07).
- 🛡️ **Rate limiting** (Module 07-06).
- 📊 **Logging, monitoring**.
- 🔄 **Load balancing** (Module 14-02).

> API Gateway нь client-д системийг **нэг API** мэт харуулна (доор олон үйлчилгээ байсан ч). Жишээ: Kong, AWS API Gateway, Nginx.

> ⚠️ Gateway-д authentication хийсэн ч backend service **resource-level authorization**-аа өөрөө enforce хийнэ. Gateway нь client-ийн `X-User-Id` зэрэг identity header-ийг хуулж итгэхгүй, устгаад баталгаажуулсан identity-г signed token эсвэл mTLS-тэй trusted hop-оор дамжуулна. Internal service-ийг public-аас тусгаарлаж, TLS/mTLS, least privilege service identity, rate limit, request-size limit, audit log хэрэглэ. Gateway бол ганц хамгаалалтын цэг биш.

---

## 6. Үйлчилгээ хооронд харилцах

Microservices хоорондоо хэрхэн "ярих" вэ?

### Синхрон — шууд API дуудах
```
Posts service → HTTP/gRPC → Auth service (шууд асуух)
```
Хариуг шууд хэрэгтэй operation-д ойлгомжтой. Гэхдээ timeout, partial failure, retry storm, cascading latency гарч болно; deadline propagation, bounded retry + jitter, circuit breaker/bulkhead, idempotency-г шаардлагаар сонго.

### Асинхрон — message queue (Module 14-05)
```
Posts service → Event "post-created" → Queue → Notification service
```
Цаг хугацааны coupling-ийг багасгаж болно. Гэхдээ broker durability, schema evolution, duplicate/out-of-order event, idempotent consumer, DLQ/lag monitoring шаарддаг (Module 14-05).

> Query/шууд баталгаажуулах command-д синхрон API, хойшлуулж болох side effect/integration event-д асинхрон messaging тохирч болно. “Async үргэлж дээр” биш — хэрэглэгчийн consistency ба failure contract-оор сонго.

---

## 7. Бодит хувьсал

Системийн **нэг боломжит**, нийлмэл байдлыг аажмаар нэмэх хувьсал:

```
1. Monolith (Module 11) — эхлэх, хурдан
       ↓ том болов, тодорхой хэсэг bottleneck
2. Modular monolith — дотроо цэгцтэй модуль (Module 04-08-ийн бүтэц)
       ↓ хэсгүүд бие даан scale хэрэгтэй
3. Тодорхой хэсгийг үйлчилгээ болгож салгах (жнь: payments)
       ↓ аажмаар
4. Microservices (хэрэгцээтэй хэсгүүдэд)
```

> 🔑 **Эхнээс microservices бүү хий.** Monolith-аас эхэлж, бодит хэрэгцээ (масштаб, баг) гарах тусам аажмаар хуваа. Энэ бол Module 11-01-ийн "scope хяна" зарчмын системийн түвшний хувилбар.

---

## 📝 Дүгнэлт

- **Monolith** — бүх функц нэг апп/codebase. Энгийн, хурдан эхлэх, debug амар. Том болоход нийлмэл.
- **Microservices** — бие даасан жижиг үйлчилгээнүүд (тусдаа DB, deploy). Бие даан scale, олон технологи. Маш нийлмэл, сүлжээ, DevOps ачаалал.
- **Modular monolith default** — баг/домэйн/scale шаардлага үйлчилгээ салгахыг нотлох хүртэл нийлмэл байдлыг бага байлгах практик default; universal дүрэм биш.
- **API Gateway** — нэг хаалга (routing, auth, rate limit). Client-д нэг API мэт.
- Үйлчилгээ хооронд: синхрон API эсвэл асинхрон messaging; consistency, latency, failure semantics-аар сонго.
- Хувьсал: monolith → modular → хэсгийг салгах → microservices.

---

## ✅ Дасгал

1. Monolith ба microservices-ийн ялгаа, давуу/сул талыг хэл.
2. Яагаад "monolith first" зөвлөдөг вэ? Эхнээс microservices хийх нь яагаад алдаа вэ?
3. API Gateway ямар үүрэгтэй вэ? Module 04-ийн ямар ойлголттой төстэй вэ?
4. Үйлчилгээ хооронд синхрон vs асинхрон харилцааны ялгааг тайлбарла.
5. Дараах системд monolith/microservices аль нь тохирохыг үндэслэ: оюутны жижиг төсөл, Netflix хэмжээний платформ, дунд хэмжээний e-commerce.
6. Бод: чиний capstone (Module 11) monolith. Ямар нөхцөлд хэсгийг нь салгаж эхлэх вэ?

---

➡️ Дараагийн хичээл: [`07-case-studies.md`](./07-case-studies.md)
