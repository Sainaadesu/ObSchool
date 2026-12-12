# 08 — Reconnection, Redis, масштаб, production

> Чат апп локалд ажиллаж байна. Гэхдээ мянган хэрэглэгч, олон сервер бол яах вэ? Энэ хичээлд real-time апп-ийг production-д найдвартай, масштаблахуйц болгох аргуудыг үзнэ.

## 🎯 Зорилго

- Reconnection ба тасарсан завсрын message recovery-г ялгаж шалгах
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

> Socket.IO reconnect delay-ийг backoff + jitter-ээр өсгөдөг. Эндхийн fresh connection дээр auth middleware дахин ажиллана. Connection-state-recovery ашиглавал амжилттай сэргэлтийн үед `skipMiddlewares: true` нь middleware-ийг алгасаж болох тул «reconnect бүр auth дахин хийнэ» гэж ерөнхийлөхгүй. `skipMiddlewares: false` policy, stream/event-ийн expiry/revocation/room эрхийн шалгалтаа тусад нь батал; cookie хугацаа дууссан бол хязгааргүй retry хийхийн оронд `connect_error`-оор login UI руу шилжүүл. [Socket.IO — skipMiddlewares option](https://socket.io/docs/v4/connection-state-recovery/#skipmiddlewares-option) — 2026-11-12-нд нээж шалгав.

### Reconnect дараах төлөв сэргээх

Энд тусгай connection-state-recovery тохируулаагүй энгийн fresh connection-ийг үзэж байна. Дахин холбогдоход хэрэглэгчийг өрөөнд **дахин нэгтгэж**, эрхийг сервер дээр дахин шалгана:

```javascript
socket.on("connect", () => {
  socket.timeout(5000).emit("join-room", { roomId: currentRoomId }, (error, result) => {
    if (error || !result?.ok) showRoomError();
  });
});
```

Socket.IO-ийн connection-state-recovery-г тусад нь идэвхжүүлж, дэмжих adapter ашигласан үед room/packet-ийн төлөв сэргэж болно. Гэвч recovery үргэлж амжилттай биш; `socket.recovered` ба бүтэлгүй сэргэлтийн замыг ялгана. Доорх ажил нь recovery амжилтгүй болсон үед ч апп өөрийн өгөгдлөө нийцүүлэх хэрэгцээг харуулна. [Socket.IO4 — Connection state recovery](https://socket.io/docs/v4/connection-state-recovery/) — 2026-11-12-нд нээв.

### Нэмэлт тайлбар: «холбогдлоо» гэдэг нь «бүх мессеж байна» гэсэн үг үү?

А ба Б хоёр `study` өрөөнд байна. Сервер мессеж бүрийг эхлээд хадгалж, нэг тогтвортой `id` ба энэ өрөөний дарааллыг илэрхийлэх `sequence` өгдөг **зохиомол гэрээ** авъя. Манай гурван мессеж 101,102,103 гэсэн sequence-тэй. `id` нь давхар ирсэн нэг мессежийг танихад, `sequence` нь жагсаалтыг эрэмбэлэхэд хэрэглэгдэнэ. DB-ийн дурын auto-increment ID нь бүх системд commit-ийн дараалал/цоорхойгүй цуваа гэсэн баталгаа биш; энд өөрийн өрөөний event-log гэрээг л ашиглаж байна.

| Алхам | Серверийн хадгалсан түүх | Б-ийн харагдах зүйл |
|---|---|---|
| Хоёул эхний мессежийг авсан |101|101; сүүлд бүрэн баталсан цэг 101|
| Б-ийн холболт тасарсан; А дахин илгээсэн |101,102|101 хэвээр|
| А гурав дахь мессеж илгээсэн |101,102,103|101 хэвээр|
| Б дахин холбогдсон |101,102,103|`connected` болсон ч 102/103 автоматаар бий болсон нь батлагдаагүй|

Socket.IO анхдагчаар тасарсан client-д серверийн өмнөх бүх event-ийг хадгалж нөхөж өгдөггүй. Мессежүүд **ирсэн бол** дарааллыг хадгалах ба мессеж **заавал ирэх** хоёр өөр баталгаа. [Delivery guarantees — At most once / From server to client](https://socket.io/docs/v4/delivery-guarantees/) — 2026-11-12-нд нээж шалгав.

### Түүх нөхөх жижиг гэрээ ба давхар мессеж

Б серверт «`study` өрөөнд 101-ийн дараах түүхийг өг» гэж хүснэ. Сервер эхлээд Б-ийн одоогийн room эрхийг шалгана. Дараа нь хадгалсан түүхээс 102,103-ыг өгнө. Сүүлд **бүрэн шалгасан** байрлалыг заах ийм утгыг энд cursor гэж нэрлэе. Түүх олон хуудастай бол бүх хуудас дуусахаас өмнө cursor-оо хамгийн их харагдсан дугаар болгож ахиулахгүй.

Live event болон history response давхцах боломжтой. Жишээлбэл live103 түрүүлж ирээд, дараа нь history102,103 ирлээ. Нэг immutable message-ийн ижил `id` дахин ирвэл нэг л удаа харагдуулах хэрэгтэй. Дараах function нь **аль хэдийн schema/эрхээр шалгагдсан, id бүр нэг өөрчлөгдөхгүй event заадаг** өгөгдлийг шинэ array болгон нэгтгэдэг сургалтын жишээ:

```javascript
function mergeMessages(current, incoming) {
  const combined = [...current, ...incoming];
  return combined
    .filter((message, index) =>
      combined.findIndex((item) => item.id === message.id) === index)
    .toSorted((left, right) => left.sequence - right.sequence);
}

const first = { id: "m101", sequence: 101, text: "Эхэлье" };
const second = { id: "m102", sequence: 102, text: "Жишээг уншлаа" };
const third = { id: "m103", sequence: 103, text: "Асуулт байна" };
const afterLive = mergeMessages([first], [third]);
const afterHistory = mergeMessages(afterLive, [second, third]);
console.log(afterHistory.map((message) => message.sequence)); // [101, 102, 103]
console.log(mergeMessages(afterHistory, [second, third]).length); // 3
```

Оролтын array/object-уудыг function өөрчлөхгүй; жижиг жагсаалтын ойлгомжтой жишээ учраас давхар loop-ийн зардлыг энд зөвшөөрсөн. Том түүхэд index/Map болон page/window-ийн бодлого тусад нь хэрэгтэй. Нэг `id`-тай өөрчлөгдсөн message ирдэг edit/delete домэйнд энэ first-copy дүрэм хангалтгүй; version/update event-ийн гэрээ нэмнэ.

**Чухал зааг:** `afterLive` дээр 103 харагдлаа гээд 102 ирсэн гэж мэдэхгүй. Энэ жишээнд баталсан cursor101 хэвээр. History-ийн бүрэн хуудаснууд 101-ийн дараахаас серверийн заасан тогтвортой дээд цэг 103 хүртэл нийцсэний дараа л cursor103 болно. Server талд history ба live урсгалын завсар event алдахгүй захиалга/буфер/дээд цэгийн гэрээ хэрэгтэй; зөвхөн дээрх UI merge function үүнийг бүтээхгүй. Cursor хуучирч түүх устсан бол сервер explicit resync/snapshot шаардлага өгч, UI «бүрэн сэргэв» гэж худал хэлэхгүй.

Мөн UI дээр давхардлыг арилгах нь серверт хоёр ижил мессеж хадгалагдахаас хамгаалахгүй. Client→server retry шаардсан домэйнд тогтвортой client message key, серверийн duplicate guard ба durable save-ийн дараах ack хэрэгтэй. Redis adapter нэмсэн ч эдгээр бизнесийн баталгаа автоматаар үүсэхгүй.

### Өөрийн хоёр client-ээр шалгах ажил

Өмнөх chat app-ийн А ба Б client-ийг ашигла. Б 101 хүртэл түүхтэй үед түүний сүлжээг салгаж, А-гаар 102/103 илгээ. Б дахин холбогдоход history нөх; history response-ийг зориуд саатуулж live event түрүүлж ирэх замыг тусад нь давт. Code хараахан бэлэн биш бол эхлээд timeline/гэрээ/fixture-ээр гаргаж болно, гэхдээ үүнийг browser/server туршилт давсан гэж бүртгэхгүй.

| Шалгах нөхцөл | Хүлээн авах шалгуур |
|---|---|
| Б тасарсан завсрын 102/103 | Эрхтэй history-оос нөхөгдөж, зөв дарааллаар нэг нэг харагдана.|
| Live103 → history102/103 → дахин ижил history | Duplicate row үүсэхгүй; input fixture өөрчлөгдөхгүй.|
| History timeout эсвэл дутуу хуудас | Confirmed cursor101 хэвээр; retry/sync төлөвтэй, «бүрэн сэргэв» гэж бичихгүй.|
| Б-ийн room эрх цуцлагдсан | Reconnect/history хоёр замаар ч өрөөний хувийн түүх буцахгүй.|

**Бие даасан өөрчилсөн кейс:** шинэ өрөөнд 201 хүртэл түүх батлагдсан. Offline үед 202/203 үүсэж, reconnect-ийн дараа live204 history-оос түрүүлж ирнэ; history хоёр хуудастай, эхний хуудасны хариу давтагдана. Timeline, cursor хэзээ ахих дүрэм, retry/error-ийн acceptance cases гарга. Өөрийн хэрэгжүүлэлтээр live/history давхцал ба нэг page уналтыг шалга; max-seen event-ийг confirmed cursor-той андуураагүй байх ёстой. Бэлэн recovery server/client-ийн шийдлийг энд өгөөгүй.

Бэлтгэлийн шалгалт, 2026-11-12: Node v24.13.1 дээр дээрх merge жишээний out-of-order/replay/empty/input-өөрчлөгдөөгүй нөхцөлийг assertions-аар шалгасан. Энэ нь Socket.IO transport, DB commit order, хоёр browser client, room authorization, recovery/adapter-ийн runtime шалгалт биш; тэдгээр нь өөрийн app дээр шалгах үлдсэн хүрээ.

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

- **Reconnection** нь холболт сэргэх; **history recovery** нь өгөгдөл бүрэн нийцэх өөр ажил. Fresh connection-д эрхтэй join, амжилтгүй recovery-д history/resync зам хэрэгтэй.
- Live/history давхцлыг stable message ID-гаар ялгаж, confirmed cursor-ийг бүрэн нийцсэн цэгт л ахиул. Нэг UI merge function нь end-to-end delivery баталгаа биш.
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
7. Дээрх гурван мессежийн worked example-ийг ажиллуулаад,201–204 гэсэн **өөрчилсөн** case-ийн two-client timeline ба тестийн нотолгоогоо гарга. Алдаа/timeout/room эрхийн кейсийг зөвхөн reconnect success-ээр орлуулахгүй.

---

## 🎉 Модуль 12 дууслаа!

Өөрийн код, тайлбар, сөрөг кейсээр нотлох чадварууд:
- ✅ Real-time аргуудыг (polling, SSE, WebSocket) ялгадаг
- ✅ WebSocket протоколыг гүн ойлгосон (handshake, frame, raw ws)
- ✅ Socket.IO-гоор сервер, client бүтээдэг
- ✅ Rooms, broadcasting, namespaces ашигладаг
- ✅ WebSocket холболтыг JWT-ээр хамгаалдаг
- ✅ Бодит real-time чат апп бүтээсэн
- ✅ Production-д масштаблах (Redis, reconnect) аргыг мэддэг

Дээрхийг өөрийн app, сөрөг кейс, тайлбараар баталсан үед real-time боломж бүтээх сууриа нотолно. Merge жишээний Node test нь хоёр client-ийн delivery/recovery нотолгоог орлохгүй.

---

➡️ Гол курс руу буцах: [`../README.md`](../README.md)

💡 **Цаашид:** энэ real-time мэдлэгээ Capstone (Module 11) төсөлдөө нэмж болно — жнь: Task Manager-т "хамтрагчид real-time шинэчлэл харах", эсвэл мэдэгдлийн систем. Build, build, build! 🚀
