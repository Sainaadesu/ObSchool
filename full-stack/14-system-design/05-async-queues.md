# 05 — Message queue, асинхрон боловсруулалт

> Зарим ажил удаан (имэйл илгээх, видео боловсруулах). Хэрэглэгчийг хүлээлгэхгүйн тулд эдгээрийг "хойшлуулж", арын талд боловсруулна. Message queue энэ загварын суурь.

## 🎯 Зорилго

- Синхрон боловсруулалтын асуудал
- Message queue гэж юу вэ
- Background worker
- Pub/sub загвар

---

## 1. Асуудал — удаан үйлдэл хэрэглэгчийг хүлээлгэнэ

Module 02-ийн async-ийг сана. Гэхдээ зарим үйлдэл **маш удаан** (секунд, минут):

```
Хэрэглэгч бүртгүүлэв →
  1. DB-д хадгалах (workload-dependent latency)
  2. Тавтай морилох имэйл илгээх (удаан, 2 секунд)
  3. Профайл зураг боловсруулах (удаан, 5 секунд)
→ Хэрэглэгч 7+ секунд хүлээнэ! 😞
```

Хэрэв эдгээрийг **синхроноор** (Module 04-ийн request дотор) хийвэл хэрэглэгч бүгдийг хүлээнэ. Муу туршлага.

> 🔑 **Гол санаа:** Хэрэглэгчид **шууд хариу** хэрэгтэй (бүртгэл амжилттай). Имэйл, зураг боловсруулалт нь **хойшлуулж болох** — арын талд хийж болно.

---

## 2. Шийдэл — асинхрон боловсруулалт

Удаан ажлыг **хойшлуулж**, хэрэглэгчид шууд хариулна:

```
Хэрэглэгч бүртгүүлэв →
  1. DB-д хадгалах
  2. "Имэйл илгээ" даалгаврыг QUEUE-д durable publish хийх
  3. Queue хүлээн авсны дараа хэрэглэгчид хариулах ✅

Арын талд (хэрэглэгч хүлээхгүй):
  Worker queue-ээс даалгавар авч → имэйл илгээнэ, зураг боловсруулна
```

Хариуны бодит хугацаа DB/queue/network-оос хамаарна, гэхдээ имэйл дуусахыг хүлээхгүй. “Queue-д хийх”-ийг `await` хийхгүй орхивол publish fail болсон ч API амжилттай гэж худал хариулж болно.

---

## 3. Message Queue гэж юу вэ?

**Message queue** бол даалгавруудыг (message) хадгалж, дараалал үүсгэдэг систем. Producer (үүсгэгч) даалгавар хийнэ, consumer/worker (боловсруулагч) авч гүйцэтгэнэ.

```
┌──────────┐   даалгавар   ┌─────────┐   авах    ┌──────────┐
│ Producer │ ───────────→  │  QUEUE  │ ────────→ │  Worker  │
│ (API)    │               │ (дараалал)│          │ (арын тал)│
└──────────┘               └─────────┘           └──────────┘
```

> 📮 **Зүйрлэл:** Шуудангийн хайрцаг. Чи захидал хийгээд явна (producer), шуудан зөөгч дараа нь авч хүргэнэ (worker). Чи хүргэгдэхийг хүлээж зогсохгүй.

**Жишээ queue системүүд:** RabbitMQ, AWS SQS, Redis (Bull/BullMQ), Apache Kafka.

---

## 4. Background worker

**Worker** бол queue-ээс даалгавар авч, арын талд боловсруулдаг тусдаа процесс. API серверээс **тусдаа** ажиллана.

```javascript
// Producer (API сервер) — даалгавар queue-д нэмэх
import { Queue } from "bullmq";
import IORedis from "ioredis";
import { z } from "zod";

const RedisUrlSchema = z.string().url().refine(
  (value) => ["redis:", "rediss:"].includes(new URL(value).protocol),
  "REDIS_URL must use redis: or rediss:"
);
const redisUrl = RedisUrlSchema.parse(process.env.REDIS_URL);
const producerConnection = new IORedis(redisUrl, {
  maxRetriesPerRequest: 1, // API-г хязгааргүй hang хийхгүй; publish failure-г барина
});
const emailQueue = new Queue("emails", { connection: producerConnection });

const RegisterSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254),
  password: z.string().min(15).max(128),
}).strict();

app.post("/register", async (req, res) => {
  const input = RegisterSchema.parse(req.body);
  const user = await registerUser(input); // Argon2id, duplicate handling, safe fields

  await emailQueue.add(
    "welcome-email",
    { userId: user.id },
    {
      // BullMQ custom jobId-д ':' тэмдэг ашиглаж болохгүй.
      jobId: `welcome-${user.id}`,
      attempts: 5,
      backoff: { type: "exponential", delay: 1000 },
    }
  );

  res.status(201).json({ user: toSafeUserDto(user) });
});
```

```javascript
// Worker (тусдаа процесс) — даалгавар боловсруулах
import { Worker } from "bullmq";
import IORedis from "ioredis";
import { z } from "zod";

const RedisUrlSchema = z.string().url().refine(
  (value) => ["redis:", "rediss:"].includes(new URL(value).protocol),
  "REDIS_URL must use redis: or rediss:"
);
const redisUrl = RedisUrlSchema.parse(process.env.REDIS_URL);
const workerConnection = new IORedis(redisUrl, {
  // BullMQ Worker-ийн blocking connection-д шаардлагатай.
  maxRetriesPerRequest: null,
});

const worker = new Worker("emails", async (job) => {
  if (job.name === "welcome-email") {
    // job retry болж давтагдаж болно: provider idempotency key ашигла.
    await sendEmail(job.data.userId, { idempotencyKey: job.id });
  }
}, { connection: workerConnection });

async function shutdownWorker(signal) {
  logger.info({ signal, event: "worker_shutdown_started" });
  await worker.close(); // шинэ job авахгүй, идэвхтэй job дуусахыг хүлээнэ
  await workerConnection.quit();
}

process.once("SIGTERM", () => void shutdownWorker("SIGTERM"));
process.once("SIGINT", () => void shutdownWorker("SIGINT"));
```

API process shutdown хийхдээ эхлээд шинэ HTTP хүсэлт авахаа зогсоогоод `await emailQueue.close()` болон `await producerConnection.quit()` хийнэ. Production-д `rediss:`/private network, certificate verification, ACL-тай least-privilege credential, connection timeout/alert хэрэглэ; `REDIS_URL`-г код/log-д бүү хэвлэ. Redis/BullMQ broker-оо job durability шаардлагад тааруулан persistence/HA/backup-тай тохируул.

**Гол санаанууд:**
- Producer (API) даалгаврыг queue-д нэмээд **шууд хариулна**.
- Worker (тусдаа) даалгаврыг авч **арын талд** боловсруулна.
- Тэдгээр бие даан scale хийгдэнэ (олон worker нэмж болно).

> 🔑 Энэ загвар нь Module 02-ийн async-ийн **системийн түвшний** хувилбар. Async нь нэг процесс доторх; queue нь процесс/сервер хооронд, удаан/найдвартай ажилд.

### DB + queue dual-write ба Transactional Outbox

Дээрх сургалтын жишээнд DB commit амжилттай, queue publish fail бол user үүссэн ч email job алга болно. Queue түрүүлж publish хийгээд DB fail бол эсрэг зөрүү гарна. Чухал business event-д user/order өөрчлөлт ба `outbox` мөрийг **нэг DB transaction**-д бич:

```text
API transaction:  user/order write + outbox event write  → commit
Outbox relay:     unpublished rows → broker publish → published_at тэмдэглэх
Worker:           eventId-аар dedupe/idempotent side effect → ack
```

Relay publish хийчихээд `published_at` тавихаас өмнө унавал event дахин publish болно. Тиймээс consumer `eventId` unique record эсвэл downstream idempotency key ашиглах ёстой. Outbox нь distributed DB+broker transaction-аас зайлсхийж, at-least-once delivery-г удирдах түгээмэл pattern.

---

## 5. Хаана хэрэглэх вэ?

Queue/worker тохирох ажлууд:
- 📧 **Имэйл/мэдэгдэл** илгээх.
- 🖼️ **Зураг/видео** боловсруулах (resize, encode).
- 📊 **Тайлан** үүсгэх (удаан тооцоо).
- 🔄 **Гуравдагч тал** API дуудах (удаан, найдваргүй).
- 📤 **Bulk** үйлдэл (олон мянган бичлэг).
- ⏰ **Хуваарьт** ажил (cron).

> Ерөнхий дүрэм: **удаан**, **хэрэглэгч шууд хүлээх шаардлагагүй**, эсвэл **найдвартай дахин оролдох** хэрэгтэй ажлыг queue-д.

---

## 6. Queue-ийн давуу талууд

- ⚡ **Хурдан хариу** — хэрэглэгч удаан ажил хүлээхгүй.
- 🛡️ **Найдвартай болгож болно** — durable queue/message, producer confirm, ack/visibility timeout, retry зөв тохируулбал worker унахад дахин хүргэнэ.
- 📈 **Scale** — олон worker нэмж, ачааллыг даана.
- 🌊 **Buffer** — гэнэтийн их ачааллыг queue шингээнэ (worker аажмаар боловсруулна).
- 🔁 **Retry** — амжилтгүй даалгаврыг автоматаар дахин оролдоно.

Retry бүр аюулгүй гэсэн үг биш: poison message-д exponential backoff + max attempts + dead-letter queue, alert/replay runbook хэрэгтэй. Queue full/lag өсөхөд producer backpressure (429/503, түр хадгалалт, load shedding)-аа тодорхойл.

---

## 7. Delivery semantics ба idempotency

- **At-most-once** — дахин хүргэхгүй; алдагдаж болно.
- **At-least-once** — ack хүртэл retry; нэг message олон удаа ирж болно. Практикт өргөн хэрэглэгддэг.
- **Exactly-once** — broker-ийн хүрээнд тодорхой нөхцөлд боломжтой claim байж болох ч DB/API/email зэрэг end-to-end side effect автоматаар exactly-once болдоггүй.

Тиймээс consumer-оо **idempotent** болго: stable `eventId`, inbox/processed-event unique constraint, conditional update, provider idempotency key ашигла. Ack-ийг side effect durable commit болсны **дараа** хий. Processing timeout-аас урт visibility/lock renewal тохируул; үгүй бол удаан job зэрэг давхар ажиллаж болно.

---

## 8. Pub/Sub загвар

**Pub/Sub**-д нэг event-ийг **олон** subscriber хүлээн авна. Энэ нь work queue-ийн “нэг job-ийг нэг consumer group боловсруулна” semantics-аас өөр; durability/replay нь сонгосон broker/product-оос хамаарна:

```
                    ┌─ Subscriber 1 (имэйл илгээх)
Publisher → Event ──┼─ Subscriber 2 (analytics бичих)
"user-registered"   └─ Subscriber 3 (Slack мэдэгдэх)
```

**Queue vs Pub/Sub:**
- **Queue** — нэг даалгаврыг **нэг** worker авна (ажил хуваах).
- **Pub/Sub** — нэг event-ийг **олон** subscriber авна (мэдэгдэх).

> Module 12-08-ийн Redis Pub/Sub нь online fan-out боловч offline consumer-д durable backlog/replay өгдөггүй. Kafka-compatible log, queue, topic+subscription бүр retention/consumer-group/ack semantics өөр тул “pub/sub = durable queue” гэж бүү таа.

---

## 9. Бодит жишээ — видео платформ

YouTube шиг видео платформ queue-г ингэж ашиглана:

```
1. Хэрэглэгч видео байршуулав → шууд "хүлээн авлаа" хариу
2. Queue-д даалгавруудыг нэмэв:
   - Видеог олон чанарт хөрвүүлэх (1080p, 720p, 480p)
   - Thumbnail үүсгэх
   - Subtitle боловсруулах
3. Олон worker эдгээрийг арын талд (минут-цаг) боловсруулна
4. Дууссаны дараа хэрэглэгчид мэдэгдэнэ
```

> Хэрэглэгч видео хөрвүүлэлт дуустал (удаан) хүлээхгүй — шууд хариу авч, арын талд боловсрогдоно. Энэ бол queue-ийн сонгодог хэрэглээ.

---

## 📝 Дүгнэлт

- Удаан үйлдэл (имэйл, видео) синхроноор хийвэл хэрэглэгчийг хүлээлгэнэ.
- **Асинхрон боловсруулалт** — удаан ажлыг **хойшлуулж**, хэрэглэгчид шууд хариулна.
- **Message queue** — durability/ack/retry тохиргоотой broker-д producer publish, worker боловсруулж durable commit-ийн дараа ack хийнэ.
- Worker нь API-аас **тусдаа** процесс, бие даан scale хийгдэнэ.
- Хэрэглээ: имэйл, зураг/видео, тайлан, гуравдагч API, bulk, cron.
- Delivery ихэвчлэн at-least-once: idempotency/dedupe, DLQ, backpressure/lag monitoring заавал төлөвлө.
- DB + broker dual-write-д transactional outbox; **Pub/Sub** fan-out-ийн durability product-оос хамаарна.

---

## ✅ Дасгал

1. Синхрон vs асинхрон боловсруулалтыг бүртгэлийн жишээгээр тайлбарла.
2. Message queue-ийн producer, queue, worker гурвыг тайлбарла.
3. Дараах ажлуудаас аль нь queue-д тохирохыг сонго: нэвтрэх шалгах, имэйл илгээх, видео хөрвүүлэх, профайл унших, тайлан үүсгэх.
4. At-most-once, at-least-once, end-to-end exactly-once claim-ийн ялгааг тайлбарла.
5. Worker-ээ eventId-аар idempotent болгож, ack/retry/DLQ дарааллыг зур.
6. DB write + queue publish dual-write gap-ийг transactional outbox-аар шийдэх урсгал зур.
7. Queue ба ephemeral Pub/Sub-ийн ялгааг тайлбарла.
8. Capstone-д ямар ажлыг queue-д хийх, queue unavailable үед API яахыг шийд.

---

➡️ Дараагийн хичээл: [`06-api-design-microservices.md`](./06-api-design-microservices.md)
