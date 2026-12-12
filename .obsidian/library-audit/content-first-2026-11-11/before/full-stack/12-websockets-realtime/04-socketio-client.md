# 04 — Socket.IO client, React холболт

> Сервер бэлэн боллоо. Одоо frontend-ийг (React) Socket.IO-той холбоё. Module 08-ийн React мэдлэгийг real-time-тай нэгтгэнэ.

## 🎯 Зорилго

- Socket.IO client тохируулах
- React-д WebSocket-ийг зөв удирдах (useEffect)
- Custom hook болгох
- Нийтлэг алдаанаас сэргийлэх

---

## 1. Socket.IO client суулгах

Frontend (Module 08-ийн Vite React) дээр:

```bash
npm install socket.io-client
```

> ⚠️ Энэ нь `socket.io` (сервер) биш, `socket.io-client` (browser). Хоёр өөр пакет.

---

## 2. Холболт үүсгэх

```javascript
import { io } from "socket.io-client";

const socket = io("http://localhost:3000");  // серверийн хаяг

socket.on("connect", () => {
  console.log("Холбогдлоо:", socket.id);
});

socket.emit("chat-message", "Сайн уу!");

socket.on("chat-message", (data) => {
  console.log("Мессеж ирлээ:", data);
});
```

API нь сервертэй яг ижил — `emit` (илгээх), `on` (хүлээх). Энэ нь Socket.IO-ийн гоё тал: хоёр талд ижил загвар.

---

## 3. React-д WebSocket — анхаарах зүйл

> ⚠️ **Том асуудал:** React component дахин render болох бүрт шинэ холболт үүсгэвэл — олон давхар холболт, memory leak болно. Тийм болохоор холболтыг **зөв удирдах** ёстой (Module 08-03-ийн useEffect + cleanup).

**Дүрэм:**
- Холболтыг **нэг л удаа** үүсгэ (`useEffect` `[]`-тэй).
- Component устахад холболтыг **салга** (cleanup).
- Event listener-ийг ч цэвэрлэ.

---

## 4. React component-д зөв холбох

```jsx
import { useState, useEffect } from "react";
import { io } from "socket.io-client";

function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  useEffect(() => {
    // 1. Холболт үүсгэх (нэг л удаа)
    const socket = io("http://localhost:3000");

    // 2. Event сонсох
    socket.on("chat-message", (msg) => {
      setMessages((prev) => [...prev, msg]);  // шинэ мессеж нэмэх
    });

    // 3. Cleanup — component устахад салгах (ЗААВАЛ)
    return () => {
      socket.disconnect();
    };
  }, []);  // [] = нэг л удаа (Module 08-03)

  // ... доор бүрэн ...
}
```

**Гол санаанууд:**
- `useEffect(..., [])` — холболтыг **нэг л удаа** (mount үед) үүсгэнэ.
- `setMessages((prev) => [...prev, msg])` — **функцэн хэлбэр** (prev) ашиглана. Энэ нь хуучин state-ийн асуудлаас сэргийлнэ (closure — Module 01-03).
- `return () => socket.disconnect()` — **cleanup** (Module 08-03). Component устахад холболтыг салгана.

> 🔑 `setMessages(prev => [...prev, msg])` — энд `prev` функцэн хэлбэр чухал. Хэрэв `setMessages([...messages, msg])` гэвэл `messages` нь useEffect-ийн closure дотор **хөлдсөн** хуучин утга байж, мессеж алдагдана. Module 01-03 (closure) + Module 08-02 (state) хослож байна.

---

## 5. Бүрэн чат компонент

```jsx
import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const socketRef = useRef(null);  // холболтыг хадгалах (Module 08-04)

  useEffect(() => {
    const socket = io("http://localhost:3000");
    socketRef.current = socket;

    socket.on("chat-message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => socket.disconnect();
  }, []);

  function sendMessage(e) {
    e.preventDefault();
    if (!input.trim()) return;
    socketRef.current.emit("chat-message", input);  // серверт илгээх
    setInput("");
  }

  return (
    <div>
      <ul>
        {messages.map((msg, i) => (
          <li key={i}>{msg.text}</li>
        ))}
      </ul>
      <form onSubmit={sendMessage}>
        <input value={input} onChange={(e) => setInput(e.target.value)} />
        <button type="submit">Илгээх</button>
      </form>
    </div>
  );
}
```

**Гол санаанууд:**
- `socketRef` (useRef, Module 08-04) — холболтыг хадгалж, `sendMessage`-аас хандана (render үүсгэхгүй).
- `messages.map` — Module 08-01-ийн жагсаалт render.
- `input` controlled (Module 08-02).

> Module 08-ийн бараг бүх ойлголт (state, useEffect, useRef, controlled form, map) энд real-time-тай нэгдэж байна!

---

## 6. Custom hook болгох (цэвэр арга)

Socket логикийг дахин ашиглах custom hook (Module 08-04):

```jsx
// useSocket.js
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

export function useSocket(url) {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = io(url);
    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    return () => socket.disconnect();
  }, [url]);

  return { socket: socketRef.current, connected };
}
```

Ашиглах — цэвэрхэн:

```jsx
function Chat() {
  const { socket, connected } = useSocket("http://localhost:3000");
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (!socket) return;
    socket.on("chat-message", (msg) => setMessages((prev) => [...prev, msg]));
    return () => socket.off("chat-message");  // listener цэвэрлэх
  }, [socket]);

  // ...
}
```

> `socket.off("chat-message")` — listener-ийг цэвэрлэнэ (давхар бүртгэхээс сэргийлнэ). Энэ нь cleanup-ийн чухал хэсэг.

---

## 7. Холболтын төлөв харуулах (UX)

Хэрэглэгчид холболтын төлвийг харуулах нь сайн UX:

```jsx
function Chat() {
  const { connected } = useSocket("http://localhost:3000");

  return (
    <div>
      <span>{connected ? "🟢 Холбогдсон" : "🔴 Салсан"}</span>
      {/* ... */}
    </div>
  );
}
```

> Socket.IO автоматаар reconnect хийдэг (Module 12-08). `connected` төлвөөр хэрэглэгчид "холбогдож байна..." гэх мэт мэдэгдэж болно.

---

## 8. Нийтлэг алдаанууд

| Алдаа | Шалтгаан / Шийдэл |
|-------|-------------------|
| Олон давхар холболт | useEffect cleanup байхгүй → `disconnect` нэм |
| Мессеж алдагдах | `setMessages([...messages])` → `setMessages(prev => ...)` болго |
| CORS алдаа | Сервер CORS тохируулаагүй (Module 04-09) |
| Listener давхар | `socket.off()` cleanup байхгүй |
| `socket is null` | `useRef`-ийн `.current` бэлэн болохыг шалга (`if (!socket) return`) |

> 🔑 React + WebSocket-ийн ихэнх алдаа нь **cleanup** ба **stale closure** (`prev` ашиглах)-тай холбоотой. Эдгээрийг анхаарвал асуудалгүй.

---

## 📝 Дүгнэлт

- **`socket.io-client`** суулгана (сервер `socket.io`-оос өөр). `io(url)`-ээр холбоно.
- API ижил: `emit` (илгээх), `on` (хүлээх).
- React-д: `useEffect([])`-д холболт **нэг удаа**, cleanup-д `socket.disconnect()` (Module 08-03).
- `setMessages(prev => [...prev, msg])` — **функцэн хэлбэр** (stale closure-аас сэргийлэх).
- `useRef`-ээр socket-ийг хадгалж, илгээхэд ашиглана (Module 08-04).
- **Custom hook** (`useSocket`) — цэвэр, дахин ашиглагдах. `socket.off()`-оор listener цэвэрлэ.
- Холболтын төлөв (connected) харуулах нь сайн UX.

---

## ✅ Дасгал

1. `socket.io-client` суулгаж, Module 12-03-ийн сервертэй холбогд.
2. React Chat компонент бич — мессеж илгээх, хүлээн авах (useEffect + cleanup).
3. `setMessages(prev => ...)` функцэн хэлбэр ашигла, яагаад чухлыг ойлго.
4. Хоёр browser tab нээж, real-time чат ажиллаж байгааг шалга.
5. `useSocket` custom hook болгож refactor хий.
6. Холболтын төлөв (🟢/🔴) харуул.
7. Cleanup-ийг санаатай устгаад, олон давхар холболтын асуудлыг ажиглаад буцааж зас.

---

➡️ Дараагийн хичээл: [`05-rooms-namespaces.md`](./05-rooms-namespaces.md)
