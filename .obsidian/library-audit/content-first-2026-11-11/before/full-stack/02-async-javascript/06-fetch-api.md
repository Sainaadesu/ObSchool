# 06 — fetch — сүлжээний хүсэлт

> Одоо бодит зүйл хийе — интернэтээс өгөгдөл татах. `fetch` нь API-тай харьцах гол хэрэгсэл. Энэ нь frontend (browser) болон орчин үеийн Node хоёуланд ажиллана.

## 🎯 Зорилго

- `fetch`-ээр GET хүсэлт хийж өгөгдөл татах
- JSON хариуг боловсруулах
- POST/PUT/DELETE хүсэлт илгээх
- HTTP алдааг зөв зохицуулах

---

## 1. `fetch` гэж юу вэ?

`fetch` бол сервер рүү HTTP хүсэлт илгээж, хариу авах суурь функц. **Promise буцаадаг** тул async/await-тэй хослоно.

```javascript
async function getData() {
  const response = await fetch("https://jsonplaceholder.typicode.com/users");
  const data = await response.json();
  console.log(data);
}
getData();
```

> 💡 **jsonplaceholder.typicode.com** бол үнэгүй туршилтын API. Дасгал хийхэд тохиромжтой — бодит өгөгдөл буцаадаг.

---

## 2. Хоёр шатлалт боловсруулалт

`fetch`-д **хоёр `await`** хэрэгтэйг анхаараарай:

```javascript
const response = await fetch(url);   // 1. хариу (response объект) хүлээх
const data = await response.json();  // 2. биеийг (body) JSON болгож унших
```

Яагаад хоёр удаа?
- **Эхний `await`** — серверээс хариу **ирэхийг** хүлээнэ (header, статус).
- **Хоёр дахь `await`** — хариуны **биеийг** (өгөгдөл) уншиж, JSON болгож хувиргана. Энэ нь ч асинхрон (том өгөгдөл байж болзошгүй).

`response.json()` нь хариуны текстийг JavaScript объект/массив болгоно.

---

## 3. GET хүсэлт — өгөгдөл татах (анхдагч)

`fetch` нь анхдагчаар **GET** хийдэг (юу ч тохируулахгүй бол):

```javascript
async function getUsers() {
  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/users");
    const users = await response.json();
    users.forEach((user) => console.log(user.name));
  } catch (error) {
    console.log("Татахад алдаа гарлаа:", error.message);
  }
}
```

---

## 4. HTTP статусыг шалгах — ЧУХАЛ алдаа

> ⚠️ **Том анхаарах зүйл:** `fetch` нь 404, 500 зэрэг **HTTP алдаанд `catch`-д ОРОХГҮЙ!** Зөвхөн сүлжээ бүрэн тасрах үед л reject хийдэг. Тиймээс статусыг **гараар** шалгах хэрэгтэй.

```javascript
async function getUser(id) {
  try {
    const response = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`);

    // response.ok нь статус 200-299 бол true
    if (!response.ok) {
      throw new Error(`HTTP алдаа! Статус: ${response.status}`);
    }

    const user = await response.json();
    return user;
  } catch (error) {
    console.log("Алдаа:", error.message);
  }
}
```

- **`response.ok`** — статус 200–299 (амжилттай) бол `true`.
- **`response.status`** — тоон статус код (200, 404, 500 г.м).
- `!response.ok` бол өөрсдөө `throw` хийж `catch`-д унагана.

> Энэ загварыг (status шалгах) санаж ав — олон эхлэгч энэ алдааг гаргадаг.

---

## 5. POST хүсэлт — өгөгдөл илгээх

Шинэ өгөгдөл үүсгэхэд (жнь: бүртгэл, шинэ нийтлэл) POST ашиглана. Хоёр дахь аргументаар тохиргоо өгнө:

```javascript
async function createPost() {
  const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
    method: "POST",                          // HTTP метод
    headers: {
      "Content-Type": "application/json",    // "JSON илгээж байна" гэж хэлэх
    },
    body: JSON.stringify({                   // объектыг JSON текст болгох
      title: "Миний нийтлэл",
      body: "Агуулга...",
      userId: 1,
    }),
  });

  const data = await response.json();
  console.log("Үүссэн:", data);
}
```

**Гол зүйлс:**
- `method: "POST"` — хүсэлтийн төрөл.
- `headers` — `Content-Type: application/json` нь "би JSON илгээж байна" гэж серверт хэлнэ.
- `body: JSON.stringify(...)` — JavaScript объектыг **JSON текст** болгож илгээнэ (`JSON.stringify` нь объект → текст).

> `response.json()` нь текст → объект (унших), `JSON.stringify()` нь объект → текст (илгээх). Эсрэг хоёр үйлдэл.

---

## 6. PUT ба DELETE

```javascript
// PUT — өгөгдөл шинэчлэх
await fetch(`https://jsonplaceholder.typicode.com/posts/1`, {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "Шинэчилсэн гарчиг" }),
});

// DELETE — устгах
await fetch(`https://jsonplaceholder.typicode.com/posts/1`, {
  method: "DELETE",
});
```

> Эдгээр HTTP метод (GET/POST/PUT/DELETE)-ийн утга учрыг Module 04-д REST API-ийн хүрээнд гүн үзнэ. Одоохондоо fetch-ээр хэрхэн илгээхийг мэдэхэд хангалттай.

---

## 7. Бүрэн жишээ — дахин ашиглаж болох функц

```javascript
async function apiRequest(url, method = "GET", body = null) {
  try {
    const options = {
      method,
      headers: { "Content-Type": "application/json" },
    };
    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.log("API алдаа:", error.message);
    throw error;  // дуудсан кодод алдааг дамжуулна
  }
}

// Хэрэглээ:
const users = await apiRequest("https://jsonplaceholder.typicode.com/users");
const newPost = await apiRequest(
  "https://jsonplaceholder.typicode.com/posts",
  "POST",
  { title: "Сайн уу", userId: 1 }
);
```

> Энэ загвар нь Module 08-д React-ээс backend рүү хүсэлт хийхэд маш ашигтай болно.

---

## 📝 Дүгнэлт

- **`fetch`** — HTTP хүсэлт хийх суурь функц, Promise буцаана.
- Хоёр `await`: эхнийх хариуг, хоёр дахь нь `response.json()`-аар биеийг авна.
- **GET** анхдагч; **POST/PUT/DELETE**-д `method`, `headers`, `body` тохируулна.
- `body: JSON.stringify(obj)` — объектыг JSON текст болгож илгээнэ.
- ⚠️ `fetch` нь 404/500-д `catch`-д **орохгүй** — **`response.ok`**-ийг гараар шалга.
- `Content-Type: application/json` header POST/PUT-д чухал.

---

## ✅ Дасгал

Туршилтын API: `https://jsonplaceholder.typicode.com`

1. `/users`-ээс бүх хэрэглэгчийг татаж, зөвхөн нэрсийг нь хэвл.
2. `/users/1`-ээс нэг хэрэглэгч татаж, `response.ok`-ийг шалгасан хувилбараар бич.
3. `/posts`-д шинэ нийтлэл **POST** хийж, буцаасан үр дүнг хэвл.
4. Байхгүй хаяг (`/users/99999`) рүү хүсэлт хийж, алдааг зөв зохицуулж байгааг шалга.
5. Дээрх `apiRequest` функцийг өөрөө бичээд, GET ба POST хоёуланд туршиж үз.

---

## 🎉 Модуль 02 дууслаа!

Чи одоо асинхрон JavaScript-ийг эзэмшлээ:
- ✅ Sync vs async, single-threaded
- ✅ Event loop (call stack, queue, microtask)
- ✅ Callbacks ба callback hell
- ✅ Promises (.then/.catch, chaining, Promise.all)
- ✅ async/await + try/catch
- ✅ fetch-ээр API-тай харьцах

**Энэ бол маш том ачаалал байсан!** Эдгээр нь backend-ийн суурь. Одоо чи API, database сурахад бэлэн боллоо. Дараагийн модульд JavaScript-ийг **сервер дээр** ажиллуулах Node.js руу орно.

---

➡️ Дараагийн модуль: [`../03-nodejs-npm/README.md`](../03-nodejs-npm/README.md)
