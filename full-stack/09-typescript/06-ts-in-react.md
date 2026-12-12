# 06 — React-д TypeScript

> Frontend-ээ ч төрөлжүүлье. Module 08-ийн React-ийг TypeScript-тэй хослуулж, props, state, эвентийг найдвартай болгоно.

## 🎯 Зорилго

- React + TS төсөл эхлүүлэх
- Props-ийг төрөлжүүлэх
- State, эвент, hooks + TS

---

## 1. React + TS төсөл

Vite-ээр TS-тэй React (Module 08-01-ийн TS хувилбар):

```bash
npm create vite@latest my-app -- --template react-ts
cd my-app
npm install
npm run dev
```

`--template react-ts` — TypeScript-тэй React. Файлууд `.tsx` (TS + JSX) өргөтгөлтэй.

> `.ts` — энгийн TS; `.tsx` — JSX агуулсан TS (component файлууд).

---

## 2. Props-ийг төрөлжүүлэх

Module 08-01-ийн props-ийг interface-ээр төрөлжүүлнэ:

```tsx
interface GreetingProps {
  name: string;
  age?: number;        // optional
}

function Greeting({ name, age }: GreetingProps) {
  return (
    <div>
      <h1>Сайн уу, {name}</h1>
      {age && <p>{age} настай</p>}
    </div>
  );
}

// Ашиглах:
<Greeting name="Bat" age={25} />   // ✅
<Greeting name="Bat" />             // ✅ (age optional)
<Greeting age={25} />               // ❌ АЛДАА: name дутуу
<Greeting name={123} />             // ❌ АЛДАА: name нь string байх ёстой
```

> 🔑 Props-ийг interface-ээр төрөлжүүлснээр буруу props дамжуулахад **шууд алдаа** гарна. Component юу хүлээж байгаа нь тодорхой (өөрөө баримт болно).

---

## 3. Children prop

Component дотор бусад элемент авах бол `children`:

```tsx
import { ReactNode } from "react";

interface CardProps {
  title: string;
  children: ReactNode;   // дотор нь ямар ч JSX
}

function Card({ title, children }: CardProps) {
  return (
    <div className="card">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

// Ашиглах:
<Card title="Гарчиг">
  <p>Энэ нь children</p>
</Card>
```

`ReactNode` — ямар ч JSX контентын төрөл (текст, элемент, массив...).

---

## 4. State-ийг төрөлжүүлэх — useState

```tsx
import { useState } from "react";

// Inference — энгийн төрөлд автоматаар
const [count, setCount] = useState(0);          // number гэж танина
const [name, setName] = useState("");           // string

// Annotation — нийлмэл эсвэл null боломжтой үед
const [user, setUser] = useState<User | null>(null);
const [items, setItems] = useState<Product[]>([]);
```

> 💡 Энгийн утгад inference хангалттай. **`null` боломжтой** эсвэл хоосон массив/объект үед `useState<Type>(...)` гэж generic заа (Module 09-04). Жнь: `useState<User | null>(null)` — эхэндээ null, дараа нь User.

---

## 5. Эвентийг төрөлжүүлэх

React эвентүүд өөрийн төрөлтэй:

```tsx
// Товч дарах
function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
  console.log("дарагдлаа");
}

// Input өөрчлөгдөх
function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
  setName(e.target.value);   // e.target.value нь string гэдгийг мэднэ
}

// Form илгээх
function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
}

return (
  <form onSubmit={handleSubmit}>
    <input onChange={handleChange} />
    <button onClick={handleClick}>Дар</button>
  </form>
);
```

> 💡 Эвентийн төрлийг цээжлэх албагүй — редактор (`onChange={...}` дотор) санал болгоно, эсвэл hover хийж харна. Гол нь `ChangeEvent`, `MouseEvent`, `FormEvent` гэсэн загвар.

---

## 6. API өгөгдлийг төрөлжүүлэх (custom hook)

Module 08-04-ийн `useFetch`-ийг generic + runtime schema-аар төрөлжүүлэх (Module 09-04):

```bash
npm install zod
```

```tsx
import { useState, useEffect } from "react";
import { z } from "zod";

function useFetch<T>(url: string, schema: z.ZodType<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error("Алдаа");
        const raw: unknown = await res.json();
        setData(schema.parse(raw));
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          setError(err instanceof Error ? err.message : "Алдаа");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    fetchData();
    return () => controller.abort();
  }, [url, schema]);

  return { data, loading, error };
}

// Ашиглах — төрлийг заана:
const UserSchema = z.object({ id: z.number(), name: z.string() }).strict();
const UsersSchema = z.array(UserSchema);
type User = z.infer<typeof UserSchema>;

function Users() {
  const { data, loading, error } = useFetch("/api/users", UsersSchema);
  // data нь User[] | null — төрөл бүрэн мэдэгдэнэ!

  if (loading) return <p>Уншиж байна...</p>;
  if (error) return <p role="alert">{error}</p>;
  return <ul>{data?.map((u) => <li key={u.id}>{u.name}</li>)}</ul>;
}
```

> 🔑 Generic нь parser-аас `T`-г infer хийж, Zod нь бодит JSON-г runtime-д шалгана. `const json: T = await res.json()` эсвэл `as T` дангаараа payload-г баталгаажуулдаггүй. `data?.map` нь `null` боломжийг зохицуулна.

---

## 7. Context-ийг төрөлжүүлэх

Module 08-07-ийн AuthContext-ийг TS-ээр:

```tsx
import { createContext, useContext, useState, ReactNode } from "react";

interface User {
  id: number;
  name: string;
}

interface AuthContextType {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = (userData: User) => setUser(userData);
  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
```

> Context-ийг төрөлжүүлснээр `useAuth()` нь бүрэн төрөлтэй (`user`, `login`, `logout` autocomplete-тэй). Provider-гүй ашиглавал алдаа.

---

## 📝 Дүгнэлт

- React + TS: `--template react-ts`, файлууд `.tsx`.
- **Props:** interface-ээр төрөлжүүл (`{ name }: GreetingProps`). Буруу props → алдаа.
- **`children`** — `ReactNode` төрөл.
- **State:** энгийнд inference; `null`/нийлмэлд `useState<Type>()` generic.
- **Эвент:** `React.ChangeEvent<HTMLInputElement>`, `MouseEvent`, `FormEvent`.
- **API boundary:** `unknown` JSON → Zod parse → generic inference; assertion-аар итгэхгүй.
- **Context:** interface-ээр төрөлжүүл, `useAuth` бүрэн төрөлтэй.

---

## ✅ Дасгал

1. React + TS төсөл (Vite) үүсгэ.
2. `Greeting` component-ийг props interface-ээр төрөлжүүл. Буруу props өгч алдаа хар.
3. `Card` component бич — `title` + `children` (`ReactNode`).
4. `useState<User | null>(null)` ашиглаж, эвент handler-уудыг төрөлжүүл.
5. `useFetch<T>` generic custom hook бичиж, `User[]`-ээр ашигла.
6. AuthContext-ийг TS-ээр төрөлжүүлж бич.

---

➡️ Дараагийн хичээл: [`07-migrate-js-to-ts.md`](./07-migrate-js-to-ts.md)
