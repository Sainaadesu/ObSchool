# 09 — Алдаа боловсруулах (Error Handling)

> Код үргэлж төгс ажилладаггүй. Сүлжээ тасрах, файл олдохгүй байх, хэрэглэгч буруу өгөгдөл оруулах — эдгээрийг **зохистой** зохицуулах нь мэргэжлийн инженерийн шинж. Энэ нь backend-д онцгой чухал.

## 🎯 Зорилго

- Алдааны төрлүүдийг ойлгох
- `try/catch/finally`-ээр алдаа барих
- `throw`-оор санаатай алдаа үүсгэх
- Алдаа боловсруулах сайн дадал

---

## 1. Алдаа гэж юу вэ?

Код ажиллах явцад асуудал гарвал JavaScript **алдаа (error)** "шиддэг" (throw). Засаагүй алдаа гарвал программ **зогсдог** (crash):

```javascript
console.log("Эхэллээ");
null.toUpperCase();  // ❌ TypeError — энд зогсоно
console.log("Энэ хэвлэгдэхгүй");  // хүрэхгүй
```

Backend-д энэ нь ноцтой — нэг хэрэглэгчийн алдаа бүх серверийг унагаж болзошгүй. Тиймээс алдааг **барьж** зохицуулах хэрэгтэй.

---

## 2. Алдааны нийтлэг төрлүүд

```javascript
// TypeError — буруу төрөлтэй үйлдэл
null.toUpperCase();        // null дээр string метод

// ReferenceError — байхгүй хувьсагч
console.log(undefinedVar);

// SyntaxError — буруу бичлэг (код ажиллахаас өмнө)
// const x = ;

// RangeError — хүлээн зөвшөөрөгдөх хязгаараас гадуур
```

Алдааны объект ихэвчлэн 2 чухал талбартай:
- `name` — алдааны төрөл (жнь: `"TypeError"`)
- `message` — тайлбар (жнь: `"Cannot read properties of null"`)

---

## 3. `try / catch` — алдаа барих

Эрсдэлтэй кодыг `try` блокт хийнэ. Алдаа гарвал `catch` блок ажиллаж, программ **үргэлжилнэ**:

```javascript
try {
  const data = null;
  console.log(data.name);  // алдаа гарна
  console.log("Энэ хэвлэгдэхгүй");
} catch (error) {
  console.log("Алдаа гарлаа:", error.message);
}

console.log("Программ үргэлжилж байна");  // ✅ ажиллана
```

Гаралт:
```
Алдаа гарлаа: Cannot read properties of null (reading 'name')
Программ үргэлжилж байна
```

`catch (error)` — `error` бол баригдсан алдааны объект. `error.message`, `error.name`-ээр мэдээлэл авна.

---

## 4. `finally` — үргэлж ажиллана

`finally` блок нь алдаа гарсан ч, гараагүй ч **үргэлж** ажиллана. Цэвэрлэгээ (файл хаах, холболт салгах) хийхэд тохиромжтой:

```javascript
try {
  console.log("Үйлдэл хийж байна");
  // алдаа гарч магадгүй
} catch (error) {
  console.log("Алдаа:", error.message);
} finally {
  console.log("Энэ үргэлж ажиллана");  // цэвэрлэгээ
}
```

---

## 5. `throw` — санаатай алдаа үүсгэх

Заримдаа бид **өөрсдөө** алдаа үүсгэх хэрэгтэй болдог — жишээ нь буруу оролт ирэхэд:

```javascript
function divide(a, b) {
  if (b === 0) {
    throw new Error("Тэгд хуваах боломжгүй");
  }
  return a / b;
}

try {
  console.log(divide(10, 2));  // 5
  console.log(divide(10, 0));  // алдаа шиднэ
} catch (error) {
  console.log("Алдаа:", error.message);  // "Тэгд хуваах боломжгүй"
}
```

`throw new Error("...")` нь өөрийн тодорхойлсон мессежтэй алдаа үүсгэнэ. Энэ нь "энэ нөхцөл буруу, цааш үргэлжлүүлж болохгүй" гэж хэлэх арга.

> 📌 Backend-д validation (өгөгдөл шалгах) хийхэд `throw` байнга хэрэглэгдэнэ. Module 04-д API-д хэрхэн алдаа зохицуулахыг дэлгэрэнгүй үзнэ.

---

## 6. Custom Error классууд

Том төсөлд алдааны төрлийг ялгахын тулд өөрийн алдааны класс үүсгэдэг:

```javascript
class ValidationError extends Error {
  constructor(message) {
    super(message);       // эх классын constructor дуудах
    this.name = "ValidationError";
  }
}

function createUser(age) {
  if (age < 0) {
    throw new ValidationError("Нас сөрөг байж болохгүй");
  }
  // ...
}

try {
  createUser(-5);
} catch (error) {
  if (error instanceof ValidationError) {
    console.log("Шалгалтын алдаа:", error.message);
  } else {
    console.log("Тодорхойгүй алдаа:", error.message);
  }
}
```

`extends Error` — хичээл 07-ийн class өвлөлт энд хэрэгтэй болж байна. `instanceof`-оор алдааны төрлийг шалгаж, өөр өөрөөр зохицуулна.

---

## 7. Асинхрон код дахь алдаа (товч)

`async/await` дахь алдааг ч `try/catch`-аар барина (Module 02-д дэлгэрэнгүй):

```javascript
async function fetchData() {
  try {
    const response = await fetch("https://...");
    const data = await response.json();
    return data;
  } catch (error) {
    console.log("Татахад алдаа гарлаа:", error.message);
  }
}
```

> Backend-д бараг бүх DB, сүлжээний үйлдэл асинхрон тул `try/catch`-ийг ингэж байнга хэрэглэнэ. Одоохондоо энэ хэлбэрийг тогтоож ав.

---

## 8. Сайн дадал

- **Алдааг "залгиж" бүү орхи.** Хоосон `catch {}` бүү бич — наад зах нь log хий.
- **Тодорхой мессеж бич.** "Алдаа гарлаа" биш, "Хэрэглэгч олдсонгүй: id=5" гэх мэт.
- **Зөвхөн зохицуулж чадах алдааг бари.** Бусдыг дээш нь "дамжуул".
- **Хэрэглэгчид техникийн дэлгэрэнгүй бүү харуул** — энгийн мессеж өг, дэлгэрэнгүйг log-д үлдээ.

```javascript
// ❌ Муу
try { риск(); } catch (e) {}  // чимээгүй залгисан

// ✅ Сайн
try {
  риск();
} catch (error) {
  console.error("Үйлдэл амжилтгүй:", error.message);
  // шаардлагатай бол хэрэглэгчид ойлгомжтой мессеж
}
```

---

## 📝 Дүгнэлт

- Засаагүй алдаа программыг **зогсооно** — backend-д ноцтой.
- **`try/catch`** — эрсдэлтэй кодыг барьж, программыг үргэлжлүүлнэ.
- **`finally`** — үргэлж ажиллана (цэвэрлэгээ).
- **`throw new Error("...")`** — санаатай алдаа үүсгэх (validation).
- **Custom error** класс (`extends Error`) — алдааны төрөл ялгах.
- Async дахь алдааг ч `try/catch`-аар барина.
- Алдааг бүү залги, тодорхой мессеж бич.

---

## ✅ Дасгал

1. `try/catch` ашиглан `JSON.parse("буруу json")`-ийн алдааг бари, мессежийг хэвлэ.
2. `safeDivide(a, b)` функц бич — `b === 0` бол `throw`, эс бөгөөс хуваана. `try/catch`-аар турш.
3. `getAge(birthYear)` функц бич — ирээдүйн он (одоогоос их) орвол `throw new Error`. Зөв/буруу оролтоор турш.
4. `finally` ашиглан алдаа гарсан ч "Цэвэрлэгээ дууслаа" гэж үргэлж хэвлэдэг код бич.
5. `NotFoundError` custom класс үүсгэж, `findUser(id)` функцэд хэрэглэ (id олдохгүй бол шид). `instanceof`-оор бари.

---

## Дараагийн практик

Чи одоо JavaScript-ийн бат суурьтай боллоо:
- ✅ Хувьсагч, төрөл, операторууд
- ✅ Нөхцөл, давталт
- ✅ Функц, scope, closure
- ✅ Массив, объект, reference vs value
- ✅ map/filter/reduce методууд
- ✅ Орчин үеийн ES6+ синтакс
- ✅ this, prototype, class
- ✅ Modules (import/export)
- ✅ Алдаа боловсруулах

Одоо энэ JavaScript мэдлэгээ browser-ийн DOM, event, form дээр хэрэглэж бататгана.

---

➡️ Дараагийн хичээл: [`10-dom-events-browser.md`](./10-dom-events-browser.md)
