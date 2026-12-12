# 08 — Reconnection, Redis, масштаб, production

> Чат апп локалд ажиллаж байна. Гэхдээ мянган хэрэглэгч, олон сервер бол яах вэ? Энэ хичээлд real-time апп-ийг production-д найдвартай, масштаблахуйц болгох аргуудыг үзнэ.

## 🎯 Зорилго

- Reconnection (холболт тасрах) зохицуулах
- Олон сервер дэх асуудал, Redis adapter
- Production-ийн анхаарах зүйлс
- Гүйцэтгэл, аюулгүй байдал

---

## 1. Reconnection — холболт тасрах

Бодит ертөнцөд холболт **тасардаг**: сүлжээ муудах, сервер дахин эхлэх, утас унтрах. Socket.IO нь автомат reconnect хийдэг, гэхдээ зөв тохируулах хэрэгтэй.

```javascript
// Client — reconnect тохиргоо
const socket = io("http://localhost:3000", {
  withCredentials: true,
  reconnection: true,           // автомат reconnect (default true)
  reconnectionAttempts: 5,      // хэдэн удаа оролдох
  reconnectionDelay: 1000,      // эхний оролдлогын хүлээлт (мс)
  reconnectionDelayMax: 5000,   // дээд хүлээлт
});

socket.on("connect", () => console.log("Холбогдлоо"));
socket.on("disconnect", (reason) => console.log("Салав:", reason));
socket.io.on("reconnect", (attempt) => console.log(`Дахин холбогдлоо (${attempt})`));
socket.io.on("reconnect_attempt", () => console.log("Дахин оролдож байна..."));
```

> 🔑 Socket.IO reconnect delay-ийг backoff + jitter-ээр өсгөдөг. Reconnect бүр шинэ handshake auth хийнэ; cookie хугацаа дууссан бол хязгааргүй retry хийхийн оронд `connect_error`-оор login UI руу шилжүүл.

### Reconnect дараах төлөв сэргээх

Дахин холбогдоход хэрэглэгчийг өрөөнд **дахин нэгтгэх** хэрэгтэй:

```javascript
socket.on("connect", () => {
  socket.timeout(5000).emit("join-room", { roomId: currentRoomId }, (error, result) => {
    if (error || !result?.ok) showRoomError();
  });
});
```

> Reconnect нь шинэ холболт тул room-ийн гишүүнчлэл алдагдана. `connect` event дээр server-side authorization-тай join-оо дахин хийнэ. Reconnect завсарт event алдагдаж/давхардаж болно: DB history-г cursor/message id-аар нөхөж тат, client idempotency key/ack хэрэгтэй эсэхээ domain-оор шийд. “Connected” гэдэг нь бүх event баталгаатай хүрсэн гэсэн үг биш.

---

## 2. Олон серверийн асуудал

Апп өсөхөд **нэг сервер хүрэлцэхгүй** болж, олон сервер (instance) ажиллуулна (horizontal scaling). Гэхдээ энд асуудал гарна:

```
        ┌─ Server A ─ [User 1, User 2]
Load    │
Balancer┤
        └─ Server B ─ [User 3, User 4]

User 1 (Server A) мессеж илгээв.
→ io.emit зөвхөн Server A-гийн хэрэглэгчдэд (User 2) хүрнэ.
→ User 3, 4 (Server B) хүлээж АВАХГҮЙ! 🔥
```

> ⚠️ Олон сервер дээр `io.emit` нь зөвхөн **тэр серверийн** холболтуудад хүрнэ. Өөр сервер дэх хэрэглэгчид мессеж хүлээж авахгүй. Энэ бол масштаблахад гарах гол асуудал.

---

## 3. Шийдэл — Redis adapter

**Redis** (хурдан, санах ойн өгөгдлийн сан) нь серверүүдийн хооронд "гүүр" болж, мессежийг бүх сервер рүү тараана:

```bash
npm install @socket.io/redis-adapter redis
```

```javascript
import { createAdapter } from "@socket.io/redis-adapter";
import { createClient } from "redis";

const pubClient = createClient({ url: process.env.REDIS_URL });
const subClient = pubClient.duplicate();

await pubClient.connect();
await subClient.connect();

io.adapter(createAdapter(pubClient, subClient));  // Redis adapter залгах
```

Одоо `io.emit`, `io.to(room).emit` нь **бүх сервер** дээрх хэрэглэгчдэд хүрнэ:

```
Server A ─┐
          ├─ Redis (pub/sub) ─ мессежийг бүх сервер рүү тараана
Server B ─┘

User 1 (A) мессеж → Redis → Server A БА B → бүх хэрэглэгч хүлээж авна ✅
```

> 🔑 Redis adapter нь серверүүдийг **pub/sub**-аар холбодог түгээмэл сонголт. Pub/sub нь durable message queue биш: offline client-ийн history/guaranteed delivery-г DB эсвэл stream/queue-ээр тусад нь шийднэ. Adapter болон Socket.IO version-ийн compatibility, connection-state-recovery support-ийг албан ёсны docs-оос шалга.

---

## 4. Sticky sessions (load balancer)

Socket.IO-ийн HTTP long-polling transport идэвхтэй, олон сервертэй үед нэг session-ийн дараалсан HTTP хүсэлт нэг instance рүү очих **sticky session** хэрэгтэй. Хэрэв зөвхөн WebSocket transport ашиглавал нэг TCP connection тул sticky routing-ийн энэ шаардлага байхгүй, гэхдээ proxy upgrade/timeouts зөв байх ёстой.

> Load balancer дээр cookie-based affinity ихэвчлэн IP hash-аас найдвартай. Provider өөрөө зохицуулна гэж бүү таа: сонгосон hosting/load balancer-ийн WebSocket, polling, affinity баримтыг шалгаж, хоёр instance-ээр бодитоор турш.

---

## 5. Гүйцэтгэлийн зөвлөмж

- 📦 **Өгөгдлийг жижиг байлга** — зөвхөн хэрэгтэйг илгээ (том объект биш).
- 🏠 **Room ашигла** — `io.emit` (бүгдэд) биш, `io.to(room)` (зөвхөн хэрэгтэйд).
- ⏱️ **Throttle/debounce** — `typing` зэрэг олон давтагдах event-ийг хязгаарла.
- 🗜️ **Том файл socket-оор бүү зөө** — object storage-д HTTP upload хийж, socket-оор зөвхөн metadata/URL event дамжуул.
- 🧹 **Холболт цэвэрлэ** — салсан socket-ийн listener, Map-аас устга (memory leak).
- 📊 **Хяналт** — холболтын тоо, мессежийн хурдыг хяна.
- 🌊 **Backpressure/хязгаар** — payload size, queue depth, per-event timeout, slow consumer бодлого тогтоо.

---

## 6. Аюулгүй байдал (Module 07-06 сэргээлт)

- 🔐 **Auth заавал** (Module 12-06) — токенгүй холболт татгалзах.
- ✅ **Server-side validation** — client-ийн илгээсэн өгөгдлийг шалга (Module 04-06). Client-д **хэзээ ч бүү итгэ**.
- 🚦 **Rate limiting** — нэг socket хэт олон мессеж илгээхээс сэргийлэх (spam).
- 🔒 **wss://** — production-д шифрлэгдсэн (Module 12-02).
- 🛡️ **Authorization** — өрөө/үйлдэлд эрх шалгах (Module 12-06).
- 🧼 **Output safety** — text-ийг React interpolation-оор escape хий; HTML зөвшөөрөх шаардлагатай үед allowlist sanitizer хэрэглэ. `dangerouslySetInnerHTML`-д raw chat text бүү өг.

```javascript
function createFixedWindowLimiter({ limit, windowMs }) {
  let windowStartedAt = Date.now();
  let count = 0;

  return function consume() {
    const now = Date.now();
    if (now - windowStartedAt >= windowMs) {
      windowStartedAt = now;
      count = 0;
    }
    if (count >= limit) return false;
    count += 1;
    return true;
  };
}

// connection handler дотор нэг socket-д нэг limiter үүсгэнэ.
const consumeMessageQuota = createFixedWindowLimiter({ limit: 10, windowMs: 1000 });

// Тусдаа send-message listener БҮҮ нэм. Үндсэн validated handler дотор,
// DB write/broadcast-аас өмнө limiter-ээ дуудна.
onValidatedEvent(socket, "send-message", SendMessageSchema, async (data, reply) => {
  if (!consumeMessageQuota()) {
    return reply({ ok: false, code: "RATE_LIMITED" });
  }
  await saveAndBroadcastAuthorizedMessage(data, reply);
});
```

Энэ closure socket disconnect болоход GC-д орно. Олон tab/device болон олон instance даяар **user-level** quota хэрэгтэй бол authenticated user id-гаар Redis-backed limiter хэрэглэ. IP-г proxy trust тохиргоогүйгээр шууд үнэн гэж бүү итгэ.

---

## 7. Deploy хийх (Module 10-07 сэргээлт)

Real-time апп-ийг deploy хийхэд:

- **Backend:** сонгосон runtime нь удаан наст WebSocket, upgrade, idle timeout, affinity/scale-out-ийг дэмждэг эсэхийг албан ёсны docs-оос шалга.
- **Redis-compatible service:** олон server instance хэрэгтэй үед adapter compatibility, TLS, auth, region, quota-г шалга.
- **Frontend:** static hosting байж болно; socket endpoint URL/origin/cookie topology-оо тохируул.
- **CORS:** production frontend хаягт тохируул (Module 04-09).
- **wss://** — HTTPS дээр автоматаар.

> 💡 Нэг instance-д Redis adapter шаардлагагүй. Provider/plan-ийн WebSocket болон pricing claim хурдан өөрчлөгддөг тул нэрээр нь “дэмжинэ/үнэгүй” гэж таахгүй, deploy хийх өдрийн docs + smoke test-ээр баталгаажуул.

---

## 8. Хэзээ юу хэрэгтэй вэ? (дүгнэлт)

| Хэмжээ | Шийдэл |
|--------|--------|
| Жижиг (нэг сервер) | Socket.IO дангаар, reconnect |
| Дунд (олон сервер) | + Redis adapter; polling ашиглавал sticky sessions |
| Том | + хяналт, rate limit, оптимизаци, тусгай дэд бүтэц |

> 🔑 **Эхэндээ хэт төвөгтэй болгох хэрэггүй** (Module 11-01-ийн scope). Нэг сервер + Socket.IO-гоор эхэл. Хэрэглэгч өсөж, нэг сервер хүрэлцэхгүй болоход л Redis adapter нэм. "Эхлээд ажиллуул, дараа нь масштабла."

---

## 📝 Дүгнэлт

- **Reconnection** — Socket.IO автомат (exponential backoff). `connect` дээр room-д дахин ор.
- **Олон сервер асуудал:** `io.emit` зөвхөн тэр серверт хүрнэ → бусад серверийн хэрэглэгч алдагдана.
- **Redis adapter** — серверүүдийг pub/sub-аар холбож, мессежийг бүгдэд тараана (horizontal scale).
- **Sticky sessions** — long-polling transport + олон instance үед; WebSocket-only бол proxy upgrade/timeouts чухал.
- Гүйцэтгэл: жижиг өгөгдөл, room, throttle, цэвэрлэгээ.
- Аюулгүй (Module 07-06): auth, server-side validation, rate limit, wss, sanitize.
- Deploy: runtime/load balancer/Redis service-ийн WebSocket, affinity, TLS, quota, compatibility-г тухайн өдрийн албан ёсны docs + multi-instance smoke test-ээр баталгаажуул. Нэг instance-д adapter хэрэггүй.

---

## ✅ Дасгал

1. Client reconnect тохиргоо нэм, сервер дахин эхлүүлж reconnect ажиллахыг ажиглаа.
2. `connect` event дээр өрөөнд дахин орох логик нэм.
3. Энгийн rate limit (секундэд N мессеж) бич.
4. Server-side validation нэм (хоосон/урт мессеж татгалзах).
5. (Сонголт) Redis adapter тохируулж, хоёр сервер instance ажиллуулж, хооронд мессеж дамжихыг шалга.
6. Бод: чиний чат апп хэдэн хэрэглэгч хүртэл нэг сервер дээр ажиллах вэ? Redis хэзээ хэрэгтэй болох вэ?

---

## 🎉 Модуль 12 дууслаа!

Чи одоо:
- ✅ Real-time аргуудыг (polling, SSE, WebSocket) ялгадаг
- ✅ WebSocket протоколыг гүн ойлгосон (handshake, frame, raw ws)
- ✅ Socket.IO-гоор сервер, client бүтээдэг
- ✅ Rooms, broadcasting, namespaces ашигладаг
- ✅ WebSocket холболтыг JWT-ээр хамгаалдаг
- ✅ Бодит real-time чат апп бүтээсэн
- ✅ Production-д масштаблах (Redis, reconnect) аргыг мэддэг

**Чи одоо real-time апп бүтээх чадвартай боллоо — чат, мэдэгдэл, амьд хяналт, хамтын ажиллагаа!** Энэ нь чиний full-stack ур чадварыг бүр өргөжүүлж, орчин үеийн интерактив апп бүтээх боломж олгоно.

---

➡️ Гол курс руу буцах: [`../README.md`](../README.md)

💡 **Цаашид:** энэ real-time мэдлэгээ Capstone (Module 11) төсөлдөө нэмж болно — жнь: Task Manager-т "хамтрагчид real-time шинэчлэл харах", эсвэл мэдэгдлийн систем. Build, build, build! 🚀
