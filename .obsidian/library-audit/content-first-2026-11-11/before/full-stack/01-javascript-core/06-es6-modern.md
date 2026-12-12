# 06 — Орчин үеийн JavaScript (ES6+)

> 2015 онд гарсан ES6 (ES2015) болон түүнээс хойших шинэчлэлүүд JavaScript-ийг эрс өөрчилсөн. Энэ синтаксийг ойлгохгүйгээр орчин үеийн код (React, Node) уншиж чадахгүй.

## 🎯 Зорилго

- Template literals, destructuring, spread/rest эзэмших
- Optional chaining, nullish coalescing
- Short-hand техникүүд

> **ES6 гэж юу вэ?** "ECMAScript 6" — JavaScript-ийн стандартын 6 дахь хувилбар. Хүмүүс "ES6", "ES2015", "modern JS" гэж янз бүрээр нэрлэдэг.

---

## 1. Template Literals — string холбох шинэ арга

`+`-ээр string холбохын оронд backtick (`` ` ``) ба `${}` ашиглана:

```javascript
const name = "Bat";
const age = 25;

// Хуучин арга:
const old = "Сайн уу, " + name + ". Чи " + age + " настай.";

// Орчин үеийн арга:
const modern = `Сайн уу, ${name}. Чи ${age} настай.`;
```

Давуу талууд:
- Уншихад ойлгомжтой.
- `${}` дотор ямар ч илэрхийлэл бичиж болно: `` `Нийт: ${price * count}₮` ``.
- Олон мөрийг шууд бичиж болно:

```javascript
const html = `
  <div>
    <h1>${name}</h1>
    <p>Нас: ${age}</p>
  </div>
`;
```

---

## 2. Destructuring — задлах

Массив, объектоос утгуудыг **задлаж** хувьсагчид хурдан оноох.

### Объект задлах

```javascript
const person = { name: "Bat", age: 25, city: "Улаанбаатар" };

// Хуучин арга:
const name1 = person.name;
const age1 = person.age;

// Destructuring:
const { name, age, city } = person;
console.log(name);  // "Bat"
console.log(age);   // 25
```

Нэрийг өөрчлөх, default өгөх:

```javascript
const { name: userName, role = "хэрэглэгч" } = person;
console.log(userName);  // "Bat" (name-ийг userName болгосон)
console.log(role);      // "хэрэглэгч" (байхгүй тул default)
```

### Массив задлах

```javascript
const colors = ["улаан", "ногоон", "цэнхэр"];

const [first, second, third] = colors;
console.log(first);   // "улаан"
console.log(second);  // "ногоон"

// Алгасах:
const [, , last] = colors;
console.log(last);  // "цэнхэр"
```

### Функцийн параметр задлах (МАШ түгээмэл)

```javascript
function greet({ name, age }) {
  console.log(`${name}, ${age} настай`);
}

const user = { name: "Bat", age: 25 };
greet(user);  // "Bat, 25 настай"
```

> 📌 React-д props-ийг ингэж задалдаг. Backend-д request body-г задлахад ашиглана. Заавал сайн ойлгох.

---

## 3. Spread оператор (`...`) — дэлгэх

Массив/объектын элементүүдийг "дэлгэнэ".

### Массив хослуулах / хуулах

```javascript
const arr1 = [1, 2, 3];
const arr2 = [4, 5, 6];

const combined = [...arr1, ...arr2];  // [1, 2, 3, 4, 5, 6]
const copy = [...arr1];               // [1, 2, 3] (шинэ хуулбар)
const withExtra = [0, ...arr1, 4];    // [0, 1, 2, 3, 4]
```

### Объект хослуулах / хуулах

```javascript
const base = { name: "Bat", age: 25 };

const updated = { ...base, age: 26 };  // { name: "Bat", age: 26 }
// age давхцсан тул сүүлийнх (26) ялна

const extended = { ...base, city: "УБ" };  // шинэ талбар нэмэх
```

> 📌 Өмнөх хичээлээс сана: `{ ...obj }` нь **аюулгүй хуулбар** үүсгэдэг (reference асуудлаас сэргийлнэ). React-д state шинэчлэхэд гол арга.

---

## 4. Rest параметр (`...`) — цуглуулах

Spread нь **дэлгэдэг** бол rest нь **цуглуулдаг** (эсрэг). Ижил `...` тэмдэг ч өөр контекст.

### Функцийн дурын тооны аргумент

```javascript
function sum(...numbers) {     // бүх аргументыг массив болгож цуглуулна
  return numbers.reduce((acc, n) => acc + n, 0);
}

console.log(sum(1, 2));        // 3
console.log(sum(1, 2, 3, 4));  // 10
```

### Destructuring дотор үлдсэнийг цуглуулах

```javascript
const [first, ...rest] = [1, 2, 3, 4, 5];
console.log(first);  // 1
console.log(rest);   // [2, 3, 4, 5]

const { name, ...others } = { name: "Bat", age: 25, city: "УБ" };
console.log(name);    // "Bat"
console.log(others);  // { age: 25, city: "УБ" }
```

---

## 5. Optional Chaining (`?.`) — аюулгүй хүрэх

Үүрлэсэн объектын байхгүй талбарт хүрэхэд алдаа гардаг. `?.` үүнээс сэргийлнэ:

```javascript
const user = { name: "Bat" };

// Хуучин арга — алдаа гарна:
console.log(user.address.city);  // ❌ TypeError (address байхгүй)

// Optional chaining:
console.log(user.address?.city);  // undefined (алдаагүй)
console.log(user.address?.city ?? "Хаяг байхгүй");  // "Хаяг байхгүй"
```

`?.` нь "хэрэв энэ байгаа бол үргэлжлүүл, эс бөгөөс `undefined` буцаа" гэсэн утга. API-аас ирэх найдваргүй өгөгдөлтэй ажиллахад маш ашигтай.

---

## 6. Nullish Coalescing (`??`) — анхдагч утга

"Хэрэв зүүн тал `null` эсвэл `undefined` бол баруун талыг ашигла":

```javascript
const name = null;
console.log(name ?? "Зочин");  // "Зочин"

const count = 0;
console.log(count ?? 10);  // 0 — учир нь 0 нь null/undefined биш
```

### `??` vs `||` — ялгаа

```javascript
const count = 0;
console.log(count || 10);  // 10 ← 0 нь falsy тул орлуулсан (заримдаа алдаа!)
console.log(count ?? 10);  // 0  ← 0 нь хүчинтэй утга, хадгалсан (зөв)
```

> 📌 `||` нь бүх falsy утгыг (`0`, `""`, `false`) орлуулдаг. `??` нь зөвхөн `null`/`undefined`-ийг орлуулна. Тоо/string-тэй ажиллахад `??` илүү аюулгүй.

---

## 7. Бусад ашигтай short-hand

### Object property shorthand

```javascript
const name = "Bat";
const age = 25;

// Хуучин:
const person = { name: name, age: age };

// Shorthand (нэр ижил бол):
const person2 = { name, age };  // { name: "Bat", age: 25 }
```

### Computed property names

```javascript
const key = "email";
const obj = { [key]: "bat@mail.com" };  // { email: "bat@mail.com" }
```

---

## 📝 Дүгнэлт

- **Template literals:** `` `Сайн уу, ${name}` `` — string холбох цэвэр арга.
- **Destructuring:** `const { name } = obj`, `const [a, b] = arr` — задлах.
- **Spread `...`:** дэлгэх (массив/объект хослуулах, хуулах).
- **Rest `...`:** цуглуулах (функцийн аргумент, үлдсэн утга).
- **Optional chaining `?.`:** аюулгүй гүн хүрэх.
- **Nullish `??`:** `null`/`undefined` үед default (`||`-ээс аюулгүй).
- **Shorthand:** `{ name, age }`, computed keys `{ [key]: val }`.

---

## ✅ Дасгал

1. `name`, `age` хувьсагч ашиглан template literal-аар "Намайг ... гэдэг, би ... настай" гэсэн мессеж үүсгэ.
2. Дараах объектыг destructuring-аар задал, `title` ба `author`-ийг хувьсагчид оноо:
   ```javascript
   const book = { title: "1984", author: "Orwell", year: 1949 };
   ```
3. Хоёр массив `[1, 2]` ба `[3, 4]`-ийг spread-ээр нэгтгэ.
4. Объект `{ name: "Bat", age: 25 }`-ийн хуулбар үүсгээд `age`-ийг 26 болго (анхныг өөрчлөхгүй).
5. `function multiply(...nums)` бич — дурын тооны аргументыг хооронд нь үржинэ.
6. Доорх кодыг `?.` ба `??` ашиглан аюулгүй болго:
   ```javascript
   const data = { user: { name: "Bat" } };
   const city = data.user.address.city;  // алдаа гарна — зас
   ```

---

➡️ Дараагийн хичээл: [`07-this-prototypes.md`](./07-this-prototypes.md)
