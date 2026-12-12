# 06 — WebSocket дахь authentication (JWT)

> Real-time холболтыг ч хамгаалах ёстой. "Хэн энэ socket-ийг ашиглаж байна?" гэдгийг мэдэхгүйгээр чат, хувийн мессеж хийх боломжгүй. Module 07-ийн JWT-г WebSocket-д хэрэглэнэ.

## 🎯 Зорилго

- WebSocket дахь auth-ийн онцлог
- Socket.IO middleware-ээр JWT шалгах
- socket.id-г хэрэглэгчтэй холбох
- Хамгаалагдсан real-time үйлдэл

---

## 1. Яагаад WebSocket-д auth хэрэгтэй вэ?

Module 07-ийг сана: HTTP API-д токеноор хэрэглэгчийг таньдаг. WebSocket-д ч ижил асуудал:

- 💬 Мессеж илгээж буй нь **хэн** бэ?
- 🔒 Энэ хэрэглэгч энэ өрөөнд орох эрхтэй юу?
- 👤 Хувийн мессежийг зөв хэрэглэгчид хүргэх.

> ⚠️ Auth-гүй WebSocket бол хэн ч ямар ч нэрээр мессеж илгээж, бусдын өрөөнд орж болно. Бодит апп-д **заавал** хамгаална.

---

## 2. WebSocket auth-ийн онцлог

Энэ курсын browser auth-д JWT `HttpOnly` cookie-д байдаг (Module 07). WebSocket/Socket.IO handshake нь HTTP-ээр эхэлдэг тул browser cookie-г хамт явуулж чадна:

- JavaScript token-ийг уншихгүй, `localStorage`, query string, log-д оруулахгүй.
- Same-origin бол cookie автоматаар явна; cross-origin development-д client `withCredentials`, server exact credentialed CORS хоёул хэрэгтэй.
- Browser-ийн CORS ганцаараа security boundary биш; handshake-ийн `Origin`-ийг server өөрөө allowlist-аар шалгана.

```javascript
// Client — HttpOnly cookie-г JavaScript уншихгүй
const socket = io("http://localhost:3000", {
  withCredentials: true,
});
```

Server талд exact origin-ийг handshake дээр өөрөө шалгана:

```javascript
const clientOrigin = process.env.CLIENT_ORIGIN;
if (!clientOrigin) throw new Error("CLIENT_ORIGIN тохируулаагүй");

const io = new Server(httpServer, {
  cors: { origin: clientOrigin, credentials: true },
  allowRequest: (req, callback) => {
    callback(null, req.headers.origin === clientOrigin);
  },
});
```

Native WebSocket API custom `Authorization` header тавих боломжгүй тул browser token-ийг URL query-д хийх нь history/proxy/log-оор задрах эрсдэлтэй.

---

## 3. Socket.IO middleware — токен шалгах

Module 04-04, 07-05-ийн middleware санаа энд хэрэгжинэ. Socket.IO-д **холбогдохоос өмнө** ажиллах middleware:

```bash
npm install cookie
```

```javascript
import { parse } from "cookie";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

// Socket.IO middleware (Module 07-05-ийн protect-ийн WebSocket хувилбар)
io.use(async (socket, next) => {
  const cookies = parse(socket.handshake.headers.cookie ?? "");
  const token = cookies.access_token;

  if (!token) {
    const error = new Error("Нэвтрэх шаардлагатай");
    error.data = { code: "UNAUTHORIZED" };
    return next(error);
  }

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
});

io.on("connection", (socket) => {
  const remainingMs = socket.authExpiresAt - Date.now();
  const expiryTimer = setTimeout(() => socket.disconnect(true), Math.max(0, remainingMs));
  socket.on("disconnect", () => clearTimeout(expiryTimer));
});
```

**Гол санаанууд:**
- `io.use((socket, next) => ...)` — холболт бүрийн өмнө ажиллах middleware (Module 04-04-тэй ижил загвар).
- Cookie header-ээс `access_token`-ийг server талын `cookie` package-аар parse хийнэ.
- `jwt.verify` нь algorithm/issuer/audience/expiry-г шалгана; `sub`-аар active user-г DB-ээс уншина.
- `socket.user` нь raw token payload биш, allowlist хийсэн current user DTO.
- `next(new Error(...))` — алдаа дамжуулбал **холболт татгалзагдана**.

> 🔑 Handshake auth нэг удаа ажилладаг. Урт наст socket хуучирсан эрхээр үргэлжлэхээс сэргийлж token expiry дээр disconnect хийж, reconnect үед дахин auth хийнэ. Sensitive event бүр room/resource access-аа current DB state-аар дахин шалгана.

---

## 4. socket.user ашиглах

Холбогдсоны дараа `socket.user`-ээр найдвартай хэрэглэгчийг таних:

```javascript
import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/);
const MessageInputSchema = z.object({
  roomId: objectId,
  text: z.string().trim().min(1).max(2000),
}).strict();
const PrivateMessageSchema = z.object({
  toUserId: objectId,
  text: z.string().trim().min(1).max(2000),
}).strict();
const RoomIdSchema = z.object({ roomId: objectId }).strict();

function reply(acknowledge, payload) {
  if (typeof acknowledge === "function") acknowledge(payload);
}

function onValidatedEvent(socket, eventName, schema, handler) {
  socket.on(eventName, async (payload, acknowledge) => {
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      return reply(acknowledge, { ok: false, code: "INVALID_INPUT" });
    }

    try {
      await handler(parsed.data, acknowledge);
    } catch (error) {
      console.error("Socket event failed", {
        eventName,
        socketId: socket.id,
        userId: socket.user.id,
        message: error instanceof Error ? error.message : "Unknown error",
      });
      reply(acknowledge, { ok: false, code: "INTERNAL_ERROR" });
    }
  });
}

io.on("connection", (socket) => {
  onValidatedEvent(socket, "chat-message", MessageInputSchema, async ({ roomId, text }, acknowledge) => {
    if (!(await checkRoomAccess(socket.user.id, roomId))) {
      return reply(acknowledge, { ok: false, code: "FORBIDDEN" });
    }

    io.to(`room:${roomId}`).emit("chat-message", {
      userId: socket.user.id,
      name: socket.user.name,
      text,
      time: Date.now(),
    });
    reply(acknowledge, { ok: true });
  });
});
```

> `MessageInputSchema` нь Zod-оор `roomId`, хоосон/урт `text`, unknown field-ийг шалгана. Хэрэглэгчийн id/name client payload-аас ирэхгүй. Broadcast-ийг бүх socket руу биш зөвшөөрөгдсөн room-д л хийнэ.

---

## 5. socket.id ↔ хэрэглэгч холбох

Нэг хэрэглэгч олон tab/device-тай байж болно. Нэг `userId → socket.id` Map сүүлийн socket-оор өмнөхийг дардаг тул Socket.IO room ашиглах нь энгийн:

```javascript
io.on("connection", (socket) => {
  const userRoom = `user:${socket.user.id}`;
  socket.join(userRoom); // энэ user-ийн бүх tab/device

  onValidatedEvent(socket, "private-message", PrivateMessageSchema, async ({ toUserId, text }, acknowledge) => {
    if (!(await canMessage(socket.user.id, toUserId))) {
      return reply(acknowledge, { ok: false, code: "FORBIDDEN" });
    }
    io.to(`user:${toUserId}`).emit("private-message", {
      from: socket.user.id,
      text,
    });
    reply(acknowledge, { ok: true });
  });
});
```

> 💡 `user:<id>` prefix нь chat room id-тай нэр мөргөлдөхөөс хамгаална. Олон server дээр Redis adapter нэмбэл room routing мөн тархана. Presence-ийг харуулах бол socket count + privacy policy тусад нь хэрэгжүүл.

---

## 6. Room-д эрх шалгах (authorization)

Module 07-05-ийн authorization-ийг room-д хэрэглэх. Хэрэглэгч тодорхой өрөөнд орох эрхтэй эсэхийг шалгах:

```javascript
onValidatedEvent(socket, "join-room", RoomIdSchema, async ({ roomId }, acknowledge) => {
  // Эрх шалгах (жнь: DB-ээс — хэрэглэгч энэ багт байгаа эсэх)
  const canJoin = await checkRoomAccess(socket.user.id, roomId);

  if (!canJoin) {
    return reply(acknowledge, { ok: false, code: "FORBIDDEN" });
  }

  await socket.join(`room:${roomId}`);
  reply(acknowledge, { ok: true, roomId });
});
```

> Authentication ("хэн бэ") + Authorization ("эрхтэй юу") хоёулаа WebSocket-д хэрэгтэй. Socket.IO нь Express шиг rejected async handler-ийг төв error middleware рүү автоматаар дамжуулахгүй; `onValidatedEvent` wrapper бүх Promise rejection-ийг барьж, server log-д context үлдээн client-д detail задруулахгүй `INTERNAL_ERROR` ack өгнө.

---

## 7. Client тал — алдаа зохицуулах

Холболт татгалзагдвал client мэдэх ёстой:

```javascript
const socket = io("http://localhost:3000", {
  withCredentials: true,
});

socket.on("connect_error", (err) => {
  if (err.data?.code === "UNAUTHORIZED") {
    // UI state-д auth алдаа тавьж, login руу чиглүүлнэ.
  }
});
```

`connect_error` — middleware-ийн `next(new Error(...))` энд ирнэ. Токен хүчингүй бол хэрэглэгчийг login руу чиглүүлж болно.

---

## 📝 Дүгнэлт

- WebSocket-д ч auth заавал (хэн мессеж илгээж байна, эрхтэй юу).
- Client: `withCredentials: true`; JWT JavaScript/localStorage/query-д байхгүй.
- Сервер: cookie parse → бүрэн JWT verify → active user-г DB-ээс унших → safe `socket.user`.
- Token expiry дээр disconnect; sensitive event бүр validation + authorization хийдэг.
- Хэрэглэгч "хэн бэ"-г токеноос ав (өөрөө илгээхгүй — аюулгүй).
- `user:<id>` room-оор олон tab/device-д хувийн event хүргэнэ.
- Room-д authorization (эрх) шалга. Client `connect_error`-ийг зохицуул.

---

## ✅ Дасгал

1. Client `withCredentials: true`-ээр холбогдож, HttpOnly cookie утга JavaScript-д харагдахгүйг шалга.
2. Сервер cookie → JWT algorithm/issuer/audience/expiry → active DB user шалга (`socket.user` safe DTO).
3. Токенгүй/буруу токеноор холбогдож үзээд татгалзахыг шалга (`connect_error`).
4. Мессежийг `socket.user`-ээс ирсэн нэрээр илгээ (өөрөө илгээхгүй).
5. Нэг user-ээр хоёр tab нээж, `user:<id>` room event хоёуланд хүрэхийг шалга.
6. Хувийн мессежид payload validation + recipient authorization хэрэгжүүл.
7. Room-д орохын өмнө эрх шалгах (authorization) нэм.

---

➡️ Дараагийн хичээл: [`07-build-chat-app.md`](./07-build-chat-app.md)
