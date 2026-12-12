# 03 — interface, type, union, intersection

> Объектын төрлийг нэрлэж, дахин ашиглах. TypeScript-ийн хамгийн их хэрэглэгддэг боломжуудын нэг. Backend (DB model) болон frontend (props)-д хаа сайгүй ашиглана.

## 🎯 Зорилго

- interface ба type alias
- Optional, readonly шинж чанар
- Union ба intersection
- Хэзээ interface, хэзээ type

---

## 1. Асуудал — объект төрөл давтагдана

Module 09-02-ийн объект төрөл урт, давтагдмал:

```typescript
function createUser(user: { name: string; email: string; age: number }) { }
function updateUser(user: { name: string; email: string; age: number }) { }
// давтагдсан...
```

Шийдэл: объектын төрлийг **нэрлэж** дахин ашиглах — `interface` эсвэл `type`.

---

## 2. Interface — объектын бүтэц нэрлэх

```typescript
interface User {
  name: string;
  email: string;
  age: number;
}

// Ашиглах:
const user: User = { name: "Bat", email: "bat@mail.com", age: 25 };

function createUser(user: User) { }
function updateUser(user: User) { }
```

Нэг газар тодорхойлоод, олон газар ашиглана. Цэвэрхэн, дахин ашиглагдана.

---

## 3. Optional ба readonly шинж чанар

```typescript
interface User {
  name: string;
  email: string;
  age?: number;          // optional — байж ч болно, байхгүй ч болно (?)
  readonly id: number;   // readonly — зарласны дараа өөрчлөгдөхгүй
}

const user: User = { name: "Bat", email: "bat@mail.com", id: 1 };
// age байхгүй ч OK (optional)

user.name = "Saraa";   // ✅
user.id = 5;           // ❌ АЛДАА: readonly
```

- **`?`** — optional (заавал биш).
- **`readonly`** — зөвхөн унших (id зэрэг өөрчлөгдөшгүй талбарт).

---

## 4. Үүрлэсэн ба массив төрөл

```typescript
interface Address {
  city: string;
  district: string;
}

interface User {
  name: string;
  address: Address;        // үүрлэсэн interface
  hobbies: string[];       // массив
  friends: User[];         // өөрийнхөө массив
}
```

> Бодит API/DB өгөгдлийн бүтцийг ингэж загварчилна (Module 05/06-ийн model-той төстэй санаа).

---

## 5. Type alias — өөр арга

`type` нь interface-тэй төстэй боловч илүү уян хатан:

```typescript
type User = {
  name: string;
  email: string;
};

// type нь объект бус төрлийг ч нэрлэж чадна:
type ID = string | number;           // union
type Status = "active" | "inactive"; // literal union
type Point = { x: number; y: number };
```

---

## 6. interface vs type — хэзээ алийг?

| | interface | type |
|--|-----------|------|
| Объект | ✅ | ✅ |
| Union/primitive | ❌ | ✅ (`string \| number`) |
| Өргөтгөх | `extends` | `&` (intersection) |
| Дахин нээх (merge) | ✅ | ❌ |

**Практик зөвлөмж:**
- **Объект, model, props** → `interface` (уламжлал, өргөтгөх амар).
- **Union, literal, нийлмэл** → `type`.

> Хоёулаа ихэнхдээ адил ажиллана. Багийн заншлыг дага. Эргэлзвэл объектод interface, бусдад type.

---

## 7. Extends — interface өргөтгөх

Нэг interface нөгөөг өвлөж (өргөтгөж) болно (Module 01-07-ийн class extends-тэй төстэй):

```typescript
interface Person {
  name: string;
  age: number;
}

interface Employee extends Person {  // Person-ийн бүгдийг + нэмэлт
  salary: number;
  department: string;
}

const emp: Employee = {
  name: "Bat",       // Person-аас
  age: 25,           // Person-аас
  salary: 1000000,   // Employee-ийн
  department: "IT",
};
```

---

## 8. Union type гүнзгий

Union (`|`) нь хэд хэдэн төрлийн нэг (Module 09-02-ийн сэргээлт):

```typescript
type Result = "success" | "error" | "loading";  // зөвхөн эдгээр

interface SuccessResponse {
  status: "success";
  data: string;
}
interface ErrorResponse {
  status: "error";
  message: string;
}
type ApiResponse = SuccessResponse | ErrorResponse;  // нэг нь эсвэл нөгөө

function handle(res: ApiResponse) {
  if (res.status === "success") {
    console.log(res.data);     // TS мэднэ: энд SuccessResponse
  } else {
    console.log(res.message);  // TS мэднэ: энд ErrorResponse
  }
}
```

> 🔑 **Discriminated union** — `status` талбараар TS аль төрөл болохыг таньж, зөв шинж чанарт хүрэхийг зөвшөөрнө. API хариу (Module 08-05-ийн loading/error/success)-д маш ашигтай.

---

## 9. Intersection — төрөл нэгтгэх

`&` нь хэд хэдэн төрлийг **нэгтгэнэ** (бүгдийг хамт):

```typescript
type Person = { name: string };
type Worker = { company: string };

type Employee = Person & Worker;  // хоёуланг хамт

const emp: Employee = { name: "Bat", company: "Anthropic" };  // хоёулаа заавал
```

- **Union (`|`)** — "нэг нь **эсвэл** нөгөө".
- **Intersection (`&`)** — "хоёулаа **хамт**".

---

## 📝 Дүгнэлт

- **interface** — объектын бүтцийг нэрлэж дахин ашиглах.
- **`?`** optional, **`readonly`** өөрчлөгдөшгүй.
- Үүрлэсэн interface, массив (`User[]`) боломжтой.
- **type alias** — interface-тэй төстэй + union/primitive нэрлэж чадна.
- interface (объект, өргөтгөх) vs type (union, нийлмэл).
- **`extends`** — interface өргөтгөх (class extends шиг).
- **Union `|`** — нэг нь эсвэл нөгөө (discriminated union хүчтэй). **Intersection `&`** — хоёулаа хамт.

---

## ✅ Дасгал

1. `Product` interface зарла (name, price, inStock, optional description).
2. `id`-г `readonly` болго, өөрчилж үзээд алдаа хар.
3. `Address` interface үүсгээд, `User` interface дотор үүрлэ.
4. `Admin extends User` хийж, нэмэлт талбар нэм.
5. `ApiResponse` discriminated union (success/error) зарлаж, `handle` функц бич.
6. Intersection (`&`)-ээр хоёр төрлийг нэгтгэ. Union vs intersection-ийн ялгааг тайлбарла.

---

➡️ Дараагийн хичээл: [`04-functions-generics.md`](./04-functions-generics.md)
