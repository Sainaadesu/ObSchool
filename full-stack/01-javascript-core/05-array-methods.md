# 05 — Массивын чухал методууд (map, filter, reduce ...)

> Эдгээр методууд бол орчин үеийн JavaScript-ийн зүрх. React-д жагсаалт харуулах, backend-д өгөгдөл боловсруулахад **байнга** хэрэглэгдэнэ. Сайн эзэмших ёстой.

## 🎯 Зорилго

- `forEach`, `map`, `filter`, `find`, `reduce`-ийг гүн ойлгох
- Эдгээрийг хэзээ алийг ашиглахаа мэдэх
- Method chaining (методуудыг холбох)

---

## 1. Эдгээр методууд яагаад чухал вэ?

Хуучин арга — `for` давталтаар массив боловсруулах:

```javascript
const numbers = [1, 2, 3, 4, 5];
const doubled = [];
for (let i = 0; i < numbers.length; i++) {
  doubled.push(numbers[i] * 2);
}
// [2, 4, 6, 8, 10]
```

Орчин үеийн арга — `map`:

```javascript
const numbers = [1, 2, 3, 4, 5];
const doubled = numbers.map(n => n * 2);
// [2, 4, 6, 8, 10]
```

Хоёрдахь нь **богино, ойлгомжтой, алдаа гаргахад хэцүү**. Эдгээр методууд нь **callback функц** (хичээл 03) авдаг — массивын элемент бүрд тэр функцийг ажиллуулна.

---

## 2. `forEach` — элемент бүрээр гүйх

Элемент бүрд үйлдэл хийнэ, гэхдээ **юу ч буцаахгүй**:

```javascript
const fruits = ["алим", "банана", "жүрж"];

fruits.forEach((fruit, index) => {
  console.log(`${index}: ${fruit}`);
});
// 0: алим
// 1: банана
// 2: жүрж
```

Callback нь 2 аргумент авч болно: **элемент** ба **индекс**.

> `forEach` нь шинэ массив үүсгэхгүй — зүгээр л давтахад зориулагдсан. Шинэ массив хэрэгтэй бол `map` ашигла.

---

## 3. `map` — хувиргаж шинэ массив үүсгэх

Элемент бүрийг **хувиргаж**, **шинэ массив** буцаана. Анхны массив өөрчлөгдөхгүй:

```javascript
const numbers = [1, 2, 3];
const squared = numbers.map(n => n * n);
console.log(squared);   // [1, 4, 9]
console.log(numbers);   // [1, 2, 3] ← хэвээр

// Объектын массивыг хувиргах:
const users = [
  { name: "Bat", age: 25 },
  { name: "Saraa", age: 24 },
];
const names = users.map(user => user.name);
console.log(names);  // ["Bat", "Saraa"]
```

> 📌 `map` нь **React-д хамгийн их хэрэглэгддэг** метод. Жагсаалт өгөгдлийг JSX элемент болгон хувиргахад ашиглана.

---

## 4. `filter` — нөхцөлд тохирохыг шүүх

Нөхцөл (`true` буцаах) хангасан элементүүдээр **шинэ массив** үүсгэнэ:

```javascript
const numbers = [1, 2, 3, 4, 5, 6];
const evens = numbers.filter(n => n % 2 === 0);
console.log(evens);  // [2, 4, 6]

// Объектын массив шүүх:
const users = [
  { name: "Bat", age: 25 },
  { name: "Saraa", age: 17 },
  { name: "Dorj", age: 30 },
];
const adults = users.filter(user => user.age >= 18);
console.log(adults);  // Bat ба Dorj
```

Callback `true` буцаавал элемент үлдэнэ, `false` бол хасагдана.

---

## 5. `find` — эхний тохирохыг олох

`filter` бүх тохирохыг (массив) буцаадаг бол `find` нь **эхний нэг** тохирохыг (ганц элемент) буцаана:

```javascript
const users = [
  { id: 1, name: "Bat" },
  { id: 2, name: "Saraa" },
  { id: 3, name: "Dorj" },
];

const user = users.find(u => u.id === 2);
console.log(user);  // { id: 2, name: "Saraa" }

const missing = users.find(u => u.id === 99);
console.log(missing);  // undefined — олдоогүй бол
```

> ID-аар нэг бичлэг хайхад (API, DB-д байнга гардаг) `find` тохиромжтой.

---

## 6. `reduce` — нэг утга руу "хураах"

Хамгийн хүчтэй, гэхдээ хамгийн төвөгтэй метод. Массивыг **нэг утга** болгон хураана (нийлбэр, дундаж, объект г.м):

```javascript
const numbers = [1, 2, 3, 4, 5];

const sum = numbers.reduce((accumulator, current) => {
  return accumulator + current;
}, 0);  // 0 бол эхлэл утга

console.log(sum);  // 15
```

Хэрхэн ажилладаг вэ? `accumulator` (хураагч) нь алхам бүрт хадгалагдана:

| Алхам | accumulator | current | шинэ accumulator |
|-------|-------------|---------|------------------|
| эхлэл | 0 | — | 0 |
| 1 | 0 | 1 | 1 |
| 2 | 1 | 2 | 3 |
| 3 | 3 | 3 | 6 |
| 4 | 6 | 4 | 10 |
| 5 | 10 | 5 | 15 |

Бодит жишээ — захиалгын нийт үнэ:

```javascript
const cart = [
  { item: "ном", price: 15000 },
  { item: "үзэг", price: 2000 },
  { item: "дэвтэр", price: 5000 },
];

const total = cart.reduce((sum, product) => sum + product.price, 0);
console.log(total);  // 22000
```

> `reduce` эхэндээ хэцүү. Дээрх хүснэгтийг сайн ойлгож, нийлбэр олох жишээг өөрөө бичиж үз.

---

## 7. Бусад хэрэгтэй методууд

```javascript
const nums = [1, 2, 3, 4, 5];

// some — аль нэг нь нөхцөл хангах уу? (boolean)
console.log(nums.some(n => n > 4));    // true

// every — бүгд нөхцөл хангах уу? (boolean)
console.log(nums.every(n => n > 0));   // true

// includes — утга байгаа эсэх (boolean)
console.log(nums.includes(3));         // true

// indexOf — утгын индекс
console.log(nums.indexOf(3));          // 2

// sort — эрэмбэлэх (АНХААР: анхны массивыг өөрчилнө!)
const sorted = [...nums].sort((a, b) => b - a);  // буурахаар
console.log(sorted);  // [5, 4, 3, 2, 1]

// join — string болгох
console.log(["a", "b", "c"].join("-"));  // "a-b-c"

// slice — хэсэг авах (анхныг өөрчлөхгүй)
console.log(nums.slice(1, 3));  // [2, 3]
```

> ⚠️ `sort` ба `reverse` нь анхны массивыг **өөрчилдөг** (mutate). Хамгаалахын тулд эхлээд `[...arr]`-ээр хуулбарлаж эрэмбэл.

---

## 8. Method chaining — методуудыг холбох

`map`, `filter` зэрэг нь массив буцаадаг тул хооронд нь холбож болно:

```javascript
const users = [
  { name: "Bat", age: 25, active: true },
  { name: "Saraa", age: 17, active: true },
  { name: "Dorj", age: 30, active: false },
];

const result = users
  .filter(u => u.active)        // зөвхөн идэвхтэй
  .filter(u => u.age >= 18)     // зөвхөн насанд хүрсэн
  .map(u => u.name);            // зөвхөн нэр

console.log(result);  // ["Bat"]
```

Энэ нь маш хүчтэй, уншихад ойлгомжтой загвар. Backend, frontend хоёуланд байнга хэрэглэгдэнэ.

---

## 📝 Дүгнэлт — хэзээ алийг ашиглах вэ?

| Метод | Юу хийдэг | Юу буцаадаг |
|-------|-----------|-------------|
| `forEach` | Элемент бүрээр гүйх | юу ч биш |
| `map` | Элемент бүрийг хувиргах | шинэ массив |
| `filter` | Нөхцлөөр шүүх | шинэ массив |
| `find` | Эхний тохирохыг олох | нэг элемент (эсвэл undefined) |
| `reduce` | Нэг утга руу хураах | нэг утга |
| `some` / `every` | Нөхцөл шалгах | boolean |
| `includes` | Утга байгаа эсэх | boolean |

> Эдгээрийг цээжээр мэддэг болох хүртэл дасгал хий. Эдгээр бол өдөр тутмын зэвсэг.

---

## ✅ Дасгал

Өгөгдсөн өгөгдөл:
```javascript
const products = [
  { name: "Лаптоп", price: 1500000, inStock: true },
  { name: "Хулгана", price: 25000, inStock: true },
  { name: "Гар", price: 80000, inStock: false },
  { name: "Дэлгэц", price: 600000, inStock: true },
];
```

1. `map`-аар зөвхөн бүтээгдэхүүний нэрсийн массив гарга.
2. `filter`-ээр зөвхөн нөөцтэй (`inStock: true`) бүтээгдэхүүнийг гарга.
3. `find`-аар "Гар" нэртэй бүтээгдэхүүнийг ол.
4. `reduce`-ээр **бүх** бүтээгдэхүүний нийт үнийг тооцоол.
5. **Chaining:** нөөцтэй бүтээгдэхүүнүүдийн нийт үнийг олно (`filter` дараа нь `reduce`).
6. `some`-оор "500000-аас үнэтэй бүтээгдэхүүн байна уу?" гэдгийг шалга.

---

➡️ Дараагийн хичээл: [`06-es6-modern.md`](./06-es6-modern.md)
