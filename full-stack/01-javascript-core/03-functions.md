# 03 — Функц, scope, hoisting, closure

> Функц бол программчлалын зүрх. Кодыг дахин ашиглах, цэгцлэх, нэр өгөх боломж. Энэ хичээлд функцийн гүн ойлголтыг суулгана — closure хүртэл.

## 🎯 Зорилго

- Функц зарлах янз бүрийн арга
- Parameter, argument, return-ийг ойлгох
- Scope (хувьсагчийн хүрэх хүрээ)
- Hoisting ба closure (дунд түвшний чухал ойлголт)

---

## 1. Функц гэж юу вэ?

**Функц** бол нэг ажил гүйцэтгэдэг, дахин ашиглаж болох кодын блок. Нэг удаа бичээд олон удаа дуудна.

```javascript
function greet() {
  console.log("Сайн уу!");
}

greet();  // "Сайн уу!" — функцийг дуудах (call)
greet();  // дахин дуудаж болно
```

---

## 2. Parameter ба Argument

Функц **оролт** авч болно:

```javascript
function greet(name) {     // name бол parameter
  console.log("Сайн уу, " + name);
}

greet("Bat");   // "Bat" бол argument → "Сайн уу, Bat"
greet("Saraa"); // "Сайн уу, Saraa"
```

- **Parameter** — функц зарлахад бичсэн "хувьсагч" (`name`).
- **Argument** — дуудахад дамжуулсан бодит утга (`"Bat"`).

Олон parameter:

```javascript
function add(a, b) {
  return a + b;
}
const sum = add(3, 5);  // 8
```

---

## 3. `return` — утга буцаах

`return` нь функцийн **үр дүнг буцаана**. Буцаасан утгыг хувьсагчид хадгалж болно:

```javascript
function multiply(a, b) {
  return a * b;
}

const result = multiply(4, 5);  // 20
console.log(result);
```

**Чухал зүйлс:**
- `return` ажилламагц функц **тэр даруй зогсоно** — доорх код ажиллахгүй:
  ```javascript
  function test() {
    return 1;
    console.log("Энэ хэзээ ч хэвлэгдэхгүй");  // хүрэхгүй
  }
  ```
- `return` байхгүй функц `undefined` буцаана:
  ```javascript
  function noReturn() {
    console.log("hello");
  }
  const x = noReturn();  // x = undefined
  ```

---

## 4. Функц зарлах янз бүрийн арга

### A. Function Declaration (мэдэгдэл)

```javascript
function add(a, b) {
  return a + b;
}
```

### B. Function Expression (илэрхийлэл)

Функцийг хувьсагчид оноох:

```javascript
const add = function (a, b) {
  return a + b;
};
```

### C. Arrow Function (сум функц) — орчин үеийн, түгээмэл

```javascript
const add = (a, b) => {
  return a + b;
};

// Нэг мөр бол {} ба return-г орхиж болно:
const add2 = (a, b) => a + b;

// Нэг parameter бол хаалт ч орхиж болно:
const square = x => x * x;

// Parameter байхгүй бол хоосон хаалт:
const sayHi = () => console.log("Hi");
```

> Arrow function нь React, орчин үеийн JS-д хаа сайгүй хэрэглэгддэг. Сайн дасаарай. (`this`-ийн талаар Module 01-07-д нэмж үзнэ — arrow function `this`-ийг өөрөөр зохицуулдаг.)

### Default parameter — анхдагч утга

```javascript
function greet(name = "найз") {
  console.log("Сайн уу, " + name);
}
greet();        // "Сайн уу, найз" — argument өгөөгүй тул default
greet("Bat");   // "Сайн уу, Bat"
```

---

## 5. Scope — хувьсагчийн хүрэх хүрээ

**Scope** гэдэг нь хувьсагчийг **хаанаас хүрч (ашиглаж) болохыг** заадаг.

### Global scope (глобал)

Функцээс гадуур зарласан хувьсагч хаанаас ч хүрнэ:

```javascript
const globalVar = "Би хаанаас ч хүрнэ";

function test() {
  console.log(globalVar);  // ✅ хүрнэ
}
```

### Local / Function scope (дотоод)

Функц дотор зарласан хувьсагч зөвхөн тэр функц дотор амьдарна:

```javascript
function test() {
  const localVar = "Би зөвхөн энд амьдарна";
  console.log(localVar);  // ✅
}
test();
console.log(localVar);  // ❌ АЛДАА — гаднаас хүрэхгүй
```

### Block scope (блок)

`let` ба `const` нь `{}` блок дотор хязгаарлагдана:

```javascript
if (true) {
  let blockVar = "блок дотор";
  console.log(blockVar);  // ✅
}
console.log(blockVar);  // ❌ АЛДАА
```

> ⚠️ `var` нь block scope-ийг **үл тоомсорлодог** (зөвхөн function scope). Энэ нь `var`-ийг бүү ашигла гэх нэг шалтгаан.

### Scope chain — гүйцэтгэлийн дараалал

Дотоод функц гадаад scope-ийн хувьсагчид хүрч чадна (эсрэгээр биш):

```javascript
const outer = "гадаад";

function parent() {
  const inner = "дотоод";
  function child() {
    console.log(outer);  // ✅ хүрнэ
    console.log(inner);  // ✅ хүрнэ
  }
  child();
}
```

---

## 6. Hoisting — "дээш өргөгдөх"

JavaScript нь зарлалтуудыг кодын **дээд хэсэгт зөөж тооцдог**. Энэ нь зарим гэнэтийн зүйл үүсгэдэг.

**Function declaration бол бүрэн hoist хийгддэг** — зарлахаас өмнө дуудаж болно:

```javascript
greet();  // ✅ ажиллана! ("hoist" хийгдсэн)
function greet() {
  console.log("Сайн уу");
}
```

**`let`/`const` бол hoist хийгддэг ч ашиглаж болохгүй** ("temporal dead zone"):

```javascript
console.log(x);  // ❌ АЛДАА
let x = 5;
```

> 📌 **Practical зөвлөмж:** Хоистинг-д найдалгүй, хувьсагч/функцээ **ашиглахаасаа өмнө зарла**. Кодыг ойлгомжтой болгоно.

---

## 7. Closure — хамгийн чухал ойлголтуудын нэг

**Closure** бол функц өөрийн зарлагдсан scope-ийн хувьсагчдыг **"санаж" үлддэг** чадвар. Гадаад функц дуусаж "үхсэн" ч дотоод функц нь хувьсагчдыг нь хадгалсаар байна.

```javascript
function makeCounter() {
  let count = 0;  // энэ хувьсагч "хаагдаж" хадгалагдана

  return function () {
    count++;
    return count;
  };
}

const counter = makeCounter();
console.log(counter());  // 1
console.log(counter());  // 2
console.log(counter());  // 3
```

Юу болоод байна вэ?
- `makeCounter()` дуудагдаад дотоод функцийг буцаасан.
- Гадаад функц дуусч "үхсэн" ч, `count` хувьсагч устаагүй — буцаасан функц түүнийг **санаж байна** (closure).
- `counter()` дуудах болгонд яг тэр `count` нэмэгдсээр байна.

**Яагаад чухал вэ?**
- Хувийн (private) утга үүсгэх боломж олгодог.
- React hooks (`useState` гэх мэт) дотроо closure ашигладаг.
- JavaScript-ийн олон загвар үүн дээр тогтдог.

> Closure эхэндээ хийсвэр санагдаж болно. Дээрх counter жишээг өөрөө бичиж, өөрчилж тоглож үз — ингэснээр ойлгомжтой болно.

---

## 📝 Дүгнэлт

- Функц = дахин ашиглах кодын блок. **Parameter** (зарлах) vs **argument** (дуудах).
- `return` утга буцаана, функцийг зогсооно. Байхгүй бол `undefined`.
- Зарлах 3 арга: declaration, expression, **arrow** (`=>`, орчин үеийн).
- **Default parameter:** `function f(x = 5)`.
- **Scope:** global / function / block. `let`/`const` нь block scope.
- **Hoisting:** declaration дээш өргөгдөнө; найдахгүй, эхэнд зарла.
- **Closure:** функц зарлагдсан scope-ийн хувьсагчдыг санаж үлддэг. МАШ чухал.

---

## ✅ Дасгал

1. `isEven(num)` функц бич — тоог аваад тэгш бол `true`, сондгой бол `false` буцаа. Arrow function-аар бич.
2. `greet(name, greeting = "Сайн уу")` функц бич — default parameter ашигла. `greet("Bat")` ба `greet("Bat", "Өглөөний мэнд")` гэж туршиж үз.
3. **Scope тест:** Доорх код яагаад алдаа өгөхийг тайлбарла:
   ```javascript
   function test() {
     let secret = 42;
   }
   console.log(secret);
   ```
4. **Closure дасгал:** `makeMultiplier(x)` функц бич. Энэ нь функц буцаах ба буцаасан функц нь өөрт ирсэн тоог `x`-ээр үржинэ:
   ```javascript
   const double = makeMultiplier(2);
   console.log(double(5));  // 10 байх ёстой
   const triple = makeMultiplier(3);
   console.log(triple(5));  // 15
   ```

> Дасгал 4-ийг хийж чадвал closure-ийг ойлгосон гэсэн үг!

---

➡️ Дараагийн хичээл: [`04-arrays-objects.md`](./04-arrays-objects.md)
