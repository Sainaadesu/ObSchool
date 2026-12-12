# 04 — Функцийн төрөл, generics

> Функцийн оролт, гаралтыг төрөлжүүлэх, мөн "ямар ч төрөлд ажилладаг" уян хатан код бичих generics. TypeScript-ийн хүчирхэг боломж.

## 🎯 Зорилго

- Функцийн параметр, буцах төрөл
- Generics гэж юу вэ, яагаад хэрэгтэй
- Практик generic жишээ

---

## 1. Функцийн төрөл

Параметр болон буцах утгад төрөл өгнө:

```typescript
function add(a: number, b: number): number {
  return a + b;
}
//          ↑ параметрийн төрөл    ↑ буцах төрөл

add(2, 3);        // ✅ 5
add("2", 3);      // ❌ АЛДАА
add(2);           // ❌ АЛДАА: argument дутуу
```

- Параметрийн ард `: type` — оролтын төрөл.
- Хаалтын ард `: type` — буцах төрөл (ихэвчлэн inference хийдэг тул орхиж болно).

### Arrow function

```typescript
const multiply = (a: number, b: number): number => a * b;
```

### Optional ба default параметр (Module 01-03)

```typescript
function greet(name: string, greeting?: string): string {
  return `${greeting ?? "Сайн уу"}, ${name}`;
}

function greet2(name: string, greeting: string = "Сайн уу"): string {
  return `${greeting}, ${name}`;
}
```

---

## 2. Функцийн төрлийг зарлах

Функцийг хувьсагчид оноох эсвэл параметрээр дамжуулахад төрлийг зарлаж болно:

```typescript
// Функцийн төрөл
type MathOp = (a: number, b: number) => number;

const add: MathOp = (a, b) => a + b;
const subtract: MathOp = (a, b) => a - b;

// Callback параметрт (Module 01-05-ийн map шиг)
function processArray(arr: number[], callback: (item: number) => number): number[] {
  return arr.map(callback);
}
```

---

## 3. Generics — асуудал нь юу вэ?

Дараах функц нь тоог авч буцаана:

```typescript
function firstNumber(arr: number[]): number | undefined {
  return arr[0];
}
```

Гэхдээ string массивт яах вэ? Шинэ функц бичих үү? Эсвэл `any`?

```typescript
function first(arr: any[]): any {
  return arr[0];  // ❌ төрлийн мэдээлэл алдагдсан (any)
}

const x = first([1, 2, 3]);  // x нь any (number гэдгийг мэдэхгүй болсон)
```

`any` ашиглавал төрлийн аюулгүй байдал алдагдана. **Generics** энэ асуудлыг шийднэ.

---

## 4. Generics — "төрлийн параметр"

**Generic** нь функцийг **ямар ч төрөлд** ажилладаг болгоно, гэхдээ **төрлийн мэдээллийг хадгална**. `<T>` гэсэн "төрлийн параметр" ашиглана:

```typescript
function first<T>(arr: T[]): T | undefined {
  return arr[0];
}

const num = first([1, 2, 3]);          // number | undefined
const str = first(["a", "b", "c"]);    // string | undefined
```

- `<T>` — "төрлийн параметр" (нэр нь дурын, ихэвчлэн `T` = Type).
- Дуудах үед TS нь `T`-г автоматаар таамаглана.
- Үр дүн **зөв төрөлтэй** хэвээр (any биш!), хоосон массивын `undefined` боломжийг ч нуухгүй.

> 🔑 Generic нь "одоо төрлийг мэдэхгүй, гэхдээ ашиглах үед тодорхой болно" гэсэн санаа. Уян хатан **БА** төрөл-аюулгүй. Module 01-06-ийн rest parameter шиг — дурын, гэхдээ хяналттай.

---

## 5. Generic-ийн практик жишээ

### Хайх функц

```typescript
function findById<T extends { id: number }>(items: T[], id: number): T | undefined {
  return items.find((item) => item.id === id);
}

const users = [{ id: 1, name: "Bat" }];
const user = findById(users, 1);  // user нь { id, name } төрөлтэй
```

`<T extends { id: number }>` — "T нь id талбартай объект байх ёстой" (constraint).

### API хариу (бодит хэрэглээ)

```typescript
interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}

// Ашиглах — T-г заана:
const userResponse: ApiResponse<User> = {
  data: { name: "Bat", email: "..." },
  status: 200,
  message: "OK",
};

const usersResponse: ApiResponse<User[]> = {
  data: [...],   // массив
  status: 200,
  message: "OK",
};
```

> Энэ нь API хариу (Module 08-05)-г төрөлжүүлэхэд маш ашигтай. Нэг `ApiResponse` загвар, аль ч өгөгдлийн төрөлд.

---

## 6. Generic-ийг та аль хэдийн ашигласан!

Чи мэдэлгүйгээр generic ашиглаж байсан:

```typescript
const numbers: Array<number> = [1, 2, 3];   // Array<T>
const names = useState<string>("");          // React useState<T> (Module 09-06)
const raw: unknown = await response.json();  // boundary: эхлээд unknown
```

`Array<number>`, `useState<string>`, `Promise<T>` бүгд generic. Тийм болохоор generic-ийг ойлгох нь чухал — хаа сайгүй бий.

> ⚠️ `response.json() as User` гэж assertion хийх нь runtime өгөгдлийг шалгадаггүй. Generic/type assertion бол compile-time амлалт; API, file, environment зэрэг итгэлгүй boundary-г runtime schema-аар баталгаажуул.

```typescript
import { z } from "zod";

const UserSchema = z.object({
  name: z.string(),
  email: z.email(),
}).strict();

type User = z.infer<typeof UserSchema>;

const raw: unknown = await response.json();
const user: User = UserSchema.parse(raw); // буруу payload бол энд тодорхой алдаа
```

---

## 7. Олон generic параметр

```typescript
function pair<K, V>(key: K, value: V): [K, V] {
  return [key, value];
}

const result = pair("age", 25);  // [string, number]
```

`K`, `V` хоёр өөр төрлийн параметр (Key, Value). Дурын тооны байж болно.

---

## 📝 Дүгнэлт

- Функц: параметр `(a: number)`, буцах `: number` (ихэвчлэн inference).
- Функцийн төрөл: `type MathOp = (a: number, b: number) => number`.
- **Generics `<T>`** — ямар ч төрөлд ажиллана, гэхдээ **төрлийг хадгална** (any-ийн асуудлыг шийднэ).
- `function first<T>(arr: T[]): T | undefined` — T автоматаар таамаглагдаж, хоосон массивыг зөв тусгана.
- **Constraint:** `<T extends { id: number }>` — T-д шаардлага.
- Generic interface: `ApiResponse<T>` — API хариунд ашигтай.
- `Array<T>`, `useState<T>`, `Promise<T>` бүгд generic.

---

## ✅ Дасгал

1. `add`, `multiply` функцийг бүрэн төрөлжүүл (параметр + буцах).
2. `type Operation` функцийн төрөл зарлаж, хэд хэдэн функцэд ашигла.
3. Generic `first<T>` функц бичиж, тоо ба текст массивт турш (төрөл хадгалагдахыг шалга).
4. `findById<T extends { id: number }>` бичиж, объектын массивт ашигла.
5. `ApiResponse<T>` generic interface зарлаж, User ба User[]-д ашигла.
6. Бод: яагаад `any` биш, generic ашиглах нь дээр вэ?

---

➡️ Дараагийн хичээл: [`05-ts-in-node.md`](./05-ts-in-node.md)
