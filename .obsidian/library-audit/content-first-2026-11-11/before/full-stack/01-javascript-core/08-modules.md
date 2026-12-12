# 08 — Modules (import / export)

> Бодит төсөл олон файлаас бүрддэг. Кодоо файл болгон хувааж, хооронд нь хуваалцах механизм бол **module** систем. Backend, frontend хоёулаа үүн дээр тогтоно.

## 🎯 Зорилго

- Яагаад кодоо модульд хуваах ёстойг ойлгох
- `export` / `import` ашиглах (ES Modules)
- Named vs default export-ийн ялгаа
- CommonJS (`require`) товч танилцуулга

---

## 1. Яагаад module хэрэгтэй вэ?

Бүх кодоо нэг файлд бичвэл:
- Уншихад хэцүү, удирдахад бэрх.
- Дахин ашиглах боломжгүй.
- Нэр давхцах эрсдэлтэй.

**Module** нь кодыг логик хэсгүүдэд хувааж, нэг файлаас нөгөөд хэрэгтэй хэсгийг **export** (гаргах), **import** (оруулах) боломж олгоно.

> Жишээ: математикийн функцуудаа `math.js`-д, хэрэглэгчийн логикоо `user.js`-д тус тусад нь хадгалж, хэрэгтэй газраа дуудна.

---

## 2. ES Modules — орчин үеийн стандарт

Орчин үеийн JavaScript (frontend, шинэ Node) **ES Modules** (ESM) ашигладаг: `export` ба `import`.

Жишээнүүдийг Node-оор ажиллуулахын **өмнө** шинэ хавтас дотроо дараахын аль нэгийг хий:

```bash
# Арга A — бүх .js файлыг ESM болгох
npm init -y
npm pkg set type=module
```

Эсвэл `math.mjs`, `app.mjs` өргөтгөл хэрэглээд `node app.mjs` ажиллуул. Доорх жишээнүүд `.js` ашиглаж байгаа тул Арга A-г сонгосон гэж үзнэ.

### Named export — нэртэйгээр гаргах

`math.js` файл:

```javascript
// олон зүйл гаргаж болно
export const PI = 3.14159;

export function add(a, b) {
  return a + b;
}

export function subtract(a, b) {
  return a - b;
}
```

`app.js` файл — нэрээр нь оруулна (нэр **яг таарах** ёстой, `{ }` дотор):

```javascript
import { add, subtract, PI } from "./math.js";

console.log(add(2, 3));    // 5
console.log(PI);           // 3.14159
```

Зөвхөн хэрэгтэйг нь сонгож авч болно:

```javascript
import { add } from "./math.js";  // зөвхөн add
```

Нэр өөрчлөх (`as`):

```javascript
import { add as нэмэх } from "./math.js";
```

### Default export — нэг гол зүйл гаргах

Файл бүр **нэг** default export-той байж болно (гол экспорт):

`User.js`:

```javascript
export default class User {
  constructor(name) {
    this.name = name;
  }
}
```

`app.js` — `{ }`-гүйгээр, дурын нэр өгч оруулна:

```javascript
import User from "./User.js";  // нэрийг өөрөө сонгоно
const u = new User("Bat");
```

### Хоёуланг хослуулах

```javascript
// файлд:
export default function main() { }
export const helper = () => {};

// оруулахдаа:
import main, { helper } from "./file.js";
```

---

## 3. Named vs Default — хэзээ алийг?

| | Named export | Default export |
|--|-------------|----------------|
| Тоо | Олон байж болно | Нэг л байна |
| Import синтакс | `{ name }` | `name` (хаалтгүй) |
| Нэр | Яг таарах ёстой | Дурын нэр |
| Хэзээ | Олон функц/тогтмол гаргахад | Файлын гол нэг зүйлд |

> 💡 **Практик зөвлөмж:** Аль алийг нь хэрэглэдэг. React компонентыг ихэвчлэн `default`-аар, туслах функцуудыг `named`-ээр гаргадаг. Багийн заншлыг дага.

---

## 4. CommonJS — Node-ийн хуучин/уламжлалт арга

Node.js уламжлалаараа **CommonJS** (`require`/`module.exports`) ашигладаг байсан. Хуучин код, олон сан одоо ч үүгээр ажилладаг тул ойлгох хэрэгтэй:

```javascript
// math.js (CommonJS)
function add(a, b) {
  return a + b;
}
module.exports = { add };

// app.js
const { add } = require("./math");
console.log(add(2, 3));  // 5
```

**ESM vs CommonJS:**

| | ES Modules | CommonJS |
|--|-----------|----------|
| Гаргах | `export` | `module.exports` |
| Оруулах | `import` | `require()` |
| Хаана | Browser tooling, шинэ Node төслүүд | Олон одоо ажиллаж буй Node төсөл, зарим сан |

> 📌 Энэ курст **ES Modules**-ийг хэрэглэнэ. CommonJS нь “ажиллахаа больсон” биш; `.cjs` файл эсвэл `"type": "commonjs"` төсөлд хэрэглэгдсээр байна. Нэг төслийн module төрлийг тодорхой байлга.

---

## 5. Практик жишээ — жижиг төсөл

```
my-app/
├── utils/
│   └── math.js
├── models/
│   └── User.js
└── app.js
```

`utils/math.js`:
```javascript
export const add = (a, b) => a + b;
export const multiply = (a, b) => a * b;
```

`models/User.js`:
```javascript
export default class User {
  constructor(name) {
    this.name = name;
  }
}
```

`app.js`:
```javascript
import { add, multiply } from "./utils/math.js";
import User from "./models/User.js";

console.log(add(2, 3));        // 5
const user = new User("Bat");
console.log(user.name);        // "Bat"
```

> Энэ бол бодит төслийн бүтэц. Цаашид backend, frontend ингэж олон файлд хуваагдана.

---

## 📝 Дүгнэлт

- **Module** = кодыг файл болгон хувааж, `export`/`import`-оор хуваалцах.
- **Named export:** `export const x`; оруулах `import { x }` (нэр таарах).
- **Default export:** `export default`; оруулах `import x` (дурын нэр, нэг л).
- **CommonJS** (хуучин Node): `module.exports` / `require`.
- Энэ курст **ES Modules** голчилно.

---

## ✅ Дасгал

1. Шинэ хавтас үүсгээд `npm init -y`, `npm pkg set type=module` ажиллуул. Дараа нь `utils.js` файл үүсгэж, `capitalize(str)` функцийг **named export** хий.
2. `app.js`-д түүнийг import хийж, "bat" → "Bat" болгож хэвлэ.
3. `Product.js` файлд `Product` класс үүсгэж **default export** хий (`name`, `price` талбартай).
4. `app.js`-д `Product`-ийг import хийж, нэг бүтээгдэхүүн үүсгэ.
5. Нэг файлд хоёр функц (`formatPrice`, `formatDate`) named export хийж, нөгөө файлд хоёуланг нь import хий.

---

➡️ Дараагийн хичээл: [`09-error-handling.md`](./09-error-handling.md)
