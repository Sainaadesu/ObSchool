# 04 — Promises

> Callback hell-ийн шийдэл. Promise бол орчин үеийн асинхрон JavaScript-ийн суурь. async/await ч дотроо Promise ашигладаг тул заавал ойлгох ёстой.

## 🎯 Зорилго

- Promise гэж юу вэ, ямар төлөвтэй байдгийг ойлгох
- `.then()`, `.catch()`, `.finally()` ашиглах
- Promise гинж (chaining) хийх
- `Promise.all` зэрэг хэрэгслүүд

---

## 1. Promise гэж юу вэ?

**Promise** (амлалт) бол "ирээдүйд дуусах асинхрон үйлдлийн үр дүнг төлөөлөх объект". Нэрнийх нь дагуу — "Би одоо хариу өгч чадахгүй ч, дуусахад үр дүнг **амлаж байна**".

> 🍕 **Зүйрлэл:** Пиццаны захиалгын дугаар гэж бодъё. Пицца одоо бэлэн биш, гэхдээ дугаар (Promise) чинь гарт байна. Хоёр зүйлийн нэг болно: пицца бэлэн болно (**fulfilled**) эсвэл "уучлаарай, боломжгүй" гэнэ (**rejected**).

### Promise-ийн 3 төлөв

```
                    ┌──────────────┐
                    │   PENDING    │  ← хүлээгдэж байна (анхны төлөв)
                    │  (хүлээж буй)│
                    └──────┬───────┘
                           │
              ┌────────────┴────────────┐
              ▼                          ▼
      ┌──────────────┐          ┌──────────────┐
      │  FULFILLED   │          │  REJECTED    │
      │ (амжилттай)  │          │  (амжилтгүй) │
      └──────────────┘          └──────────────┘
```

- **Pending** — хүлээгдэж байна (одоохондоо үр дүнгүй).
- **Fulfilled** — амжилттай дуусч, **утга** буцаасан.
- **Rejected** — алдаатай дуусч, **алдаа** буцаасан.

Нэг л удаа төлөв өөрчлөгдөнө: pending → fulfilled **эсвэл** pending → rejected.

---

## 2. Promise хэрэглэх — `.then()` ба `.catch()`

Ихэвчлэн бид Promise-ийг **өөрсдөө үүсгэхгүй**, харин сан (fetch, MongoDB г.м) буцаасан Promise-ийг **ашиглана**.

```javascript
fetch("https://api.example.com/users")  // Promise буцаана
  .then((response) => {
    // ✅ амжилттай (fulfilled) — үр дүнг боловсруулна
    console.log("Хариу ирлээ", response);
  })
  .catch((error) => {
    // ❌ алдаа (rejected) — алдааг барина
    console.log("Алдаа гарлаа", error);
  });
```

- **`.then(callback)`** — Promise **амжилттай** болоход ажиллана, үр дүнг авна.
- **`.catch(callback)`** — Promise **алдаатай** болоход ажиллана, алдааг авна.
- **`.finally(callback)`** — амжилттай ч, алдаатай ч **үргэлж** ажиллана.

```javascript
fetch(url)
  .then((data) => console.log(data))
  .catch((err) => console.log(err))
  .finally(() => console.log("Дууслаа"));  // үргэлж
```

---

## 3. Promise гинж (Chaining) — callback hell-ийн шийдэл

`.then()` нь **шинэ Promise буцаадаг** тул хооронд нь **гинжлэж** болно. Энэ нь callback hell-ийг хавтгай, цэвэрхэн болгоно:

**Өмнөх callback hell:**
```javascript
getUser(1, (user) => {
  getOrders(user, (orders) => {
    getDetails(orders[0], (details) => {
      console.log(details);
    });
  });
});
```

**Promise-аар (хавтгай гинж):**
```javascript
getUser(1)
  .then((user) => getOrders(user))      // user буцаагаад дараагийнхад дамжуулна
  .then((orders) => getDetails(orders[0]))
  .then((details) => console.log(details))
  .catch((error) => console.log("Алдаа:", error));  // БҮХ алдааг нэг газар!
```

**Гол давуу талууд:**
- 📏 Код **хавтгай** — баруун тийш гүнзгийрэхгүй.
- 🎯 **Нэг `.catch()`** бүх алхмын алдааг барина (callback hell-д алдаа шалгалт давтагддаг байсан).
- 👁️ Дарааллыг дээрээс доош уншихад ойлгомжтой.

> 🔑 **Чухал дүрэм:** `.then()` дотор утга `return` хийвэл, тэр утга дараагийн `.then()`-д дамжина. Хэрэв Promise `return` хийвэл, дараагийн `.then()` нь түүний үр дүнг хүлээнэ.

---

## 4. Өөрөө Promise үүсгэх

Хааяа өөрөө Promise үүсгэх хэрэгтэй болдог (жнь: хуучин callback API-г Promise болгох):

```javascript
const myPromise = new Promise((resolve, reject) => {
  // асинхрон үйлдэл хийнэ
  const success = true;

  if (success) {
    resolve("Амжилттай!");   // → .then()-д очно
  } else {
    reject("Алдаа гарлаа");  // → .catch()-д очно
  }
});

myPromise
  .then((result) => console.log(result))   // "Амжилттай!"
  .catch((error) => console.log(error));
```

- `resolve(утга)` — Promise-ийг **амжилттай** болгож, утгыг `.then()`-д дамжуулна.
- `reject(алдаа)` — Promise-ийг **алдаатай** болгож, `.catch()`-д дамжуулна.

Практик жишээ — `setTimeout`-ийг Promise болгох:

```javascript
function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

delay(2000).then(() => console.log("2 секунд өнгөрлөө"));
```

---

## 5. Олон Promise зэрэг ажиллуулах

### `Promise.all` — бүгдийг зэрэг, бүгдийг хүлээх

Хэд хэдэн **бие даасан** асинхрон үйлдлийг **зэрэг** эхлүүлж, бүгдийг нь дуусахыг хүлээнэ:

```javascript
Promise.all([
  fetch("/api/users"),
  fetch("/api/products"),
  fetch("/api/orders"),
])
  .then(([users, products, orders]) => {
    // бүгд дууссаны дараа, үр дүнгүүд массиваар ирнэ
    console.log(users, products, orders);
  })
  .catch((error) => {
    // аль нэг нь л алдаа өгвөл энд орно
    console.log("Аль нэг хүсэлт амжилтгүй", error);
  });
```

> 💡 Дараалуулахын оронд **зэрэг** ажиллуулдаг тул маш хурдан. 3 хүсэлт тус бүр 1 секунд бол: дараалбал 3 секунд, `Promise.all`-аар ~1 секунд.

### Бусад хувилбарууд (товч)

- **`Promise.allSettled`** — бүгдийг хүлээнэ, аль нь амжилттай/амжилтгүйг хэлнэ (нэг нь унасан ч бусдыг орхихгүй).
- **`Promise.race`** — хамгийн **түрүүлж** дууссаныг буцаана.
- **`Promise.any`** — хамгийн түрүүлж **амжилттай** болсныг буцаана.

---

## 📝 Дүгнэлт

- **Promise** = ирээдүйн асинхрон үр дүнг төлөөлөх объект.
- 3 төлөв: **pending → fulfilled / rejected**.
- **`.then()`** амжилт, **`.catch()`** алдаа, **`.finally()`** үргэлж.
- **Chaining:** `.then()` гинжлэн, callback hell-ийг хавтгай болгоно. Нэг `.catch()` бүх алдааг барина.
- `new Promise((resolve, reject) => ...)`-аар өөрөө үүсгэнэ.
- **`Promise.all([...])`** — олон үйлдлийг зэрэг ажиллуулж, бүгдийг хүлээнэ.

---

## ✅ Дасгал

1. `delay(ms)` функцийг (Promise буцаах) бичээд, `.then()`-ээр 1 секундын дараа мессеж хэвлэ.
2. `new Promise` ашиглан санамсаргүйгээр амжилт/алдаа болдог Promise үүсгэ (`Math.random() > 0.5`). `.then`/`.catch`-аар зохицуул.
3. Гурван `delay`-г **гинжлэн** дараалуулж, "1", "2", "3"-ийг 1 секунд тутамд хэвлэ.
4. `Promise.all` ашиглан гурван өөр хугацааны `delay`-г зэрэг ажиллуулж, бүгд дуусахад "Бүгд дууслаа" гэж хэвл.
5. Өөрийн үгээр: Promise chaining нь callback hell-ийг хэрхэн шийддэг вэ?

---

➡️ Дараагийн хичээл: [`05-async-await.md`](./05-async-await.md)
