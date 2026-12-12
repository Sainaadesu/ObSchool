# 06 — fetch — сүлжээний хүсэлт

> Одоо бодит зүйл хийе — интернэтээс өгөгдөл татах. `fetch` нь API-тай харьцах гол хэрэгсэл. Энэ нь frontend (browser) болон орчин үеийн Node хоёуланд ажиллана.

## 🎯 Зорилго

- `fetch`-ээр GET хүсэлт хийж өгөгдөл татах
- JSON хариуг боловсруулах
- POST/PUT/DELETE хүсэлт илгээх
- HTTP status, body унших/JSON parse, хүсэлт цуцлах алдааг ялгах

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

`response.json()` нь body-ийн текстийг JSON дүрмээр уншиж JavaScript утга болгоно: object/array-аас гадна string, number, `null` ч байж болно. «Зөв JSON» нь «манай app-ийн зөв User» гэсэн баталгаа биш. Дээрх хоёр `await` нь **JSON body-той endpoint-ийн** жишээ; body-гүй амжилттай хариунд хоёр дахь алхам хэрэггүй.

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

`fetch` нь 404, 500 хариуг авсан бол `Response` буцаана; status-ыг нь бид шалгана. Харин холболтын доголдол, дэмжихгүй scheme, browser-ийн CORS хориг, хүсэлт цуцлагдах зэрэгт Promise rejected болж болно. Дараах `throw` нь HTTP status-ыг манай function-ийн алдааны замд оруулж байгаа хэрэг. `catch` ажиллалаа гэдгээр «сүлжээ тасарсан» гэж ганц дүгнэлт хийхгүй.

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

**Нэмэлт тайлбар — нэг устгалын үр дүн.** Сервер `DELETE /posts/7` хүсэлтийг амжилттай гүйцэтгээд `204 No Content` өгчээ. Устгал амжилттай боловч хариунд JSON байхгүй. Хоосон body-г `response.json()` гэж уншвал parse алдаа гарч, амжилттай устгалыг UI «бүтэлгүй» гэж мэдээлж болно. [MDN — 204](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/204), [Response.json — Exceptions](https://developer.mozilla.org/en-US/docs/Web/API/Response/json#exceptions) — 2026-11-12-нд нээв.

Доорх helper-ийн гэрээ: JSON endpoint-ийн `200/201` хариуг parse хийнэ; `204` болон `HEAD`-д `null` буцаана; non-2xx хариунд алдаа өгнө. `null` энд «body байхгүй» гэсэн бидний сонголт, HTTP-ийн заавал буцаах JavaScript утга биш. Өөр media type/өөр body-гүй status хэрэгтэй бол гэрээг нь эхлээд өргөтгөнө.

```javascript
async function readJsonResponse(response, method = "GET") {
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  if (response.status === 204 || method.toUpperCase() === "HEAD") return null;
  return response.json();
}

async function apiRequest(url, method = "GET", body, { signal } = {}) {
  const hasBody = body !== undefined;
  const response = await fetch(url, {
    method,
    signal,
    ...(hasBody && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  return readJsonResponse(response, method);
}

// Хэрэглээ:
const users = await apiRequest("https://jsonplaceholder.typicode.com/users");
const newPost = await apiRequest(
  "https://jsonplaceholder.typicode.com/posts",
  "POST",
  { title: "Сайн уу", userId: 1 }
);
```

`hasBody` нь truthiness биш, аргумент үнэхээр өгсөн эсэхийг шалгасан. Тиймээс JSON `false`, `0`, `null` ч body болж илгээгдэнэ. JSON header-ийг body-той үед л нэмнэ. Энэ нь JSON-д зориулсан сургалтын helper; файл upload, auth/cookie болон runtime User schema-г бүрэн хэрэгжүүлээгүй.

### Сүлжээ шаардахгүй өөр ажилласан жишээ

Browser/Node-ийн `Response` constructor-оор хариуны объектыг өөрсдөө үүсгэж болно. Энэ нь сервер рүү request явуулахгүй; body унших дүрмийг тусад нь ажиглах fixture юм. Дээрх хоёр function-тай хамт `.mjs` файлд ажиллуул:

```javascript
const jsonReply = new Response('{"id":7,"title":"HTTP давтах"}', { status: 200 });
console.log((await readJsonResponse(jsonReply)).title); // HTTP давтах
console.log(await readJsonResponse(new Response(null, { status: 204 }))); // null

try {
  await readJsonResponse(new Response("{broken", { status: 200 }));
} catch (error) {
  console.log(error.name); // SyntaxError — HTTP 200 ирсэн ч body нь буруу JSON
}
```

### Хүсэлт цуцлахад юу өөрчлөгдөх вэ?

Хэрэглэгч хайлтын цонхоо хаавал тэр preview-ийн үр дүн цааш хэрэггүй байж болно. `AbortController` нь цуцлах удирдлага; түүний `signal`-ийг хүсэлтэд өгнө. `abort()` нь client-ийн хүлээлт/body уншилтыг зогсоох оролдлого. Ердийн `abort()`-оос гарсан `AbortError`-ийг UI дээр «сервер унав» гэж үзүүлэхгүй. [MDN — Canceling a request](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch#canceling_a_request) — 2026-11-12-нд нээв.

```javascript
const controller = new AbortController();
controller.abort(); // энэ удаа хүсэлт эхлэхээс өмнө зориуд цуцлав

try {
  await apiRequest("https://example.invalid/preview", "GET", undefined, {
    signal: controller.signal,
  });
} catch (error) {
  if (error.name === "AbortError") console.log("Хүлээлтийг цуцалсан");
  else console.log("Хүсэлтийг ашиглаж чадсангүй:", error.message);
}
```

Энэ `.invalid` хаяг нь жинхэнэ API биш; өмнө нь цуцалсан signal-ийн жишээнд гаднын сервер шаардахгүй. UI-д дараа нь Cancel товч controller-ийн `abort()`-ийг дууддаг болно. Цуцалсан POST сервер дээр аль хэдийн хадгалагдсан байж болно: client-ийн abort нь DB rollback биш. Үр дүн тодорхойгүй mutation-ийг сохроор дахин явуулахгүй, серверийн төлөв/давхардлын гэрээгээр шийднэ. Хуучин хайлтын хариу шинэ дэлгэцийг дарахаас хамгаалах cleanup-ийг [React fetch хэсэгт](../08-react-frontend/05-fetching-data.md) холбож үзнэ.

| Кейс | Аль алхамд шийдвэр гарах вэ? | Энэ helper-ийн үр дүн |
|---|---|---|
| `200` + зөв JSON | Status зөв → body parse | JavaScript утга |
| `204` + body-гүй | Status зөв → parse алгасна | `null` |
| `404` | Status шалгах | `HTTP 404` алдаа |
| `200` + буруу JSON | Body parse | `SyntaxError` |
| Энгийн `abort()` | Fetch эсвэл body уншилт | `AbortError`; intentional cancel-ийг ялгана |

---

## 📝 Дүгнэлт

- **`fetch`** — HTTP хүсэлт хийх суурь функц, Promise буцаана.
- JSON body-той хариунд эхлээд `Response`, дараа нь body-ийн parse үр дүнг хүлээнэ. `204`/`HEAD`-д JSON parse хийхгүй.
- **GET** анхдагч; **POST/PUT/DELETE**-д `method`, `headers`, `body` тохируулна.
- `body: JSON.stringify(obj)` — объектыг JSON текст болгож илгээнэ.
- ⚠️ `fetch` нь 404/500-д `catch`-д **орохгүй** — **`response.ok`**-ийг гараар шалга.
- `Content-Type: application/json` header POST/PUT-д чухал.
- Status алдаа, JSON parse алдаа, холболтын доголдол, intentional cancel нь өөр нөхцөл. Abort нь серверийн mutation-ийг буцаасан баталгаа биш.

---

## ✅ Дасгал

Туршилтын API: `https://jsonplaceholder.typicode.com`

1. `/users`-ээс бүх хэрэглэгчийг татаж, зөвхөн нэрсийг нь хэвл.
2. `/users/1`-ээс нэг хэрэглэгч татаж, `response.ok`-ийг шалгасан хувилбараар бич.
3. `/posts`-д шинэ нийтлэл **POST** хийж, буцаасан үр дүнг хэвл.
4. Байхгүй хаяг (`/users/99999`) рүү хүсэлт хийж, алдааг зөв зохицуулж байгааг шалга.
5. Дээрх `apiRequest` функцийг өөрөө бичээд, GET ба POST хоёуланд туршиж үз.
6. **Бие даасан өөрчилсөн кейс:** зураг устгах endpoint `204`, жагсаалт endpoint `200` + JSON array, эвдэрсэн preview endpoint `200` + HTML текст өгдөг байг. `Response` fixture-үүдээр гурвыг тус тус шалга; урьдчилан таасан үр дүн, бодит status, аль алхамд алдаа гарсныг тэмдэглэ. Дараа нь өмнө цуцалсан signal-тай preview хүсэлтэд «дахин оролд» гэсэн серверийн алдаа харуулахгүй бодлого гарга. Устгалын амжилтыг parse алдаагаар үгүйсгээгүй, буруу body-г хоосон зөв жагсаалт болгож нуугаагүй, cancel ба failure-ийг ялгасан байх нь шалгуур. Шийдлийн угсралт энд өгөөгүй.

Бэлтгэлийн бодит шалгалт, 2026-11-12: Node v24.13.1 дээр энэ helper-ийг Markdown-аас уншиж, loopback mock HTTP серверийн JSON/204/404/malformed JSON/HEAD/цуцлалтын кейсүүдээр assertions ажиллуулсан. Browser CORS, React UI, бодит internet API болон суралцагчийн бие даасан ажлыг шалгаагүй.

---

## 🎉 Модуль 02 дууслаа!

Доорх чадварыг өөрийн код/тайлбар/алдааны кейсээр нотолсон үед модулийг дууссанд тооцно:
- ✅ Sync vs async, single-threaded
- ✅ Event loop (call stack, queue, microtask)
- ✅ Callbacks ба callback hell
- ✅ Promises (.then/.catch, chaining, Promise.all)
- ✅ async/await + try/catch
- ✅ fetch-ээр API-тай харьцах

Эдгээр нь backend-ийн суурь. Дасгал, алдааны кейс, өөрийн тайлбараар дутуу prerequisite-аа нөхсөний дараа JavaScript-ийг **сервер дээр** ажиллуулах Node.js модуль руу орно. Файл уншсан нь дангаараа эдгээр чадварын нотолгоо биш.

---

➡️ Дараагийн модуль: [`../03-nodejs-npm/README.md`](../03-nodejs-npm/README.md)
