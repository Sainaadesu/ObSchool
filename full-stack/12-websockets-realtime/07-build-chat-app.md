# 07 — Дадлага: Бодит real-time чат апп бүтээх

> Энэ модулийн оргил хичээл. Сурсан бүхнээ (WebSocket, Socket.IO, rooms, auth)-ийг нэгтгэн, бодит, ажилладаг чат аппликейшн бүтээнэ. Module 07-08-ийн full-stack бүтэцтэй хослуулна.

## 🎯 Зорилго

- Бүрэн real-time чат апп бүтээх
- Auth, rooms, typing indicator нэгтгэх
- Бүх модулийн мэдлэгийг практикт хувиргах

> Жишээ чат апп. Кодыг бүрэн биш, **бүтэц ба гол цэгүүдийг** харуулна — нарийн хэрэгжүүлэлтийг өмнөх хичээлүүдээс сэргээнэ.

---

## 1. Юу бүтээх вэ?

**Олон өрөөтэй, нэвтрэлттэй real-time чат:**
- 🔐 Нэвтрэх (JWT — Module 07).
- 🏠 Чат өрөөнд орох/гарах (rooms — Module 12-05).
- 💬 Real-time мессеж (Socket.IO — Module 12-03/04).
- ✍️ "Бичиж байна..." индикатор.
- 👥 Онлайн хэрэглэгчид.
- 💾 Мессежийг DB-д хадгалах (Module 05).

---

## 2. Бүтэц (Module 11-ийн full-stack дээр)

```
chat-app/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── models/
│   │   │   ├── user.model.js      (Module 07)
│   │   │   └── message.model.js   (шинэ)
│   │   ├── controllers/auth.controller.js
│   │   ├── routes/auth.routes.js
│   │   ├── middleware/auth.middleware.js
│   │   ├── socket/
│   │   │   ├── socketAuth.js      (Module 12-06)
│   │   │   └── chatHandlers.js    (event-ууд)
│   │   └── app.js
│   └── server.js
└── frontend/
    ├── src/
    │   ├── hooks/useSocket.js     (Module 12-04)
    │   ├── context/AuthContext.jsx (Module 08-09)
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   └── ChatRoom.jsx
    │   └── ...
```

```bash
# backend
npm install express socket.io mongoose argon2 jsonwebtoken zod cors cookie cookie-parser
# frontend
npm install socket.io-client react-router-dom
```

---

## 3. Backend — Message model (Module 05)

```javascript
// models/message.model.js
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  senderName: { type: String, required: true, maxlength: 100 },
  text: { type: String, required: true, trim: true, maxlength: 2000 },
}, { timestamps: true });

messageSchema.index({ room: 1, createdAt: -1, _id: -1 });

export default mongoose.model("Message", messageSchema);
```

> Query ба sort-т таарсан compound index (Module 05-07) нь өрөөний deterministic history-г хурдан авна.

---

## 4. Backend — сервер + Socket.IO нэгтгэх

```javascript
// server.js
import { createServer } from "node:http";
import { Server } from "socket.io";
import { connectDB } from "./src/config/db.js";
import { socketAuth } from "./src/socket/socketAuth.js";
import { registerChatHandlers } from "./src/socket/chatHandlers.js";
import app from "./src/app.js";

const clientOrigin = process.env.CLIENT_ORIGIN;
if (!clientOrigin) throw new Error("CLIENT_ORIGIN тохируулаагүй");

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: clientOrigin, credentials: true },
  allowRequest: (req, callback) => callback(null, req.headers.origin === clientOrigin),
  maxHttpBufferSize: 10_000,
});

io.use(socketAuth);  // JWT middleware (Module 12-06)

io.on("connection", (socket) => {
  registerChatHandlers(io, socket);  // event-уудыг бүртгэх
  const expiryTimer = setTimeout(
    () => socket.disconnect(true),
    Math.max(0, socket.authExpiresAt - Date.now())
  );
  socket.on("disconnect", () => clearTimeout(expiryTimer));
});

await connectDB();
httpServer.listen(3000, () => console.log("http://localhost:3000"));
```

> `app.js` нь Module 07-ийн cookie parser, exact credentialed CORS, CSRF, auth route-уудыг агуулна. Socket.IO CORS-оос гадна `allowRequest`-аар handshake Origin-ийг server талд шалгана; `maxHttpBufferSize` нь хэт том event payload-аас хамгаалах нэмэлт хязгаар.

---

## 5. Backend — Socket auth (Module 12-06)

```javascript
// socket/socketAuth.js
import { parse } from "cookie";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export async function socketAuth(socket, next) {
  const token = parse(socket.handshake.headers.cookie ?? "").access_token;
  if (!token) return next(new Error("Нэвтрэх шаардлагатай"));

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: process.env.JWT_ISSUER,
      audience: process.env.JWT_AUDIENCE,
    });
    if (typeof decoded === "string" || typeof decoded.sub !== "string" || !decoded.exp) {
      throw new Error("JWT claims буруу");
    }
    const user = await User.findOne({ _id: decoded.sub, active: true })
      .select("_id name role")
      .lean();
    if (!user) throw new Error("User идэвхгүй");

    socket.user = { id: user._id.toString(), name: user.name, role: user.role };
    socket.authExpiresAt = decoded.exp * 1000;
    next();
  } catch {
    const error = new Error("Нэвтрэх шаардлагатай");
    error.data = { code: "UNAUTHORIZED" };
    next(error);
  }
}
```

---

## 6. Backend — Chat event handlers

```javascript
// socket/chatHandlers.js
import Message from "../models/message.model.js";
import { z } from "zod";
import { checkRoomAccess } from "../services/roomAccess.js";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/);
const JoinRoomSchema = z.object({ roomId: objectId }).strict();
const SendMessageSchema = z.object({
  roomId: objectId,
  text: z.string().trim().min(1).max(2000),
}).strict();

function onValidatedEvent(socket, eventName, schema, handler) {
  socket.on(eventName, async (payload, acknowledge) => {
    const reply = (result) => {
      if (typeof acknowledge === "function") acknowledge(result);
    };
    const parsed = schema.safeParse(payload);
    if (!parsed.success) return reply({ ok: false, code: "INVALID_INPUT" });

    try {
      await handler(parsed.data, reply);
    } catch (error) {
      console.error("Socket event failed", {
        eventName,
        socketId: socket.id,
        message: error instanceof Error ? error.message : "Unknown error",
      });
      reply({ ok: false, code: "INTERNAL_ERROR" });
    }
  });
}

function createFixedWindowLimiter({ limit, windowMs }) {
  let startedAt = Date.now();
  let count = 0;
  return () => {
    const now = Date.now();
    if (now - startedAt >= windowMs) {
      startedAt = now;
      count = 0;
    }
    if (count >= limit) return false;
    count += 1;
    return true;
  };
}

export function registerChatHandlers(io, socket) {
  const consumeJoinQuota = createFixedWindowLimiter({ limit: 5, windowMs: 10_000 });
  const consumeMessageQuota = createFixedWindowLimiter({ limit: 10, windowMs: 1_000 });
  const consumeTypingQuota = createFixedWindowLimiter({ limit: 5, windowMs: 1_000 });

  // Өрөөнд орох (Module 12-05)
  onValidatedEvent(socket, "join-room", JoinRoomSchema, async ({ roomId }, reply) => {
    if (!consumeJoinQuota()) return reply({ ok: false, code: "RATE_LIMITED" });
    if (!(await checkRoomAccess(socket.user.id, roomId))) {
      return reply({ ok: false, code: "FORBIDDEN" });
    }
    const roomName = `room:${roomId}`;

    // Эхлээд join хийвэл history query-ийн үеэр ирсэн live event алдагдахгүй.
    await socket.join(roomName);
    try {
      const history = await Message.find({ room: roomId })
        .sort({ createdAt: -1, _id: -1 })
        .limit(50)
        .lean();
      const historyDto = [...history].reverse().map((message) => ({
        id: message._id.toString(),
        senderName: message.senderName,
        text: message.text,
        time: message.createdAt,
      }));
      socket.emit("message-history", historyDto);
    } catch (error) {
      await socket.leave(roomName);
      throw error;
    }

    // Бусдад мэдэгдэх
    socket.to(roomName).emit("user-joined", { name: socket.user.name });
    reply({ ok: true });
  });

  // Мессеж илгээх
  onValidatedEvent(socket, "send-message", SendMessageSchema, async ({ roomId, text }, reply) => {
    if (!consumeMessageQuota()) return reply({ ok: false, code: "RATE_LIMITED" });
    const roomName = `room:${roomId}`;
    const stillAllowed = await checkRoomAccess(socket.user.id, roomId);
    if (!socket.rooms.has(roomName) || !stillAllowed) {
      return reply({ ok: false, code: "FORBIDDEN" });
    }

    // DB-д хадгалах (Module 05)
    const message = await Message.create({
      room: roomId,
      sender: socket.user.id,
      senderName: socket.user.name,
      text,
    });

    // Тэр өрөөнийхөнд real-time дамжуулах (Module 12-05)
    io.to(roomName).emit("new-message", {
      id: message._id.toString(),
      senderName: socket.user.name,
      text,
      time: message.createdAt,
    });
    reply({ ok: true });
  });

  // "Бичиж байна..." индикатор
  onValidatedEvent(socket, "typing", JoinRoomSchema, async ({ roomId }, reply) => {
    if (!consumeTypingQuota()) return reply({ ok: false, code: "RATE_LIMITED" });
    const roomName = `room:${roomId}`;
    const stillAllowed = await checkRoomAccess(socket.user.id, roomId);
    if (!socket.rooms.has(roomName) || !stillAllowed) {
      return reply({ ok: false, code: "FORBIDDEN" });
    }
    socket.to(roomName).emit("user-typing", { name: socket.user.name });
    reply({ ok: true });
  });
}
```

**Гол санаанууд:**
- Өрөөнд орохад **түүх** (DB-ээс сүүлийн 50)-ийг илгээнэ (Module 05-06, pagination).
- Мессежийг эхлээд **DB-д хадгалаад** (Module 05), дараа нь real-time дамжуулна (хоёулаа чухал — хадгалалт + шуурхай).
- `typing` event — бусдад "бичиж байна" мэдэгдэх.

> 🔑 **Чухал загвар:** мессежийг DB-д хадгалах **ба** Socket.IO-гоор дамжуулах — хоёулаа. Хадгалалт нь түүх үлдээнэ (дараа орсон хүн харна), real-time нь шуурхай харуулна.

---

## 7. Frontend — ChatRoom компонент

Module 08 + 12-04-ийг нэгтгэнэ:

```jsx
// pages/ChatRoom.jsx
import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

function ChatRoom({ roomId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typingUser, setTypingUser] = useState(null);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const socketRef = useRef(null);
  const typingTimerRef = useRef(null);

  useEffect(() => {
    const socket = io(import.meta.env.VITE_SOCKET_URL, {
      withCredentials: true,
    });
    socketRef.current = socket;

    function joinCurrentRoom() {
      socket.timeout(5000).emit("join-room", { roomId }, (timeoutError, result) => {
        if (timeoutError || !result?.ok) setError("Өрөөнд орж чадсангүй");
      });
    }
    function mergeMessages(current, incoming) {
      const byId = new Map(
        [...current, ...incoming].map((message) => [message.id, message])
      );
      return [...byId.values()].sort((left, right) => {
        const timeDifference = new Date(left.time) - new Date(right.time);
        return timeDifference || left.id.localeCompare(right.id);
      });
    }
    function handleHistory(history) {
      if (Array.isArray(history)) {
        setMessages((current) => mergeMessages(current, history));
      }
    }
    function handleMessage(message) {
      if (message?.id) {
        setMessages((current) => mergeMessages(current, [message]));
      }
    }
    function handleTyping({ name }) {
      setTypingUser(name);
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => setTypingUser(null), 2000);
    }

    socket.on("connect", joinCurrentRoom); // initial + reconnect бүрд room-д дахин орно
    socket.on("message-history", handleHistory);
    socket.on("new-message", handleMessage);
    socket.on("user-typing", handleTyping);
    socket.on("connect_error", (connectError) => {
      setError(connectError.data?.code === "UNAUTHORIZED"
        ? "Дахин нэвтэрнэ үү"
        : "Real-time холболт амжилтгүй");
    });

    return () => {
      clearTimeout(typingTimerRef.current);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [roomId]);

  function sendMessage(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || !socketRef.current?.connected || sending) return;
    setSending(true);
    socketRef.current.timeout(5000).emit("send-message", { roomId, text }, (timeoutError, result) => {
      setSending(false);
      if (!timeoutError && result?.ok) setInput("");
      else setError("Мессеж илгээж чадсангүй");
    });
  }

  function handleTyping() {
    if (socketRef.current?.connected) socketRef.current.emit("typing", { roomId });
  }

  return (
    <div>
      <ul>
        {messages.map((msg) => (
          <li key={msg.id}>
            <strong>{msg.senderName}:</strong> {msg.text}
          </li>
        ))}
      </ul>
      {typingUser && <p>{typingUser} бичиж байна...</p>}
      {error && <p role="alert">{error}</p>}
      <form onSubmit={sendMessage}>
        <label htmlFor="message">Мессеж</label>
        <input
          id="message"
          value={input}
          onChange={(e) => { setInput(e.target.value); handleTyping(); }}
          maxLength={2000}
        />
        <button type="submit" disabled={sending || !input.trim()}>Илгээх</button>
      </form>
    </div>
  );
}
```

> Module 08 (state, useEffect, useRef, форм, map) + Module 12 (Socket.IO, auth, rooms) бүгд энд нэгдэж байна. Чиний сурсан бараг бүх зүйл нэг компонентод.

---

## 8. Сайжруулалт ба анхаарах зүйл

- 📜 **Авто гүйлгэх** — шинэ мессеж ирэхэд доош гүйлгэх (`useRef` + `scrollIntoView`).
- ⏱️ **Typing throttle** — `typing` event-ийг хэт олон илгээхгүй (debounce).
- 🔄 **Reconnect** — холболт тасрахад автомат (Module 12-08).
- 💾 **Pagination** — хуучин мессеж ачаалах ("дээш гүйлгэхэд").
- ✅ **Validation** — бүх event schema-тай; payload/ack байхгүй үед ч handler crash хийхгүй.
- 🔒 **Authorization** — join ба message бүр current room access-аа server-side шалгана.
- 🔁 **History/live merge** — join-оос хойших event-ийг алдахгүй, id-аар deduplicate хийгээд deterministic эрэмбэлнэ.
- 🧼 **XSS** — React text interpolation ашигла; chat text-ийг `dangerouslySetInnerHTML`-ээр бүү render хий.

> Membership цуцлагдвал тухайн хэрэглэгчийн socket-уудыг room-оос server-side гаргах/disconnect хийх domain event нэм; зөвхөн дараагийн send дээр access шалгах нь хүлээн авч буй event-ийг шууд зогсоохгүй. Эндэх limiter нь per-socket эхний давхарга; олон tab/instance даяарх per-user limit-д Redis-backed limiter хэрэгтэй (12-08).

---

## 9. Туршиж үзэх

1. Backend, frontend асаа.
2. Хоёр өөр browser (эсвэл incognito)-аар өөр өөр хэрэглэгчээр нэвтэр.
3. Хоёулаа нэг өрөөнд ор.
4. Нэгээс мессеж илгээ → нөгөөд **шууд** харагдах ёстой.
5. "Бичиж байна..." индикатор ажиллаж байгааг шалга.
6. Хуудас сэргээ → түүх (DB-ээс) ачаалагдах ёстой.

> 🎉 Энэ бүгд ажиллавал real-time chat-ийн **ажилладаг сургалтын core flow** бэлэн. Production гэж үзэхийн өмнө Room model/access service, automated tests, rate limit, delivery/idempotency, moderation ба observability-г дараагийн quality gate-аар нэмнэ.

---

## 📝 Дүгнэлт

- Бүрэн чат = REST auth (Module 07) + Socket.IO real-time (Module 12) **нэг сервер** дээр.
- Message model (Module 05), `room`-д index.
- Socket auth middleware (`socketAuth`, Module 12-06) — `socket.user`.
- Event handlers: `join-room` (түүх илгээх), `send-message` (DB хадгалах + дамжуулах), `typing`.
- **Чухал:** мессежийг DB-д хадгалах **ба** real-time дамжуулах хоёулаа.
- Frontend: Module 08 (state/effect/ref/form) + Module 12 (socket/auth/rooms) нэгдэнэ.
- Сайжруулалт: авто гүйлгэх, typing throttle, reconnect, pagination.

---

## ✅ Дадлага (том төслийн хэмжээний)

1. Backend бүтэц бэлд (Message model, socket auth, chat handlers).
2. REST auth (Module 07) + Socket.IO нэг сервер дээр нэгтгэ.
3. `join-room` дээр DB-ээс түүх илгээ.
4. `send-message` — DB хадгалах + `io.to(room).emit`.
5. Frontend ChatRoom компонент бич (Module 08 + 12-04).
6. Typing indicator нэм.
7. Хоёр хэрэглэгчээр real-time чат турш.
8. (Сонголт) онлайн хэрэглэгчид, авто гүйлгэх, олон өрөө нэм.

---

➡️ Дараагийн хичээл: [`08-scaling-production.md`](./08-scaling-production.md)
