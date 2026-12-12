# 02 — Модулийн систем (CommonJS vs ES Modules)

> Node-д кодоо олон файлд хувааж, хооронд нь хуваалцах хоёр арга бий. Хоёуланг ойлгох нь чухал — учир нь хуучин болон шинэ кодод хоёулаа тааралдана.

## 🎯 Зорилго

- CommonJS (`require`/`module.exports`)-ийг ойлгох
- Node-д ES Modules (`import`/`export`) ашиглах
- Хоёрын ялгаа, хэзээ алийг ашиглах

---

## 1. Сэргээлт — Module 01-08

Module 01-д ES Modules-ийг үзсэн (`import`/`export`). Энэ нь frontend-ийн стандарт. Гэхдээ **Node.js уламжлалаараа CommonJS** ашигладаг байсан. Хоёуланг харьцуулъя.

---

## 2. CommonJS — Node-ийн уламжлалт арга

Node гарснаас хойш олон жил CommonJS л байсан. Олон сан, хуучин код одоо ч үүгээр ажилладаг.

### Экспорт хийх — `module.exports`

`math.js`:

```javascript
function add(a, b) {
  return a + b;
}

function subtract(a, b) {
  return a - b;
}

// Гаргах:
module.exports = { add, subtract };
```

### Импорт хийх — `require`

`app.js`:

```javascript
const { add, subtract } = require("./math");

console.log(add(2, 3));       // 5
console.log(subtract(5, 2));  // 3
```

> `require("./math")` — `.js` өргөтгөлийг орхиж болно. `./` нь "одоогийн хавтсаас" гэсэн утга.

### Нэг зүйл экспортлох

```javascript
// logger.js
module.exports = function (msg) {
  console.log(`[LOG] ${msg}`);
};

// app.js
const log = require("./logger");
log("Сайн уу");  // [LOG] Сайн уу
```

---

## 3. ES Modules — орчин үеийн арга Node-д

Node одоо ES Modules-ийг ч дэмждэг. Үүнийг идэвхжүүлэхийн тулд хоёр арга:

**Арга A — `package.json`-д `"type": "module"` нэмэх (зөвлөмж):**

```bash
npm init -y
npm pkg set type=module
```

Үүний дараа `package.json`-д:

```json
{
  "type": "module"
}
```

Дараа нь ердийн `import`/`export` ажиллана:

```javascript
// math.js
export function add(a, b) {
  return a + b;
}

// app.js
import { add } from "./math.js";  // ⚠️ .js өргөтгөл ЗААВАЛ хэрэгтэй
console.log(add(2, 3));
```

**Арга B — файлын өргөтгөлийг `.mjs` болгох.** Энэ үед `package.json`-ийн `type`-оос үл хамааран ESM байна. CommonJS-ийг тодорхой болгох шаардлагатай бол `.cjs` хэрэглэнэ.

> ⚠️ **Анхаар:** ESM-д import хийхэд `.js` өргөтгөлийг **заавал** бичнэ (`"./math.js"`). CommonJS-д орхиж болдог (`"./math"`). Энэ ялгаа эхлэгчдийг төөрөгдүүлдэг.

---

## 4. CommonJS vs ESM — харьцуулалт

| | CommonJS | ES Modules |
|--|----------|------------|
| Экспорт | `module.exports = {}` | `export` |
| Импорт | `require()` | `import` |
| Өргөтгөл | орхиж болно (`./math`) | заавал (`./math.js`) |
| Тохиргоо | анхдагч | `"type": "module"` |
| Гол API | `require()` | статик `import` болон динамик `import()` |
| Орчин | Одоо ч дэмжигддэг Node төслүүд | Browser/tooling, шинэ Node төслүүд |

---

## 5. Хэзээ алийг ашиглах вэ?

- **Шинэ төсөлд** → ES Modules (`import`/`export`) сонго. Frontend-тэй нэгдмэл, ирээдүйн стандарт.
- **Хуучин код, заавар** дээр `require` тааралдвал санаа зовох хэрэггүй — ижил санаа.
- **Энэ курст:** бид аль болох ES Modules ашиглана. Гэхдээ зарим хуучин заавар, санд `require` гарвал таних хэрэгтэй.

> 💡 Зарим сан/орчин (хуучин) CommonJS л дэмждэг. Хольж хэрэглэхэд асуудал гарч болзошгүй тул нэг төсөлд **нэг загвар** баримтлахыг хичээ.

---

## 6. Практик жишээ — ES Modules төсөл

```
my-app/
├── package.json        ← "type": "module"
├── utils/
│   └── format.js
└── app.js
```

`package.json`:
```json
{
  "name": "my-app",
  "type": "module"
}
```

`utils/format.js`:
```javascript
export function formatPrice(num) {
  return `${num.toLocaleString()}₮`;
}

export function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
```

`app.js`:
```javascript
import { formatPrice, capitalize } from "./utils/format.js";

console.log(formatPrice(1500000));  // "1,500,000₮"
console.log(capitalize("bat"));     // "Bat"
```

Ажиллуулах:
```bash
node app.js
```

---

## 📝 Дүгнэлт

- Node-д кодоо хуваах **хоёр** модулийн систем: CommonJS ба ES Modules.
- **CommonJS:** `module.exports` / `require()`. Уламжлалт, өргөтгөл орхиж болно.
- **ES Modules:** `export` / `import`. `package.json`-д `"type": "module"`, өргөтгөл заавал.
- Шинэ төсөлд **ES Modules** зөвлөнө (frontend-тэй нэгдмэл).
- Хуучин кодод `require` тааралдвал ижил санаа гэж бод.

---

## ✅ Дасгал

1. `npm init -y`, дараа нь `npm pkg set type=module` ажиллуулж ESM төслөө бэлд.
2. `calculator.js` файлд `add`, `subtract`, `multiply`, `divide` функцуудыг **export** хий.
3. `app.js`-д тэдгээрийг import хийж туршиж үз.
4. Нэг функцийг **default export** хийж, нөгөө файлд import хийж үз.
5. Туршилт: ESM төсөлд import хийхэд `.js` өргөтгөлийг орхивол ямар алдаа гарахыг хараарай.

---

➡️ Дараагийн хичээл: [`03-npm-packages.md`](./03-npm-packages.md)
