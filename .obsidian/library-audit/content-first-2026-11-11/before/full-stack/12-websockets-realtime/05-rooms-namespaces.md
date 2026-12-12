# 05 — Broadcasting, rooms, namespaces

> Бодит апп-д бүх хэрэглэгчид нэг урсгал биш — өөр өөр чат өрөө, бүлэг, хувийн мессеж байдаг. Socket.IO-ийн **rooms** ба **namespaces** үүнийг зохион байгуулна.

## 🎯 Зорилго

- Broadcasting аргуудыг гүн ойлгох
- Rooms — хэрэглэгчдийг бүлэглэх
- Namespaces — логик хуваах
- Хувийн мессеж (private message)

---

## 1. Broadcasting аргууд (сэргээлт + гүнзгий)

Module 12-03-ийн илгээх аргуудыг эргэн харъя:

```javascript
io.on("connection", (socket) => {
  // 1. Зөвхөн ЭНЭ client
  socket.emit("event", data);

  // 2. БҮХ client (өөрийгөө оруулаад)
  io.emit("event", data);

  // 3. Өөрөөсөө БУСАД бүгд
  socket.broadcast.emit("event", data);
});
```

Эдгээр нь **бүх** хэрэглэгчид хамаатай. Гэхдээ заримдаа зөвхөн **тодорхой бүлэг**-т илгээх хэрэгтэй — тэр үед **room** хэрэгтэй.

---

## 2. Rooms — хэрэглэгчдийн бүлэг

**Room** бол socket-уудын нэртэй бүлэг. Нэг socket хэд хэдэн room-д байж болно. Room-д л илгээснээр тэр бүлгийнхэнд л хүрнэ.

> 🏠 **Зүйрлэл:** Барилгын өрөөнүүд. Нэг өрөөнд хашгирвал зөвхөн тэр өрөөнийхөн сонсоно, бусад өрөөнийхөнд хүрэхгүй. Room ч ийм — тэр бүлэгт л мессеж хүрнэ.

### Room-д нэгдэх, гарах

```javascript
io.on("connection", (socket) => {
  // Room-д нэгдэх
  socket.on("join-room", (roomName) => {
    socket.join(roomName);
    console.log(`${socket.id} → ${roomName} өрөөнд оров`);
  });

  // Room-аас гарах
  socket.on("leave-room", (roomName) => {
    socket.leave(roomName);
  });
});
```

- `socket.join(roomName)` — тэр socket-ийг room-д нэмнэ.
- `socket.leave(roomName)` — гаргана.
- Room автоматаар үүснэ/устна (хүн орвол үүснэ, бүгд гарвал устна).

---

## 3. Room-д илгээх

```javascript
// Тодорхой room-ийн БҮХ гишүүнд (илгээгчийг оруулаад)
io.to("room-1").emit("message", data);

// Room-ийн гишүүдэд, ГЭХДЭЭ илгээгчээс бусдад
socket.to("room-1").emit("message", data);

// Олон room-д зэрэг
io.to("room-1").to("room-2").emit("message", data);
```

Жишээ — чат өрөөний мессеж:

```javascript
socket.on("room-message", ({ room, text }) => {
  // Зөвхөн тэр өрөөнийхөнд дамжуулах
  io.to(room).emit("room-message", {
    id: socket.id,
    text,
    time: Date.now(),
  });
});
```

> 🔑 `io.to(room).emit(...)` — Module 12-03-ийн `io.emit`-ийн "зөвхөн нэг бүлэгт" хувилбар. Олон чат өрөө, тоглоомын ширээ, багийн ажлын талбар зэрэгт чухал.

---

## 4. Бодит жишээ — олон чат өрөө

```javascript
io.on("connection", (socket) => {
  socket.on("join-room", (room) => {
    socket.join(room);
    // Тэр өрөөнийхөнд "хэн нэг нэгдлээ" гэж мэдэгдэх (өөрөөс бусдад)
    socket.to(room).emit("user-joined", { id: socket.id });
  });

  socket.on("room-message", ({ room, text }) => {
    io.to(room).emit("room-message", { id: socket.id, text });
  });

  socket.on("leave-room", (room) => {
    socket.leave(room);
    socket.to(room).emit("user-left", { id: socket.id });
  });
});
```

Client тал:
```javascript
socket.emit("join-room", "general");        // өрөөнд орох
socket.emit("room-message", { room: "general", text: "Сайн уу" });
socket.on("room-message", (msg) => { /* харуулах */ });
```

---

## 5. Хувийн мессеж (private / direct message)

Сонирхолтой нь: socket бүр **өөрийн `socket.id` нэртэй room-д автоматаар** байдаг. Тиймээс тодорхой нэг хэрэглэгч рүү шууд илгээж болно:

```javascript
// Тодорхой socket.id руу шууд (хувийн мессеж)
io.to(targetSocketId).emit("private-message", {
  from: socket.id,
  text: "Зөвхөн чамд",
});
```

> Хэрэглэгчийн `socket.id`-г мэдэж байвал (жнь: онлайн хэрэглэгчийн жагсаалтаас) шууд хувийн мессеж илгээнэ. Бодит апп-д socket.id-г хэрэглэгчийн ID-тэй холбож хадгалдаг (Module 12-06, 07).

---

## 6. Namespaces — логик хуваах

**Namespace** нь нэг Socket.IO серверийг логик хэсгүүдэд хуваана (жнь: `/chat`, `/notifications`, `/admin`). Room-оос дээд түвшний хуваалт.

```javascript
// Сервер
const chatNamespace = io.of("/chat");
chatNamespace.on("connection", (socket) => {
  socket.on("message", (msg) => {
    chatNamespace.emit("message", msg);
  });
});

const adminNamespace = io.of("/admin");
adminNamespace.on("connection", (socket) => {
  // зөвхөн админд хамаатай логик
});
```

```javascript
// Client — namespace-д холбогдох
const chatSocket = io("http://localhost:3000/chat");
const adminSocket = io("http://localhost:3000/admin");
```

**Namespace vs Room:**
- **Namespace** — логик том хуваалт (`/chat`, `/admin`). Тусдаа холболт.
- **Room** — namespace доторх жижиг бүлэг (`general`, `random`).

> 💡 Ихэнх апп-д **default namespace (`/`) + rooms** хангалттай. Namespace нь том, олон төрлийн real-time функцтэй апп-д (чат + мэдэгдэл + админ зэрэг) хэрэгтэй. Эхэндээ rooms-д төвлөр.

---

## 7. Room доторх мэдээлэл авах

```javascript
// Тодорхой room дахь socket-уудын тоо
const room = io.sockets.adapter.rooms.get("room-1");
const count = room ? room.size : 0;

// Socket аль room-уудад байгаа
console.log(socket.rooms);  // Set { socket.id, "room-1", ... }

// Бүх онлайн socket
const allSockets = await io.fetchSockets();
```

> Эдгээр нь "хэдэн хүн өрөөнд байна", "хэн онлайн байна" гэх мэт мэдээлэл харуулахад тустай.

---

## 📝 Дүгнэлт

- **Broadcasting:** `socket.emit` (өөрт), `io.emit` (бүгдэд), `socket.broadcast.emit` (бусдад).
- **Room** — socket-уудын нэртэй бүлэг. `socket.join(room)`, `socket.leave(room)`.
- Room-д илгээх: `io.to(room).emit()` (бүгдэд), `socket.to(room).emit()` (бусдад).
- Олон чат өрөө, тоглоомын ширээ зэрэгт rooms.
- **Хувийн мессеж:** socket бүр `socket.id`-нэртэй room-д → `io.to(socketId).emit()`.
- **Namespace** — логик том хуваалт (`/chat`, `/admin`), тусдаа холболт. Room-оос дээд түвшин.
- Ихэнхдээ default namespace + rooms хангалттай.

---

## ✅ Дасгал

1. `join-room`/`leave-room` event бичиж, socket-ийг room-д нэмж/гаргаж үз.
2. `io.to(room).emit()`-ээр зөвхөн тэр өрөөнд мессеж дамжуулна.
3. Хоёр өрөө (`general`, `random`) үүсгэж, өөр өөр tab-аас орж, мессеж зөвхөн зөв өрөөнд хүрэхийг шалга.
4. "Хэн нэгдлээ/гарлаа" мэдэгдлийг `socket.to(room)`-оор бусдад илгээ.
5. Хувийн мессеж (`io.to(socketId)`) туршиж үз.
6. Room дахь хэрэглэгчийн тоог тооцоолж харуул.
7. (Сонголт) `/chat` namespace үүсгэж туршиж үз.

---

➡️ Дараагийн хичээл: [`06-auth-websockets.md`](./06-auth-websockets.md)
