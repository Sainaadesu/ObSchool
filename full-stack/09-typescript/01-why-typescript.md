# 01 — Яагаад TypeScript?

> Шинэ зүйл сурахын өмнө "яагаад" гэдгийг ойлгох нь чухал. TypeScript ямар бодит асуудлыг шийддэгийг харъя.

## 🎯 Зорилго

- JavaScript-ийн dynamic typing-ийн асуудал
- TypeScript юу нэмдэг вэ
- TypeScript хэрхэн ажилладаг

---

## 1. JavaScript-ийн асуудал — dynamic typing

Module 01-01-ийг сана: JavaScript нь **dynamic typing** — хувьсагчийн төрлийг урьдчилан зарладаггүй, ажиллах үед тодорхой болно. Энэ нь уян хатан ч, **алдаа гаргахад амар**:

```javascript
function getDiscount(price) {
  return price * 0.9;
}

getDiscount(100);      // 90 ✅
getDiscount("100");    // "100" * 0.9 = 90 (санамсаргүй ажилласан)
getDiscount();         // NaN (алдаа, гэхдээ зогсохгүй)
```

Илүү ноцтой жишээ:

```javascript
const user = { name: "Bat", email: "bat@mail.com" };

console.log(user.naem);   // undefined — бичгийн алдаа! ГЭХДЭЭ алдаа заахгүй
console.log(user.email.toUpperCase());  // ажиллана
console.log(user.phone.toUpperCase());  // 💥 ажиллах үед л CRASH (phone байхгүй)
```

**Асуудал:** Type checker-гүй үед эдгээр алдаа ихэвчлэн **код ажиллах үед** (runtime) илэрнэ — заримдаа production-д. Test, lint тусалж болох ч объектын contract-ийг static type шиг системтэй шалгахгүй.

---

## 2. TypeScript-ийн шийдэл — static typing

**TypeScript** бол JavaScript дээр **төрлийн систем** нэмсэн хэл. Хувьсагч, функцийн төрлийг **урьдчилан зарлаж**, кодыг **ажиллуулахаас өмнө** шалгана:

```typescript
function getDiscount(price: number): number {
  return price * 0.9;
}

getDiscount(100);      // ✅
getDiscount("100");    // ❌ АЛДАА (бичиж байхад заана!): string is not number
getDiscount();         // ❌ АЛДАА: argument дутуу
```

```typescript
interface User {
  name: string;
  email: string;
}

const user: User = { name: "Bat", email: "bat@mail.com" };

console.log(user.naem);   // ❌ АЛДАА: 'naem' байхгүй (бичгийн алдаа баригдсан!)
console.log(user.phone);  // ❌ АЛДАА: 'phone' User-д байхгүй
```

> 🔑 **Гол давуу тал:** Алдааг **код бичиж байх үед, редактор дотор** (улаан зураасаар) барина — ажиллуулахаас өмнө, хэрэглэгчид хүрэхээс өмнө. Энэ нь олон алдааг урьдчилан сэргийлдэг.

---

## 3. TypeScript-ийн давуу талууд

- 🐛 **Алдааг эрт барих** — runtime биш, бичиж байх үед.
- 💡 **Сайн autocomplete** — редактор төрлийг мэддэг тул санал болгоно (`user.` гэхэд `name`, `email` гарч ирнэ).
- 📖 **Өөрөө баримт болдог** — төрлүүд нь код юу хүлээж байгааг тайлбарлана.
- 🔧 **Refactoring аюулгүй** — нэр өөрчлөхөд бүх газар автоматаар, алдааг барина.
- 👥 **Багт чухал** — том кодын суурьт алдаа бууруулна.

**Сул тал (шударга байхын тулд):**
- ➕ Нэмэлт код бичих (төрөл зарлах).
- 📚 Сурах муруй (эхэндээ).
- ⚙️ Тохиргоо (compile алхам).

> Олон баг TypeScript-ийг энэ trade-off ашигтай гэж үзэн сонгодог. Харин төсөл бүрийн хэмжээ, багийн туршлага, toolchain-аас шийдвэр хамаарна.

---

## 4. TypeScript хэрхэн ажилладаг вэ?

Ердийн production workflow-д TypeScript-ийг эхлээд **JavaScript болгон хөрвүүлдэг** (compile / transpile):

```
.ts файл  →  TypeScript compiler (tsc)  →  .js файл  →  Node/browser ажиллуулна
```

- Бичих үед: `.ts` файлд төрөлтэй код.
- Compile үед: `tsc` нь төрлийг шалгаж, `noEmitOnError` тохируулгатай бол алдаагүй үед `.js` болгоно.
- Ажиллах үед: энгийн JavaScript (төрлүүд арилна).

> 💡 Төрлийн annotation compile хийсний дараа арилна. Гэхдээ type checker нь API/JSON/env зэрэг runtime өгөгдлийг өөрөө шалгахгүй — тэдгээр boundary-д Zod зэрэг runtime validation хэрэгтэй. Зарим шинэ Node хувилбар хязгаарлагдмал type stripping дэмждэг ч бүх TS syntax, `tsconfig`, production build-ийг орлохгүй.

---

## 5. Анхны TypeScript

```bash
npm init -y
npm install -D typescript   # төсөлдөө version-ийг тогтооно
```

`hello.ts`:
```typescript
const name: string = "Bat";
const age: number = 25;

function greet(person: string): string {
  return `Сайн уу, ${person}`;
}

console.log(greet(name));
```

Compile хийж ажиллуулах:
```bash
npx tsc hello.ts --target ES2022 --module NodeNext --moduleResolution NodeNext --outDir dist
node dist/hello.js
```

> Орчин үед `tsx` эсвэл Vite зэрэг хэрэгсэл нь TS-ийг шууд ажиллуулдаг (тусдаа compile хэрэггүй). Module 09-05/06-д үзнэ.

---

## 6. "Аажмаар" хандлага

TypeScript-ийн гоё тал: **аажмаар нэвтрүүлж болно**. Бүх кодоо нэг дор хөрвүүлэх шаардлагагүй:

- `.js` ба `.ts` файл зэрэг оршиж болно.
- Шинээр `.ts` болгосон файлаа эхнээс нь `strict` шалгуул; хуучин `.js` файлаа `allowJs`-аар түр зэрэгцүүлж болно.
- Шинэ код TS, хуучин код JS хэвээр.

> 🔑 Чи JavaScript-ийг сайн мэддэг (Module 01-08). TypeScript бол **JavaScript + төрөл** — огт шинэ хэл биш. Тиймээс шилжилт амар. Энэ курс яг "JS→TS аажмаар" зарчмаар явна.

---

## 📝 Дүгнэлт

- JavaScript **dynamic typing** — уян хатан ч алдаа гаргахад амар (runtime-д л илэрнэ).
- **TypeScript** = JavaScript + **static typing**. Алдааг **бичиж байх үед** барина.
- Давуу: эрт алдаа барих, autocomplete, өөрөө баримт, аюулгүй refactor, багт чухал.
- TS-ийг **JavaScript болгон compile** хийдэг (`tsc`). Төрөл runtime-д арилна.
- **Аажмаар** нэвтрүүлж болно (.js + .ts зэрэг).
- TS бол шинэ хэл биш — JS + төрөл. JS мэддэг бол шилжих амар.

---

## ✅ Дасгал

1. JavaScript-д "naem" гэх бичгийн алдаа яаж нуугдаж, дараа нь crash болохыг жишээгээр бод.
2. TypeScript суулгаж, `hello.ts` бичээд `tsc`-ээр compile хийж ажиллуул.
3. Функцэд буруу төрлийн аргумент өгч үзээд, TS алдаа заахыг ажиглаа.
4. Өөрийн үгээр: static vs dynamic typing-ийн ялгаа юу вэ?
5. Бод: яагаад том баг, том төсөлд TypeScript илүү ашигтай вэ?

---

➡️ Дараагийн хичээл: [`02-basic-types.md`](./02-basic-types.md)
