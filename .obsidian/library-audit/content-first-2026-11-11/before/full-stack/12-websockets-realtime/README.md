# Модуль 12 — WebSockets ба Real-time (нэмэлт гүнзгий)

> HTTP-ийн "асууж байж хариу авдаг" хязгаараас давж, сервер хэрэглэгч рүү **шууд, шуурхай** мэдээлэл түлхэх технологи. Чат, амьд мэдэгдэл, хамтын засварлагч, амьд хяналт зэргийн суурь.

## Яагаад энэ модуль чухал вэ?

Module 04-д үзсэн HTTP бол **request-response** загвар — client асууж, сервер хариулдаг. Сервер өөрөө "санаачлан" client руу мэдээлэл илгээж чадахгүй. Гэтэл олон орчин үеийн апп **real-time** (шуурхай) байх шаардлагатай:

- 💬 Чат — шинэ мессеж шууд харагдах.
- 🔔 Мэдэгдэл — push notification.
- 📊 Амьд хяналт — dashboard, үнэ, тоглолтын оноо.
- 👥 Хамтын ажиллагаа — Google Docs шиг зэрэг засах.
- 🎮 Онлайн тоглоом.

**WebSockets** энэ асуудлыг шийднэ — client ба server хооронд **байнгын, хоёр чиглэлт** холбоо үүсгэнэ. Энэ модуль нь real-time-ийг тэгээс гүн заана.

## Урьдчилсан нөхцөл

Энэ бол гол курсын дараах **нэмэлт гүнзгий** модуль. Эдгээрийг эзэмшсэн байх ёстой:
- Module 03 — Node.js
- Module 04 — Express, HTTP
- Module 07 — Authentication (JWT)
- Module 08 — React

## Хичээлүүд (дарааллаар)

| # | Файл | Сэдэв |
|---|------|-------|
| 01 | [`01-what-is-realtime.md`](./01-what-is-realtime.md) | Real-time гэж юу вэ; polling vs SSE vs WebSocket |
| 02 | [`02-websocket-protocol.md`](./02-websocket-protocol.md) | WebSocket протокол гүнзгий (handshake, frame, raw `ws`) |
| 03 | [`03-socketio-intro.md`](./03-socketio-intro.md) | Socket.IO сервер, event, emit/on |
| 04 | [`04-socketio-client.md`](./04-socketio-client.md) | Socket.IO client, React холболт |
| 05 | [`05-rooms-namespaces.md`](./05-rooms-namespaces.md) | Broadcasting, rooms, namespaces |
| 06 | [`06-auth-websockets.md`](./06-auth-websockets.md) | WebSocket дахь authentication (JWT) |
| 07 | [`07-build-chat-app.md`](./07-build-chat-app.md) | Бодит чат апп бүтээх (дадлага) |
| 08 | [`08-scaling-production.md`](./08-scaling-production.md) | Reconnection, Redis, масштаб, production |

## Энэ модулийг дуусгахад чи:

- HTTP, polling, SSE, WebSocket-ийн ялгааг гүн ойлгоно
- WebSocket протокол хэрхэн ажилладгийг (handshake, frame) мэднэ
- Socket.IO-гоор real-time сервер, client бүтээнэ
- Rooms, broadcasting-аар олон хэрэглэгчийг зохион байгуулна
- WebSocket холболтыг JWT-ээр хамгаална
- Бодит чат аппликейшн ганцаараа бүтээнэ
- Production-д масштаблах (Redis adapter, reconnection) аргыг мэднэ

---

➡️ Эхлэх: [`01-what-is-realtime.md`](./01-what-is-realtime.md)
