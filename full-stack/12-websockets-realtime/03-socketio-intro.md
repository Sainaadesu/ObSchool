# 03 — Socket.IO сервер, event, emit/on

> Raw WebSocket-ийн дээр баригдсан, бодит апп-д бэлэн хэрэгсэл. Socket.IO нь reconnect, room, fallback зэргийг автоматаар хийж, real-time хөгжүүлэлтийг хялбар болгоно.

## 🎯 Зорилго

- Socket.IO гэж юу вэ, raw `ws`-ээс юугаараа дээр вэ
- Socket.IO сервер тохируулах (Express-тэй)
- Event илгээх/хүлээн авах (`emit`/`on`)

---

## 1. Socket.IO гэж юу вэ?

**Socket.IO** бол WebSocket дээр баригдсан, real-time апп-д зориулсан сан. Module 12-02-ийн raw `ws`-д дутагдаж байсан зүйлсийг бэлэн өгдөг:

- 🔄 **Автомат reconnect** — холболт тасрахад өөрөө дахин холбогдоно.
- 📉 **Fallback** — WebSocket дэмжихгүй орчинд long polling руу автоматаар шилжинэ.
- 🏷️ **Event систем** — нэртэй event (`"message"`, `"typing"`) илгээх/хүлээх.
- 🏠 **Rooms** — хэрэглэгчдийг бүлэглэх (Module 12-05).
- 📡 **Broadcasting** — бүгд/тодорхой бүлэгт илгээх.

> 🔑 Socket.IO нь "WebSocket-ийг ашиглахад хялбар болгосон давхарга". Бараг бүх Node real-time апп үүн дээр тогтдог. (Тэмдэглэл: Socket.IO нь цэвэр WebSocket биш — өөрийн протоколтой, тийм болохоор client тал ч Socket.IO ашиглах ёстой.)

---

## 2. Сервер тохируулах (Express-тэй)

Module 04-ийн Express сервертэй хослуулна:

```bash
npm install express socket.io
```

```javascript
// server.js
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";

const app = express();
const httpServer = createServer(app);          // Express-ийг HTTP сервер болгох
const io = new Server(httpServer, {
  cors: { origin: "http://localhost:5173" },   // frontend (Module 04-09)
});

// Socket.IO холболтууд
io.on("connection", (socket) => {
  console.log("Хэрэглэгч холбогдлоо:", socket.id);

  socket.on("disconnect", () => {
    console.log("Хэрэглэгч салав:", socket.id);
  });
});

httpServer.listen(3000, () => console.log("http://localhost:3000"));
```

**Гол санаанууд:**
- `createServer(app)` — Express-ийг HTTP сервер болгож, Socket.IO-той хуваалцана (нэг порт дээр HTTP + WebSocket).
- `new Server(httpServer, { cors })` — Socket.IO сервер. **CORS заавал** (Module 04-09, frontend өөр порт).
- `io.on("connection", socket => ...)` — шинэ client холбогдох бүрт. `socket` нь тэр client.
- `socket.id` — client бүрийн **давтагдашгүй ID** (автомат).

> 💡 Express route (Module 04) ба Socket.IO нэг сервер дээр зэрэг ажиллана — REST API + real-time хослуулж болно.

---

## 3. Event систем — `emit` ба `on`

Socket.IO-ийн зүрх бол **нэртэй event**. Raw `ws`-д бүгд "message" байсан бол, энд өөр өөр нэртэй event ашиглана.

- **`emit(нэр, өгөгдөл)`** — event **илгээх**.
- **`on(нэр, callback)`** — event **хүлээн авах**.

```javascript
// СЕРВЕР
io.on("connection", (socket) => {
  // Client-аас "chat-message" event хүлээх
  socket.on("chat-message", (msg) => {
    console.log("Мессеж:", msg);
  });

  // Энэ client руу "welcome" event илгээх
  socket.emit("welcome", { text: "Тавтай морил!" });
});
```

```javascript
// CLIENT (дараагийн хичээлд дэлгэрэнгүй)
socket.emit("chat-message", "Сайн уу!");        // серверт илгээх

socket.on("welcome", (data) => {                 // серверээс хүлээх
  console.log(data.text);
});
```

> 🔑 **Event нэр** нь client ба server **таарах** ёстой. Server `on("chat-message")` хүлээж байвал, client `emit("chat-message")` илгээнэ. Энэ нь Module 04-ийн REST endpoint шиг "гэрээ" (contract).

---

## 4. Өгөгдөл дамжуулах

Event-тэй хамт ямар ч өгөгдөл (string, объект, массив) дамжуулж болно — Socket.IO автоматаар serialize хийнэ:

```javascript
// Объект дамжуулах
socket.emit("user-joined", {
  userId: "123",
  name: "Bat",
  timestamp: Date.now(),
});

// Хүлээн авах тал
socket.on("user-joined", (user) => {
  console.log(`${user.name} нэгдлээ`);
});
```

### Acknowledgement (хариу баталгаа)

Event илгээгээд "хүрсэн үү" гэдгийг мэдэхийг хүсвэл callback ашиглана:

```javascript
// Client
socket.emit("save-message", msg, (response) => {
  console.log("Сервер хариулав:", response);  // баталгаа
});

// Server
socket.on("save-message", (msg, callback) => {
  // ... хадгалах ...
  callback({ status: "ok", id: 42 });  // буцааж баталгаа илгээх
});
```

> Acknowledgement нь "мессеж амжилттай хадгалагдсан уу?" гэх мэт баталгаа хэрэгтэй үед тустай (REST-ийн response-той төстэй санаа).

---

## 5. Илгээх төрлүүд (preview)

Socket.IO-д хэд хэдэн "хаашаа илгээх" арга бий (Module 12-05-д дэлгэрэнгүй):

```javascript
// 1. Зөвхөн ЭНЭ client руу
socket.emit("event", data);

// 2. БҮХ client руу (илгээгчийг ОРУУЛААД)
io.emit("event", data);

// 3. Илгээгчээс БУСАД бүгд рүү (broadcast)
socket.broadcast.emit("event", data);
```

Эдгээрийн ялгаа чухал:
- `socket.emit` — өөртөө л.
- `io.emit` — бүгдэд (өөрийгөө оруулаад).
- `socket.broadcast.emit` — өөрөөсөө бусдад.

> Жишээ: чатад мессеж илгээхэд — өөрийнхөө дэлгэцэнд аль хэдийн харагдсан тул `socket.broadcast.emit`-ээр **бусдад** л дамжуулна. Эсвэл `io.emit`-ээр бүгдэд (сервер л эх сурвалж бол).

---

## 6. Бүрэн жишээ — энгийн чат сервер

```javascript
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "http://localhost:5173" },
});

io.on("connection", (socket) => {
  console.log("Холбогдлоо:", socket.id);

  // Мессеж ирэхэд → бүгдэд дамжуулах
  socket.on("chat-message", (msg) => {
    io.emit("chat-message", {
      id: socket.id,
      text: msg,
      time: new Date().toISOString(),
    });
  });

  socket.on("disconnect", () => {
    console.log("Салав:", socket.id);
  });
});

httpServer.listen(3000, () => console.log("Сервер: http://localhost:3000"));
```

Юу болж байна:
1. Client холбогдоно.
2. Client `chat-message` илгээнэ.
3. Сервер хүлээж аваад, `io.emit`-ээр **бүх** client руу дамжуулна.
4. Бүх client мессежийг хүлээж аваад харуулна.

> Энэ серверийг client-тэй холбохыг дараагийн хичээлд (React) үзнэ.

---

## 📝 Дүгнэлт

- **Socket.IO** — WebSocket дээрх сан: автомат reconnect, fallback, event, rooms (raw `ws`-ийн дутууг нөхдөг).
- Сервер: `createServer(app)` + `new Server(httpServer, { cors })`. Express-тэй нэг порт.
- `io.on("connection", socket => ...)` — шинэ client. `socket.id` — давтагдашгүй ID.
- **Event:** `emit(нэр, өгөгдөл)` илгээх, `on(нэр, callback)` хүлээх. Нэр таарах ёстой.
- Ямар ч өгөгдөл (объект, массив) дамжина. **Acknowledgement** — callback-аар баталгаа.
- Илгээх: `socket.emit` (өөрт), `io.emit` (бүгдэд), `socket.broadcast.emit` (бусдад).

---

## ✅ Дасгал

1. `express` + `socket.io` суулгаж, суурь Socket.IO сервер бүтээ (CORS-тай).
2. Холболт/салалтыг (`connection`/`disconnect`) console.log хий, `socket.id`-г хар.
3. Client-аас `"chat-message"` хүлээж, бүгдэд `io.emit`-ээр дамжуул.
4. `socket.emit`, `io.emit`, `socket.broadcast.emit` гурвын ялгааг туршилтаар ойлго.
5. Acknowledgement (callback) ашиглан мессеж хүрсэн баталгаа буцаа.
6. Бод: яагаад чатад `io.emit` эсвэл `socket.broadcast.emit` сонгох вэ (өөрийн дэлгэцийн талаас)?

---

➡️ Дараагийн хичээл: [`04-socketio-client.md`](./04-socketio-client.md)
