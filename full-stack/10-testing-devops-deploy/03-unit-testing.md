# 03 — Unit тест (Vitest / Jest)

> Тестийг бодитоор бичье. Vitest (эсвэл Jest)-ээр функц, логикийг автоматаар шалгана.

## 🎯 Зорилго

- Vitest тохируулах
- Тест бичих, ажиллуулах
- Matchers, бүлэглэх
- Mocking танилцуулга

---

## 1. Vitest vs Jest

- **Jest** — хамгийн алдартай, удаан хугацааны стандарт тест framework.
- **Vitest** — орчин үеийн, хурдан, Vite-тэй гайхалтай зохицдог. Jest-тэй бараг ижил API.

> Энэ курст **Vitest** ашиглая (хурдан, орчин үеийн). API нь Jest-тэй бараг ижил тул мэдлэг хоёуланд шилжинэ.

```bash
npm install -D vitest
```

`package.json`:
```json
{
  "scripts": {
    "test": "vitest"
  }
}
```

---

## 2. Эхний тест

`math.js`:
```javascript
export function add(a, b) {
  return a + b;
}

export function divide(a, b) {
  if (b === 0) throw new Error("Тэгээр хуваах боломжгүй");
  return a / b;
}
```

`math.test.js` (нэр нь `.test.js` эсвэл `.spec.js`):
```javascript
import { describe, test, expect } from "vitest";
import { add, divide } from "./math.js";

test("add нь хоёр тоог нэмнэ", () => {
  expect(add(2, 3)).toBe(5);
  expect(add(-1, 1)).toBe(0);
});

test("divide нь хуваана", () => {
  expect(divide(10, 2)).toBe(5);
});

test("divide нь тэгээр хуваахад алдаа шиднэ", () => {
  expect(() => divide(10, 0)).toThrow("Тэгээр хуваах боломжгүй");
});
```

Ажиллуулах:
```bash
npm test
```

> `vitest` нь файл өөрчлөгдөхөд автоматаар дахин ажиллана (watch mode). Тест ногоон (pass) эсвэл улаан (fail) гэж харагдана.

---

## 3. Тестийн бүтэц

```javascript
import { describe, test, expect } from "vitest";

describe("Math функцууд", () => {       // бүлэг
  test("add ажиллана", () => {          // нэг тест
    expect(add(2, 3)).toBe(5);          // батлалт (assertion)
  });

  test("subtract ажиллана", () => {
    expect(subtract(5, 2)).toBe(3);
  });
});
```

- **`describe`** — холбоотой тестүүдийг бүлэглэнэ.
- **`test`** (эсвэл `it`) — нэг тест тохиолдол.
- **`expect`** — батлалт (доор matchers).

---

## 4. Matchers — батлалтын аргууд

`expect(утга).matcher(хүлээгдэх)`:

```javascript
// Тэгш байдал
expect(result).toBe(5);              // === (primitive)
expect(obj).toEqual({ a: 1 });       // гүн тэгш (объект/массив)

// Үнэн/худал
expect(value).toBeTruthy();
expect(value).toBeFalsy();
expect(value).toBeNull();
expect(value).toBeUndefined();

// Тоо
expect(num).toBeGreaterThan(5);
expect(num).toBeLessThanOrEqual(10);

// Текст, массив
expect(str).toContain("hello");
expect(arr).toContain(3);
expect(arr).toHaveLength(3);

// Алдаа
expect(() => fn()).toThrow();

// Эсрэг
expect(value).not.toBe(5);
```

> 💡 `toBe` нь primitive-д (===); объект/массивт `toEqual` (гүн харьцуулалт, Module 01-04-ийн reference-ийг сана — `toBe` нь reference шалгана).

---

## 5. Setup/teardown — бэлтгэл/цэвэрлэгээ

Тест бүрийн өмнө/дараа ажиллах код:

```javascript
import { describe, test, expect, beforeEach, afterEach } from "vitest";

describe("Cart", () => {
  let cart;

  beforeEach(() => {
    cart = new Cart();   // тест бүрийн өмнө шинэ cart
  });

  afterEach(() => {
    // цэвэрлэгээ (хэрэгтэй бол)
  });

  test("эхлээд хоосон", () => {
    expect(cart.items).toHaveLength(0);
  });
});
```

`beforeEach` — тест бүрийн өмнө шинэ төлөв бэлдэх (тестүүд бие даасан байх).

---

## 6. Бодит жишээ — validation тест

```javascript
// validators.js
export function isValidEmail(email) {
  return typeof email === "string" && email.includes("@");
}

// validators.test.js
import { describe, test, expect } from "vitest";
import { isValidEmail } from "./validators.js";

describe("isValidEmail", () => {
  test("зөв имэйлд true", () => {
    expect(isValidEmail("bat@mail.com")).toBe(true);
  });

  test("@ байхгүй бол false", () => {
    expect(isValidEmail("batmail.com")).toBe(false);
  });

  test("string биш бол false", () => {
    expect(isValidEmail(123)).toBe(false);
    expect(isValidEmail(null)).toBe(false);
  });
});
```

> Validation, бизнес логик нь unit тестийн хамгийн сайн зорилт (Module 10-02). Олон тохиолдлыг (зөв, буруу, ирмэгийн) шалга.

---

## 7. Mocking — товч танилцуулга

Заримдаа тестэд гадны зүйл (API, цаг, санамсаргүй)-ийг "хуурамчаар" (mock) орлуулна:

```javascript
import { vi, test, expect } from "vitest";

test("функц callback-ийг дуудна", () => {
  const mockFn = vi.fn();           // хуурамч функц
  doSomething(mockFn);
  expect(mockFn).toHaveBeenCalled(); // дуудагдсан эсэхийг шалгах
});
```

> Mocking бол дэвшилтэт сэдэв. API дуудлага, DB зэргийг тестэд хуурамчаар орлуулахад хэрэгтэй. Одоо байгааг нь мэдэж байхад хангалттай.

---

## 8. React component тест (товч)

React component-ийг **Testing Library**-ээр тестлэнэ:

```bash
npm install -D @testing-library/react @testing-library/jest-dom jsdom
```

`toBeInTheDocument` зэрэг `jest-dom` matcher ажиллахын тулд нэг удаагийн setup хийнэ.

`vitest.config.js`:

```javascript
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
  },
});
```

Хэрэв `vitest.config.js` өмнө нь байгаа бол файлыг давхар үүсгэхгүй, `test` object доторх тохиргоотой нь merge хий. Module 10-04-ийн coverage тохиргоо мөн энэ нэг файлд нэмэгдэнэ.

`src/test/setup.js`:

```javascript
import "@testing-library/jest-dom/vitest";
```

Одоо component test matcher-аа танина:

```jsx
import { render, screen } from "@testing-library/react";
import { test, expect } from "vitest";
import Greeting from "./Greeting";

test("нэрийг харуулна", () => {
  render(<Greeting name="Bat" />);
  expect(screen.getByText(/Bat/)).toBeInTheDocument();
});
```

> Component тест нь "хэрэглэгч юу харах вэ"-д төвлөрдөг. Эхлээд функцийн unit тест сайн сур, дараа нь component тест рүү.

---

## 📝 Дүгнэлт

- **Vitest** (эсвэл Jest) — тест framework. `.test.js` файл.
- **`describe`** (бүлэг) → **`test`** (тохиолдол) → **`expect`** (батлалт).
- **Matchers:** `toBe` (primitive), `toEqual` (объект), `toThrow`, `toContain`, `not`.
- **`beforeEach`** — тест бүрийн өмнө бэлдэх (бие даасан тестүүд).
- Validation, бизнес логик — unit тестийн сайн зорилт (олон тохиолдол).
- **Mocking** (`vi.fn()`) — гадны зүйл орлуулах (дэвшилтэт).
- React: **Testing Library** (`render`, `screen`).

---

## ✅ Дасгал

1. Vitest суулгаж, `math.js` (add, divide)-д тест бич.
2. `divide`-ийн тэгээр хуваах алдааг `toThrow`-оор тестлэ.
3. `describe`-ээр бүлэглэж, олон matcher (`toBe`, `toEqual`, `toContain`) ашигла.
4. `isValidEmail` validation-д олон тохиолдлын тест бич (зөв, буруу, null).
5. `beforeEach`-ээр тест бүрд шинэ төлөв бэлд.
6. `vitest.config.js` болон setup file үүсгээд Testing Library-аар нэг React component тестлэ.

---

➡️ Дараагийн хичээл: [`04-api-testing.md`](./04-api-testing.md)
