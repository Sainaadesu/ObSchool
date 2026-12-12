# 05 — async / await (орчин үеийн арга)

> Promise-ийг бүр ч цэвэр, синхрон код шиг уншигдахаар бичих арга. Өнөөдрийн backend кодын **стандарт**. Чи цаашид ихэвчлэн ингэж бичнэ.

## 🎯 Зорилго

- `async` ба `await` түлхүүр үгсийг ойлгох
- async/await-аар цэвэрхэн асинхрон код бичих
- `try/catch`-аар алдаа барих
- Дараалсан vs зэрэгцээ гүйцэтгэл

---

## 1. async/await гэж юу вэ?

`async/await` бол **Promise дээр баригдсан** илүү ойлгомжтой синтакс. Доороо яг л Promise — зүгээр л бичих хэлбэр нь цэвэрхэн.

**Гол санаа:** асинхрон кодыг **синхрон код шиг, дээрээс доош** уншигдахаар бичих боломж олгоно.

```javascript
// Promise (.then) хэлбэр:
function getData() {
  return fetch(url)
    .then((res) => res.json())
    .then((data) => console.log(data));
}

// async/await хэлбэр (ижил зүйл, илүү цэвэр):
async function getData() {
  const res = await fetch(url);
  const data = await res.json();
  console.log(data);
}
```

Хоёр код **ижил** ажиллана. Гэхдээ async/await нь синхрон код шиг уншигдана.

---

## 2. `async` түлхүүр үг

Функцийн өмнө `async` бичвэл тэр функц **үргэлж Promise буцаадаг** болно:

```javascript
async function hello() {
  return "Сайн уу";
}

hello().then((msg) => console.log(msg));  // "Сайн уу"
// async функц утгыг автоматаар Promise болгож буцаасан
```

Arrow function-д:
```javascript
const hello = async () => "Сайн уу";
```

---

## 3. `await` түлхүүр үг

`await` нь Promise-ийн **дуусахыг хүлээж**, үр дүнг нь шууд буцаана. Зөвхөн `async` функц дотор ашиглаж болно:

```javascript
async function getUser() {
  const response = await fetch("/api/user");  // Promise дуустал хүлээнэ
  const user = await response.json();          // үр дүнг шууд авна
  console.log(user);  // объект (Promise биш!)
}
```

`await` нь:
- Promise дуустал тэр мөрөнд **"хүлээнэ"** (гэхдээ event loop-оор бусад код ажилласаар — блоклохгүй).
- Promise амжилттай бол **үр дүнг** (resolve хийсэн утгыг) буцаана.
- Promise алдаатай бол **алдаа шиднэ** (try/catch-аар барина).

> 🔑 `await`-гүйгээр `fetch(url)` нь Promise объект буцаана. `await fetch(url)` нь **бодит хариуг** буцаана. Энэ ялгааг сайн ойлго.

---

## 4. Алдаа боловсруулах — `try/catch`

async/await-ийн том давуу тал: алдааг ердийн **`try/catch`**-аар барина (Module 01-09-ийн мэдлэг энд хэрэгтэй):

```javascript
async function getUser(id) {
  try {
    const response = await fetch(`/api/users/${id}`);
    const user = await response.json();
    console.log(user);
    return user;
  } catch (error) {
    console.log("Хэрэглэгч авахад алдаа гарлаа:", error.message);
  }
}
```

`.then/.catch`-аас илүү ойлгомжтой — синхрон кодын алдаа барихтай яг адил.

---

## 5. Callback hell → Promise → async/await (харьцуулалт)

Нэг л зорилгыг 3 аргаар бичье. Хувьслыг хараарай:

**Callback hell:**
```javascript
getUser(1, (user) => {
  getOrders(user, (orders) => {
    getDetails(orders[0], (details) => {
      console.log(details);
    });
  });
});
```

**Promise chain:**
```javascript
getUser(1)
  .then((user) => getOrders(user))
  .then((orders) => getDetails(orders[0]))
  .then((details) => console.log(details))
  .catch((err) => console.log(err));
```

**async/await (хамгийн цэвэр):**
```javascript
async function run() {
  try {
    const user = await getUser(1);
    const orders = await getOrders(user);
    const details = await getDetails(orders[0]);
    console.log(details);
  } catch (err) {
    console.log(err);
  }
}
```

→ async/await нь синхрон код шиг уншигдана. Тийм болохоор өнөөдрийн стандарт.

---

## 6. Дараалсан vs зэрэгцээ — нийтлэг алдаа

`await`-ийг буруу ашиглавал кодыг **удаашруулна**. Анхаар:

### ❌ Удаан (шаардлагагүй дараалал)

```javascript
async function getData() {
  const users = await fetch("/api/users");      // 1 сек хүлээнэ
  const products = await fetch("/api/products"); // ДАРАА нь дахин 1 сек
  // Нийт: 2 секунд (хоорондоо хамааралгүй атлаа дараалсан!)
}
```

### ✅ Хурдан (зэрэгцээ — Promise.all)

```javascript
async function getData() {
  const [users, products] = await Promise.all([
    fetch("/api/users"),
    fetch("/api/products"),
  ]);
  // Нийт: ~1 секунд (зэрэг ажилласан)
}
```

> 📌 **Дүрэм:** Хэрэв үйлдлүүд **хоорондоо хамааралгүй** бол `Promise.all`-аар зэрэг ажиллуул. Зөвхөн нэг нь нөгөөгөөсөө **хамаардаг** үед л дараалуул (`await` нэг нэгээр).

---

## 7. Бодит backend жишээ (урьдчилсан харц)

Цаашид Express-д ингэж бичих болно:

```javascript
app.get("/api/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);  // DB query
    if (!user) {
      return res.status(404).json({ message: "Олдсонгүй" });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Серверийн алдаа" });
  }
});
```

> Энэ кодыг одоо бүрэн ойлгохгүй байж болно — Express, MongoDB-г хараахан үзээгүй. Гол нь: backend дахь бараг бүх route нь `async` бөгөөд DB үйлдлийг `await`-ээр хүлээж, `try/catch`-аар алдааг барина. Энэ загвар чамайг даган явна.

---

## 📝 Дүгнэлт

- **async/await** = Promise дээрх цэвэр синтакс. Асинхроныг синхрон код шиг уншигдахаар бичнэ.
- **`async`** функц үргэлж Promise буцаана.
- **`await`** Promise дуустал хүлээж, **үр дүнг** буцаана (зөвхөн `async` дотор).
- Алдааг ердийн **`try/catch`**-аар барина.
- Хамааралгүй үйлдлүүдийг **`Promise.all`**-аар зэрэг ажиллуул (удаашруулахаас сэргийл).
- Энэ бол өнөөдрийн backend кодын стандарт.

---

## ✅ Дасгал

1. `delay(ms)` (Promise буцаах)-ыг ашиглаж, `async` функц дотор `await delay(1000)` хийгээд дараа нь мессеж хэвлэ.
2. Module 02-03-ийн `getUser`/`getOrders` жишээг **async/await**-аар дахин бич.
3. Алдаа шиддэг async функц бичээд `try/catch`-аар бари.
4. **Хурд харьцуулах:** Хоёр `delay(1000)`-г (а) дараалуулан, (б) `Promise.all`-аар бичээд, аль нь хурдан болохыг `console.time`-аар хэмжиж үз.
5. Өөрийн үгээр: `await fetch(url)` ба `fetch(url)` хоёрын ялгаа юу вэ?

---

➡️ Дараагийн хичээл: [`06-fetch-api.md`](./06-fetch-api.md)
