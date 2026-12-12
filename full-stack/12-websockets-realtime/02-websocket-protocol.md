# 02 — WebSocket протокол гүнзгий

> WebSocket дотроо хэрхэн ажилладгийг ойлгоё — handshake, frame, lifecycle. Socket.IO ашиглахаасаа өмнө "доор юу болж байгааг" мэдэх нь чухал.

## 🎯 Зорилго

- WebSocket handshake (upgrade) хэрхэн ажилладаг
- WebSocket lifecycle (нээх, мессеж, хаах)
- Raw `ws` сангаар сервер бүтээх
- Browser-ийн WebSocket API

---

## 1. WebSocket хэрхэн эхэлдэг вэ — Handshake

Сонирхолтой нь: WebSocket холболт **HTTP-ээр эхэлдэг**, дараа нь WebSocket рүү "шилждэг" (upgrade).

```
1. Client HTTP хүсэлт илгээнэ, гэхдээ тусгай header-тэй:
   GET /chat HTTP/1.1
   Upgrade: websocket          ← "WebSocket руу шилжье"
   Connection: Upgrade
   Sec-WebSocket-Key: <random>

2. Сервер зөвшөөрвөл:
   HTTP/1.1 101 Switching Protocols   ← тусгай status code!
   Upgrade: websocket
   Connection: Upgrade
   Sec-WebSocket-Accept: <hash>

3. Одоо HTTP холболт → WebSocket холболт болж "шилжсэн".
   Хоёр тал хэдийд ч мессеж илгээж болно.
```

> 🔑 **Гол санаа:** `101 Switching Protocols` (Module 04-01-ийн status code-уудаас өөр, ховор) нь "энэ холболтыг HTTP-ээс WebSocket болгож хувиргалаа" гэсэн утга. Үүний дараа холболт **нээлттэй хэвээр**, хоёр тал чөлөөтэй ярина.

**`ws://` ба `wss://`:**
- `ws://` — энгийн WebSocket (HTTP шиг).
- `wss://` — аюулгүй WebSocket (HTTPS шиг, шифрлэгдсэн). **Production-д заавал `wss://`**.

---

## 2. WebSocket lifecycle — амьдралын мөчлөг

WebSocket холболт дараах төлвүүдтэй:

```
CONNECTING → OPEN → (мессеж солилцох) → CLOSING → CLOSED
```

Browser-ийн WebSocket API-д энэ нь 4 эвентээр илэрхийлэгдэнэ:
- **`open`** — холболт нээгдэв.
- **`message`** — мессеж ирэв.
- **`error`** — алдаа гарав.
- **`close`** — холболт хаагдав.

---

## 3. Browser-ийн WebSocket API (client)

Browser-д WebSocket нь **дотроо суусан** (сан хэрэггүй):

```javascript
// Холболт үүсгэх
const socket = new WebSocket("ws://localhost:3000");

// Холболт нээгдэхэд
socket.addEventListener("open", () => {
  console.log("Холбогдлоо");
  socket.send("Сайн уу, сервер!");  // мессеж илгээх
});

// Мессеж ирэхэд
socket.addEventListener("message", (event) => {
  console.log("Серверээс:", event.data);
});

// Холболт хаагдахад
socket.addEventListener("close", () => {
  console.log("Холболт хаагдлаа");
});

// Алдаа
socket.addEventListener("error", (error) => {
  console.error("Алдаа:", error);
});
```

- `new WebSocket(url)` — холболт эхлүүлнэ.
- `socket.send(data)` — мессеж илгээх.
- Эвентүүдээр (`open`, `message`, `close`, `error`) хариу үйлдэл хийнэ.

> Эдгээр эвентүүд Module 08-ийн React эвенттэй төстэй санаа — "ийм юм болоход энэ кодыг ажиллуул".

---

## 4. Raw WebSocket сервер — `ws` сан

Node-д WebSocket сервер бүтээх хамгийн энгийн сан бол **`ws`**:

```bash
npm install ws
```

```javascript
// server.js
import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 3000 });

// Шинэ холболт орж ирэхэд
wss.on("connection", (socket) => {
  console.log("Шинэ client холбогдлоо");

  // Энэ client-аас мессеж ирэхэд
  socket.on("message", (data) => {
    console.log("Хүлээж авлаа:", data.toString());
    socket.send(`Сервер хариулав: ${data}`);  // буцааж илгээх
  });

  // Холболт хаагдахад
  socket.on("close", () => {
    console.log("Client салав");
  });

  // Холбогдмогц мэндчилгээ илгээх
  socket.send("Тавтай морил!");
});

console.log("WebSocket сервер: ws://localhost:3000");
```

**Гол санаанууд:**
- `WebSocketServer({ port })` — WS сервер үүсгэнэ.
- `wss.on("connection", ...)` — шинэ client холбогдох бүрт ажиллана. `socket` нь тэр client-ийн холболт.
- `socket.on("message", ...)` — тэр client-аас мессеж ирэхэд.
- `socket.send(...)` — тэр client руу илгээх.

> 🔑 Анхаар: `wss.on("connection")` дотор `socket` нь **нэг тодорхой client**-ийг төлөөлнө. Server олон socket (олон client)-ийг зэрэг удирдана.

---

## 5. Бүх client руу broadcast хийх (raw)

Нэг client-ийн мессежийг **бусад бүгдэд** дамжуулах (чатын үндэс):

```javascript
import { WebSocketServer, WebSocket } from "ws";

const wss = new WebSocketServer({ port: 3000 });

wss.on("connection", (socket) => {
  socket.on("message", (data) => {
    // Бүх холбогдсон client рүү дамжуулах
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data.toString());
      }
    });
  });
});
```

`wss.clients` — бүх холбогдсон socket-ийн багц. Тус бүрд `send` хийж broadcast хийнэ.

> 💡 Энэ бол хамгийн энгийн чат серверийн логик. Гэхдээ raw `ws`-д олон зүйлийг (reconnect, room, fallback) **гараар** хийх хэрэгтэй болдог. Тийм болохоор бид удахгүй **Socket.IO** руу шилжинэ — эдгээрийг автоматжуулна.

---

## 6. WebSocket frame (товч)

WebSocket мессеж нь **frame** хэлбэрээр дамждаг. Frame нь жижиг толгой (header) + өгөгдлөөс бүрдэнэ. Текст эсвэл бинар өгөгдөл дамжуулна.

> Frame-ийн нарийн бүтцийг (opcode, masking, payload length) гараар боловсруулах шаардлагагүй — `ws`, Socket.IO зэрэг сан үүнийг хийдэг. Гол нь: WebSocket нь HTTP шиг "том header" биш, **жижиг, хөнгөн frame**-ээр илгээдэг тул хурдан, үр ашигтай гэдгийг мэдэх.

---

## 7. Raw `ws` vs Socket.IO

| | Raw `ws` | Socket.IO |
|--|----------|-----------|
| Стандарт | Цэвэр WebSocket | WebSocket + нэмэлт |
| Reconnect | Гараар | Автомат |
| Fallback | Байхгүй | Long polling-руу автомат |
| Rooms/broadcast | Гараар | Бэлэн |
| Event нэрлэх | Гараар (JSON) | Бэлэн event систем |
| Хэмжээ | Хөнгөн | Том арай |

> 🔑 **Raw `ws`** нь хөнгөн, цэвэр стандарт хэрэгтэй үед. **Socket.IO** нь reconnect, room, fallback зэрэг бодит апп-д хэрэгтэй зүйлсийг бэлэн өгдөг тул ихэвчлэн сонгодог. Бид доод түвшнийг (энэ хичээл) ойлгоод, дараа нь Socket.IO-гоор бүтээнэ.

---

## 📝 Дүгнэлт

- WebSocket нь **HTTP handshake**-ээр эхэлж, `101 Switching Protocols`-оор WebSocket руу **шилждэг**, дараа нь холболт нээлттэй хэвээр.
- **`ws://`** (энгийн), **`wss://`** (аюулгүй — production-д заавал).
- Lifecycle: CONNECTING → OPEN → CLOSED. Эвентүүд: `open`, `message`, `error`, `close`.
- **Browser API:** `new WebSocket(url)`, `socket.send()`, эвентүүд (сан хэрэггүй).
- **`ws` сан** (Node): `WebSocketServer`, `wss.on("connection")`, `socket.on("message")`, `socket.send()`.
- **Broadcast:** `wss.clients.forEach(...)` — бүх client руу.
- **Socket.IO** нь raw `ws`-ийн дээр reconnect, room, fallback нэмдэг (дараагийн хичээл).

---

## ✅ Дасгал

1. WebSocket handshake-ийн алхмуудыг (HTTP→upgrade→101) өөрийн үгээр тайлбарла.
2. `ws` сан суулгаж, энгийн "echo" сервер бич (ирсэн мессежийг буцааж илгээнэ).
3. Browser console-д `new WebSocket("ws://localhost:3000")`-оор холбогдож, `send` хийж туршиж үз.
4. Broadcast сервер бич — нэг client-ийн мессежийг бүх client руу дамжуул.
5. Хоёр browser tab нээж, нэгээс илгээсэн мессеж нөгөөд харагдахыг шалга (энгийн чат!).
6. Бод: яагаад production-д `wss://` (ws биш) ашиглах ёстой вэ?

---

➡️ Дараагийн хичээл: [`03-socketio-intro.md`](./03-socketio-intro.md)
