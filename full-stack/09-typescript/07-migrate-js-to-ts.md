# 07 — JS төслийг TS рүү шилжүүлэх

> Байгаа JavaScript төслийг нэг шөнийн дотор биш, **аажмаар** TypeScript рүү шилжүүлэх практик арга. Бодит ажилд яг ингэж хийдэг.

## 🎯 Зорилго

- Аажмаар шилжүүлэх стратеги
- Нийтлэг бэрхшээл, шийдэл
- Практик алхмууд

---

## 1. Яагаад "аажмаар"?

Том төслийг нэг дор бүхэлд нь TS болгох нь:
- ⏰ Маш их цаг.
- 🐛 Олон алдаа нэг дор.
- 🚫 Бодит бус (production төсөл зогсох).

TypeScript-ийн гоё тал (Module 09-01): **`.js` ба `.ts` зэрэг оршиж болно**. Тиймээс файл файлаар, аажмаар шилжүүлнэ. Энэ нь бодит ертөнцийн арга.

---

## 2. Алхам 1 — TypeScript нэмэх

```bash
npm install -D typescript @types/node
npx tsc --init
```

`tsconfig.json`-д **аажмаар** шилжихэд тохирох сул тохиргоо:

```json
{
  "compilerOptions": {
    "allowJs": true,        // .js файлыг зөвшөөрөх (зэрэг оршино)
    "checkJs": false,       // .js-г одоохондоо шалгахгүй
    "strict": true,         // шинээр хөрвүүлсэн .ts файлууд эхнээсээ хатуу
    "noEmit": true          // эхлээд type-check; build tool тусдаа emit хийнэ
  }
}
```

- `"allowJs": true` — `.js` файлуудыг хэвээр ажиллуулна.
- `"checkJs": false` — хуучин JS-г түр шалгахгүй; харин шинэ `.ts` файл `strict` байна.

---

## 3. Алхам 2 — Файл нэг нэгээр хөрвүүлэх

`.js` → `.ts` (эсвэл `.jsx` → `.tsx`) нэр өөрчилж, төрөл нэмнэ:

```javascript
// utils.js (өмнө)
function add(a, b) {
  return a + b;
}
```

```typescript
// utils.ts (дараа)
function add(a: number, b: number): number {
  return a + b;
}
```

> 🔑 **Стратеги:** "Навч" файлуудаас (бусдад хамааралгүй, жнь: utils) эхэл. Дараа нь дээш — бусад файлууд тэдгээрийг ашигладаг. Эцэст нь гол файлууд.

---

## 4. Алхам 3 — boundary-г `unknown`-оос нарийсгах

Гаднын утгын төрөл тодорхойгүй бол `any`-гаар хамгаалалтыг унтраахын оронд `unknown` авч шалга:

```typescript
interface User {
  name: string;
  email: string;
}

function isUser(value: unknown): value is User {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.name === "string" && typeof candidate.email === "string";
}

function processUser(value: unknown): string {
  if (!isUser(value)) throw new Error("User payload буруу");
  return value.name;
}
```

> Том schema-д гараар guard бичихийн оронд Zod хэрэглэ. Type assertion зөвхөн guard доторх шалгагдсан property-г уншихад хэрэглэгдсэн; boundary-г шууд `as User` гэж хүчлэхгүй.

---

## 5. Нийтлэг бэрхшээл ба шийдэл

### Гадны сан төрөлгүй

```
АЛДАА: Could not find a declaration file for module 'express'
```

**Шийдэл:** `@types/...` суулга (Module 09-05):
```bash
npm install -D @types/express
```

### `null`/`undefined` алдаа

```typescript
const user = users.find((u) => u.id === 1);
user.name;   // ❌ АЛДАА: user нь undefined байж магадгүй
```

**Шийдэл:** шалгах (Module 01-06-ийн `?.`):
```typescript
if (user) user.name;       // эсвэл
user?.name;
```

> Энэ "алдаа" нь үнэндээ **тус болж байна** — find олохгүй байж магадгүйг сануулна. TS чамайг crash-аас хамгаалж байна.

### Объектын төрөл тодорхойгүй

```typescript
const config = {};       // {} төрөл
config.port = 3000;      // ❌ АЛДАА

// Шийдэл — interface:
interface Config { port: number; }
const config: Config = { port: 3000 };
```

---

## 6. Алхам 4 — Хатуу болгох

Бүх файл TS болсны дараа, `tsconfig.json`-ийг аажмаар хатуу болго:

```json
{
  "compilerOptions": {
    "strict": true,
    "allowJs": false,      // зөвхөн TS
    "noEmit": true
  }
}
```

`"strict": true` нь олон шинэ алдаа гаргаж магадгүй — нэг нэгээр зас. Энэ нь TS-ийн бүх давуу талыг өгнө.

---

## 7. Шилжүүлэх дараалал (full-stack төсөлд)

Жишээ дараалал:

```
1. tsconfig тохируулах (allowJs: true, checkJs: false, strict: true)
2. Backend:
   - utils, helpers (навч файлууд)
   - models (interface/type)
   - services
   - controllers, routes
   - server.ts (гол файл)
3. Frontend:
   - utils, types
   - components (props төрөлжүүлэх)
   - hooks
   - pages, App.tsx
4. allowJs-г false болгож, үлдсэн boundary-г unknown/schema-аар нарийсгах
```

> Нэг удаад нэг хэсэг. Алхам бүрийн дараа код ажиллаж байгаа эсэхийг шалга. Git commit байнга хий (Module 00-04).

---

## 8. Практик зөвлөмжүүд

- 🎯 **Жижиг алхам** — файл файлаар, нэг дор бүгдийг биш.
- ✅ **Алхам бүрийн дараа турш** — код ажиллаж байгаа эсэхийг.
- 📝 **Git commit байнга** — буцах боломжтой байх.
- 🔧 **Boundary-г тэмдэглэ** — API/JSON/env дээр `unknown` + schema/guard хэрэглэ.
- 📚 **Type-аас эхэл** — model/interface-ийг эхэлж тодорхойлбол бусад нь амар.
- 💪 **Strict-ийг хадгал** — шинэ TS файл бүр шалгагдана; хуучин JS-ийн хамрах хүрээг алхам алхмаар багасга.

---

## 📝 Дүгнэлт

- TS-ийг **аажмаар** нэвтрүүл (`.js` + `.ts` зэрэг оршино).
- Эхлэл: `allowJs: true`, `checkJs: false`, `strict: true`. Эцэст: `allowJs: false`.
- Файл нэг нэгээр `.js` → `.ts`, **навч файлаас** эхэл.
- Итгэлгүй boundary-г `unknown` авч, guard эсвэл schema-аар нарийсга.
- Бэрхшээл: `@types/...` суулгах, `null` шалгах (`?.`), interface зарлах.
- Дараалал: utils → models → services → controllers → гол файл.
- Жижиг алхам, байнга турш, git commit.

---

## ✅ Дасгал

1. Module 03-ийн todo CLI (JS)-г TS рүү аажмаар шилжүүл.
2. `allowJs: true`, `checkJs: false`, `strict: true`-ээр эхэл.
3. `utils` файлаас эхэлж, нэг нэгээр `.ts` болго.
4. `Todo` interface зарлаж, аль болох `any`-г арилга.
5. `null`/`undefined` алдаа гарвал `?.` эсвэл шалгалтаар зас.
6. Эцэст нь `strict: true` болгож, үлдсэн алдааг зас.

---

## 🎉 Модуль 09 дууслаа!

Чи одоо:
- ✅ TypeScript яагаад хэрэгтэйг ойлгосон
- ✅ Үндсэн төрөл, inference
- ✅ interface, type, union, intersection
- ✅ Функцийн төрөл, generics
- ✅ Backend (Express, Mongoose, Prisma) + TS
- ✅ Frontend (React props, state, hooks) + TS
- ✅ JS төслийг TS рүү шилжүүлэх

**Чиний код одоо type-safe, мэргэжлийн түвшинд боллоо!** Дараа нь кодоо тестлэх, debug хийх, production-д гаргах — testing ба deployment руу орно.

---

➡️ Дараагийн модуль: [`../10-testing-devops-deploy/README.md`](../10-testing-devops-deploy/README.md)
