# 01 — HTTP протокол (гүнзгий)

> API бол HTTP дээр тогтдог. HTTP-г ойлгохгүйгээр API бичих нь суурьгүй байшин барихтай адил. Энэ хичээлд HTTP-г жинхэнэ гүн ойлгоно.

## 🎯 Зорилго

- HTTP request/response-ийн бүтцийг гүн ойлгох
- HTTP методууд (GET, POST, PUT, DELETE...)
- Status code-ууд
- Headers, body

---

## 1. HTTP гэж юу вэ? (сэргээлт + гүнзгий)

**HTTP** (HyperText Transfer Protocol) бол client (browser) ба server хооронд мэдээлэл солилцох **дүрэм журам** (протокол). Module 00-д товч үзсэн — одоо гүнзгийрье.

Гол шинж чанарууд:
- **Request-response загвар:** client асууна (request), server хариулна (response). Үргэлж client эхэлдэг.
- **Stateless (төлөвгүй):** хүсэлт бүр **бие даасан**. Сервер өмнөх хүсэлтийг "санахгүй". (Тийм болохоор нэвтрэлтэд token/session хэрэгтэй — Module 07.)

---

## 2. HTTP Request-ийн бүтэц

Client серверт хүсэлт явуулахдаа дараах хэсгүүдийг илгээнэ:

```
POST /api/users HTTP/1.1          ← 1. Request line (method + зам + хувилбар)
Host: example.com                 ← 2. Headers (нэмэлт мэдээлэл)
Content-Type: application/json
Authorization: Bearer abc123

{                                 ← 3. Body (илгээх өгөгдөл)
  "name": "Bat",
  "email": "bat@mail.com"
}
```

**1. Request line:**
- **Method** — юу хийх вэ (GET, POST...).
- **Path** — аль нөөц рүү (`/api/users`).
- **Version** — HTTP/1.1, HTTP/2.

**2. Headers** — хүсэлтийн тухай нэмэлт мэдээлэл (метадата):
- `Content-Type` — биеийн өгөгдлийн төрөл (`application/json`).
- `Authorization` — нэвтрэлтийн токен.
- `Accept` — ямар хариу хүлээж байгаа.

**3. Body** — серверт **илгээх** өгөгдөл. GET-д ихэвчлэн байхгүй, POST/PUT-д байна.

---

## 3. HTTP методууд — юу хийхийг заана

Метод нь "энэ нөөц дээр **юу хийх**" гэдгийг илэрхийлнэ. REST API-ийн үндэс:

| Метод | Утга | Жишээ | CRUD |
|-------|------|-------|------|
| **GET** | Унших (татах) | Хэрэглэгчдийг авах | Read |
| **POST** | Үүсгэх | Шинэ хэрэглэгч нэмэх | Create |
| **PUT** | Бүтнээр шинэчлэх | Хэрэглэгчийг бүтнээр солих | Update |
| **PATCH** | Хэсэгчлэн шинэчлэх | Зөвхөн имэйл өөрчлөх | Update |
| **DELETE** | Устгах | Хэрэглэгч устгах | Delete |

**Чухал ойлголтууд:**
- **GET** нь өгөгдөл **өөрчлөхгүй** байх ёстой (зөвхөн унших). "Safe" метод.
- **PUT** нь нөөцийг **бүтнээр** солино; **PATCH** нь зөвхөн заасан талбарыг.
- Метод бол зүгээр л "заавар" — серверийн код бодит үйлдлийг хийнэ.

> 📌 Эдгээр 5 метод нь **CRUD** (Create-Read-Update-Delete)-тэй яг тохирно. Module 03-ийн todo CLI-д хийсэн CRUD-ийг сана — одоо HTTP-ээр хийнэ.

---

## 4. HTTP Response-ийн бүтэц

Сервер хариуд нь дараахыг буцаана:

```
HTTP/1.1 200 OK                   ← 1. Status line (код + текст)
Content-Type: application/json    ← 2. Headers
Content-Length: 45

{                                 ← 3. Body (буцаах өгөгдөл)
  "id": 1,
  "name": "Bat"
}
```

**1. Status line** — хүсэлт хэрхэн боловсрогдсон (status code).
**2. Headers** — хариуны тухай мэдээлэл.
**3. Body** — буцаах өгөгдөл (ихэвчлэн JSON).

---

## 5. Status Code-ууд — заавал мэдэх

Status code нь хүсэлт **хэрхэн** боловсрогдсоныг 3 оронтой тоогоор хэлнэ. Эхний цифр нь ангилал:

### 2xx — Амжилттай ✅
| Код | Утга | Хэзээ |
|-----|------|-------|
| **200** OK | Амжилттай | GET амжилттай |
| **201** Created | Үүссэн | POST амжилттай (шинэ нөөц) |
| **204** No Content | Амжилттай, агуулгагүй | DELETE амжилттай |

### 3xx — Чиглүүлэлт ↪️
| Код | Утга |
|-----|------|
| **301** Moved Permanently | Бүрмөсөн нүүсэн |
| **304** Not Modified | Өөрчлөгдөөгүй (cache) |

### 4xx — Client-ийн алдаа ❌ (хүсэлт буруу)
| Код | Утга | Хэзээ |
|-----|------|-------|
| **400** Bad Request | Буруу хүсэлт | Өгөгдөл буруу/дутуу |
| **401** Unauthorized | Нэвтрээгүй | Токен байхгүй/буруу |
| **403** Forbidden | Эрхгүй | Нэвтэрсэн ч эрх хүрэхгүй |
| **404** Not Found | Олдсонгүй | Нөөц байхгүй |
| **409** Conflict | Зөрчил | Жнь: имэйл давхцсан |
| **422** Unprocessable | Боловсруулах боломжгүй | Validation алдаа |

### 5xx — Server-ийн алдаа 🔥 (серверт асуудал)
| Код | Утга |
|-----|------|
| **500** Internal Server Error | Серверийн дотоод алдаа |
| **503** Service Unavailable | Үйлчилгээ боломжгүй |

> 🔑 **Гол дүрэм:**
> - **4xx = client буруудсан** (буруу өгөгдөл, эрхгүй).
> - **5xx = server буруудсан** (код алдаатай, унасан).
> API бичихдээ **зөв status code** буцаах нь маш чухал — frontend үүнээс шалтгаалж өөр өөр ажиллана.

---

## 6. URL ба query parameters

URL нь нөөцийг заана, нэмэлт мэдээллийг query-ээр дамжуулна:

```
https://api.example.com/users?role=admin&page=2
└─────┬──────────────┘└──┬──┘└─────────┬────────┘
   домэйн             зам      query parameters
```

- **Path parameter:** `/users/123` — тодорхой нэг нөөц (id=123).
- **Query parameter:** `?role=admin&page=2` — шүүлт, эрэмбэ, хуудаслалт.

```
GET /users           → бүх хэрэглэгч
GET /users/123       → id=123 хэрэглэгч (path param)
GET /users?role=admin → зөвхөн админ (query param)
GET /users?page=2&limit=10 → 2-р хуудас, 10 ширхэг
```

> Эдгээрийг Express-д хэрхэн уншихыг дараагийн хичээлүүдэд үзнэ (`req.params`, `req.query`).

---

## 7. Content-Type ба JSON

API-ууд ихэвчлэн **JSON** форматаар өгөгдөл солилцоно. `Content-Type` header нь "ямар төрлийн өгөгдөл" гэдгийг хэлнэ:

- `application/json` — JSON (API-д хамгийн түгээмэл).
- `text/html` — HTML хуудас.
- `multipart/form-data` — файл оруулах.
- `application/x-www-form-urlencoded` — HTML form.

> POST/PUT хийхэд `Content-Type: application/json` зааж, биеийг JSON-оор илгээнэ (Module 02-ийн fetch-ийг сана).

---

## 8. Туршиж үзэх хэрэгслүүд

API-тай харьцаж туршихад:
- **Browser** — GET хүсэлтийг хаягаар нь шалгаж болно.
- **Postman / Insomnia** — бүх метод, header, body-г визуалаар тохируулж туршдаг түгээмэл хэрэгсэл.
- **curl** — командын мөрөөс:
  ```bash
  curl https://jsonplaceholder.typicode.com/users
  ```
- **VS Code REST Client** өргөтгөл.
- **fetch** — кодоор (Module 02).

> 💡 Express сервер бичиж эхлэхэд **Postman** суулгахыг зөвлөе — POST/PUT-ийг хялбар туршина.

---

## 📝 Дүгнэлт

- **HTTP** = client-server протокол. Request-response, **stateless**.
- **Request:** method + path + headers + body.
- **Методууд:** GET (унших), POST (үүсгэх), PUT/PATCH (шинэчлэх), DELETE (устгах) = CRUD.
- **Response:** status code + headers + body.
- **Status code:** 2xx амжилт, 3xx чиглүүлэлт, **4xx client алдаа**, **5xx server алдаа**.
- **Path param** (`/users/123`) vs **query param** (`?role=admin`).
- API ихэвчлэн **JSON** (`Content-Type: application/json`).

---

## ✅ Дасгал

1. Дараах нөхцөлд ямар HTTP метод, status code тохирохыг хэл:
   - Шинэ бүтээгдэхүүн нэмэх → ?
   - Бүтээгдэхүүний жагсаалт авах → ?
   - Байхгүй хуудас руу орох → ? (код)
   - Нэвтрэхгүйгээр хувийн мэдээлэл авах гэх → ? (код)
2. `curl https://jsonplaceholder.typicode.com/users` ажиллуулж, хариуг хар.
3. Browser-т `https://jsonplaceholder.typicode.com/users/1` нээж, JSON хариуг ажиглаа.
4. Дараах URL-ийг задал: `/products/45/reviews?sort=newest&page=3` — path param, query param-ийг ялгаж хэл.
5. Өөрийн үгээр: 4xx ба 5xx алдааны ялгаа юу вэ? Тус бүрд жишээ хэл.

---

➡️ Дараагийн хичээл: [`02-rest-principles.md`](./02-rest-principles.md)
