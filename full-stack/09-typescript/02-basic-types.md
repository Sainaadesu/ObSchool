# 02 — Үндсэн төрлүүд, annotation, inference

> TypeScript-ийн суурь — төрлүүдийг хэрхэн зарлах. Module 01-01-ийн JavaScript төрлүүд дээр "тэмдэглэгээ" нэмнэ.

## 🎯 Зорилго

- Type annotation (төрөл зарлах)
- Үндсэн төрлүүд
- Type inference (автомат таних)
- Массив, объектын төрөл

---

## 1. Type annotation — төрөл зарлах

Хувьсагчийн нэрийн ард `: төрөл` бичиж төрлийг зарлана:

```typescript
let name: string = "Bat";
let age: number = 25;
let isActive: boolean = true;
```

Энэ нь "энэ хувьсагч зөвхөн энэ төрлийн утга авна" гэж заана:

```typescript
let age: number = 25;
age = 30;        // ✅
age = "гуч";     // ❌ АЛДАА: string-ийг number-д оноож болохгүй
```

---

## 2. Үндсэн төрлүүд

Module 01-01-ийн JavaScript primitive-үүдтэй тохирно:

```typescript
let username: string = "bat";       // текст
let score: number = 100;            // тоо (бүхэл, бутархай хоёулаа)
let isDone: boolean = false;        // true/false
let nothing: null = null;
let notDefined: undefined = undefined;
```

---

## 3. Type inference — автомат таних

TypeScript нь ихэвчлэн төрлийг **өөрөө таамаглана** (inference). Эхлэл утга өгвөл annotation бичих шаардлагагүй:

```typescript
let name = "Bat";        // TS автоматаар string гэж таньсан
name = 123;              // ❌ АЛДАА (string гэж танигдсан тул)

let age = 25;            // автоматаар number
let isActive = true;     // автоматаар boolean
```

> 💡 **Сайн дадал:** Эхлэл утгатай хувьсагчид annotation бичих шаардлагагүй (inference хангалттай). Annotation-ийг функцийн параметр, эхлэл утгагүй хувьсагчид ашигла. Хэт олон annotation код бужигнуулна.

---

## 4. Массив төрөл

```typescript
let numbers: number[] = [1, 2, 3];        // тооны массив
let names: string[] = ["Bat", "Saraa"];   // текстийн массив
let flags: boolean[] = [true, false];

numbers.push(4);      // ✅
numbers.push("5");    // ❌ АЛДАА: string-ийг number массивт нэмж болохгүй
```

Хувилбар синтакс (ижил утга):
```typescript
let numbers: Array<number> = [1, 2, 3];
```

---

## 5. Объект төрөл

Объектын бүтцийг зарлана:

```typescript
let user: { name: string; age: number } = {
  name: "Bat",
  age: 25,
};

user.name = "Saraa";    // ✅
user.age = "гуч";       // ❌ АЛДАА
user.email = "...";     // ❌ АЛДАА: email зарлагдаагүй
```

> Объектын төрөл урт болоход давтагдмал. Тийм болохоор **interface/type** (Module 09-03)-аар нэрлэж дахин ашигладаг. Удахгүй үзнэ.

---

## 6. Тусгай төрлүүд

### `any` — "ямар ч төрөл" (болгоомжтой!)

```typescript
let data: any = "текст";
data = 123;        // ✅
data = true;       // ✅ — ямар ч төрөл зөвшөөрнө
data.foo.bar;      // ✅ (шалгахгүй) — гэхдээ runtime-д crash болж магадгүй
```

> ⚠️ `any` нь TypeScript-ийн хамгаалалтыг **унтраана** — JavaScript руу буцсантай адил. **Аль болох бүү ашигла.** Зөвхөн үнэхээр төрөл мэдэхгүй үед түр.

### `unknown` — аюулгүй `any`

```typescript
let value: unknown = getData();

// шууд ашиглаж болохгүй — эхлээд төрлийг шалгах ёстой
if (typeof value === "string") {
  value.toUpperCase();  // ✅ энд string гэдгийг шалгасан
}
```

`unknown` нь `any`-тэй төстэй ч, ашиглахаас өмнө төрлийг шалгахыг шаардана. Илүү аюулгүй.

### `void` — буцаах утгагүй функц

```typescript
function logMessage(msg: string): void {
  console.log(msg);  // юу ч return хийхгүй
}
```

---

## 7. Union type — олон төрлийн нэг

Хувьсагч **хэд хэдэн** төрлийн нэг байж болохыг `|`-ээр зарлана:

```typescript
let id: string | number;
id = 123;        // ✅
id = "abc";      // ✅
id = true;       // ❌ АЛДАА

// Практик жишээ:
let status: "active" | "inactive" | "pending";  // зөвхөн эдгээр утга
status = "active";    // ✅
status = "deleted";   // ❌ АЛДАА
```

> `"active" | "inactive"` нь **literal union** — зөвхөн тодорхой утгуудыг зөвшөөрнө (enum-тэй төстэй). Status, role зэрэгт маш ашигтай.

---

## 8. Optional ба union with undefined

```typescript
let nickname: string | undefined;   // байж ч болно, байхгүй ч болно

function greet(name: string, title?: string) {  // title заавал биш (?)
  // title нь string | undefined
}
greet("Bat");           // ✅
greet("Bat", "Ноён");   // ✅
```

`?` нь "заавал биш" (optional) гэсэн утга — Module 09-03-д объектод ашиглана.

---

## 📝 Дүгнэлт

- **Annotation:** `let x: type` — төрөл зарлах.
- Үндсэн: `string`, `number`, `boolean`, `null`, `undefined`.
- **Inference** — TS төрлийг автоматаар таамаглана (эхлэл утгатай бол annotation хэрэггүй).
- **Массив:** `number[]`, `string[]`. **Объект:** `{ name: string; age: number }`.
- **`any`** — хамгаалалт унтраана (бүү ашигла). **`unknown`** — аюулгүй any. **`void`** — буцаахгүй.
- **Union `|`** — олон төрлийн нэг (`string | number`, `"a" | "b"` literal).
- **`?`** — optional (заавал биш).

---

## ✅ Дасгал

1. `string`, `number`, `boolean` annotation-тай хувьсагч зарла, буруу төрөл оноож алдаа хар.
2. Inference турш: annotation-гүй хувьсагчид TS яаж төрөл таньж байгааг ажиглаа.
3. Тооны массив, текстийн массив зарла. Буруу төрөл push хийж үз.
4. Объект төрөл зарла (name, age). Байхгүй талбар нэмж алдаа хар.
5. `id: string | number` union зарла, хоёр төрлөөр турш.
6. `status: "active" | "inactive"` literal union зарла, буруу утга өгч үз.

---

➡️ Дараагийн хичээл: [`03-interfaces-types.md`](./03-interfaces-types.md)
