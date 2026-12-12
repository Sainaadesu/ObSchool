# 05 — API-аас өгөгдөл татах

> Frontend-ийн гол ажил бол backend-аас өгөгдөл авч харуулах. Энэ хичээлд loading, error төлвийг зөв зохицуулж, мэргэжлийн түвшинд өгөгдөл татахыг сурна.

## 🎯 Зорилго

- React-д API-аас өгөгдөл татах загвар
- Loading, error, success төлвүүд
- POST/PUT/DELETE хийх
- React Query танилцуулга

---

## 1. Үндсэн загвар — 3 төлөв

Өгөгдөл татахад **3 төлвийг** үргэлж зохицуулна:

1. **Loading** — татаж байна.
2. **Error** — алдаа гарлаа.
3. **Success** — өгөгдөл ирлээ.

```jsx
import { useState, useEffect } from "react";

function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchUsers() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("https://jsonplaceholder.typicode.com/users", {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setUsers(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Тодорхойгүй алдаа");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchUsers();
    return () => controller.abort();
  }, []);

  // Төлөв бүрд тохирох UI
  if (loading) return <p>Уншиж байна...</p>;
  if (error) return <p>Алдаа: {error}</p>;

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

> 🔑 Энэ бол гараар fetch хийхэд тохирох **суурь загвар**. Module 02 (fetch, async, try/catch) + Module 08-03 (useEffect) + Module 08-02 (state)-ийг нэгтгэсэн. Давтагдаж эхэлбэл custom hook эсвэл server-state сан руу салгана.

**Гол санаанууд:**
- 3 state: `data`, `loading`, `error`.
- `try/catch/finally` — `finally`-д `setLoading(false)` (Module 01-09).
- `res.ok` шалгах (Module 02-06 — fetch 404-д catch-д орохгүй!).
- Төлөв бүрд **өөр UI** (loading → error → data).

---

## 2. Custom hook болгох (давталт арилгах)

Дээрх логикийг component бүрт давтахын оронд Module 08-04-ийн `useFetch` custom hook ашиглая:

```jsx
function UserList() {
  const { data: users, loading, error } = useFetch("https://.../users");

  if (loading) return <p>Уншиж байна...</p>;
  if (error) return <p>Алдаа: {error}</p>;
  return <ul>{users.map((u) => <li key={u.id}>{u.name}</li>)}</ul>;
}
```

Маш цэвэрхэн! Логик нэг газар, олон component-д дахин ашиглагдана.

---

## 3. POST хийх — өгөгдөл илгээх

Form-оос backend рүү шинэ өгөгдөл илгээх (Module 02-06 + Module 08-02):

```jsx
function CreatePost() {
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("https://jsonplaceholder.typicode.com/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTitle("");  // form цэвэрлэх
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Илгээж чадсангүй");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="post-title">Гарчиг</label>
      <input
        id="post-title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        maxLength={200}
        aria-invalid={Boolean(submitError)}
        aria-describedby={submitError ? "post-error" : undefined}
      />
      {submitError && <p id="post-error" role="alert">{submitError}</p>}
      <button type="submit" disabled={submitting}>
        {submitting ? "Илгээж байна..." : "Үүсгэх"}
      </button>
    </form>
  );
}
```

> 💡 `disabled={submitting}` — илгээж байх үед товчийг идэвхгүй болгож, давхар илгээхээс сэргийлнэ. Сайн UX.

---

## 4. Жагсаалтыг шинэчлэх (CRUD UI)

Шинэ зүйл нэмсний дараа жагсаалтыг шинэчлэх 2 арга:

```jsx
// Арга 1: дахин татах (refetch) — энгийн, найдвартай
async function handleCreate(newItem) {
  const res = await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newItem),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  fetchItems();  // бүх жагсаалтыг дахин татах
}

// Арга 2: локал state шинэчлэх (хурдан, optimistic)
async function handleCreate(newItem) {
  const res = await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newItem),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const created = await res.json();
  setItems((current) => [...current, created]);
}
```

Устгах:
```jsx
async function handleDelete(id) {
  const res = await fetch(`/api/items/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  setItems((current) => current.filter((item) => item.id !== id));
}
```

> Арга 1 (refetch) энгийн, эхлэхэд тохиромжтой. Арга 2 (локал шинэчлэх) хурдан мэдрэгдэнэ. Хоёуланг мэдэж, тохирохыг сонго.

---

## 5. HttpOnly cookie auth-тай хүсэлт

Module 07-ийн JWT-г JavaScript уншихгүй. Browser cookie-г явуулахын тулд `credentials`, state-changing хүсэлтэд CSRF marker нэмнэ:

```jsx
const res = await fetch("/api/posts", {
  method: "POST",
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
    "X-CSRF-Protection": "1",
  },
  body: JSON.stringify(newPost),
});

if (!res.ok) throw new Error(`HTTP ${res.status}`);
```

> 🔑 `localStorage`/`sessionStorage`-д auth token хийхгүй. Login response-ийн `Set-Cookie`-г browser хадгална; сервер exact `Access-Control-Allow-Origin` болон `Access-Control-Allow-Credentials: true` буцаасан байх ёстой. GET-д ч cookie хэрэгтэй бол `credentials: "include"` тавина.

---

## 6. TanStack Query — server-state сангийн сонголт

Дээрх useEffect/loading/error загвар олон болоход төвөгтэй болдог. **React Query (TanStack Query)** нь өгөгдөл татах, кэшлэх, дахин татахыг автоматжуулна:

```jsx
import { useQuery } from "@tanstack/react-query";

async function fetchUsers() {
  const response = await fetch("/api/users", { credentials: "include" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

function Users() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
  });

  if (isLoading) return <p>Уншиж байна...</p>;
  if (error) return <p>Алдаа</p>;
  return <ul>{data.map((u) => <li key={u.id}>{u.name}</li>)}</ul>;
}
```

**Давуу тал:** автомат кэш, дахин татах, loading/error удирдлага, "stale" өгөгдөл шинэчлэх.

> 💡 Эхлээд app root-д `QueryClientProvider` тохируулна. Query function fetch-ийн 4xx/5xx дээр өөрөө error шидэх ёстой; `fetch` зөвхөн network error дээр reject хийдэг.

---

## 📝 Дүгнэлт

- Өгөгдөл татахад **3 төлөв:** loading, error, success — бүгдийг зохицуул.
- Гараар fetch хийх суурь: state + effect + `res.ok` + AbortController cleanup + error UI.
- `res.ok` шалга (Module 02-06). Custom hook (`useFetch`)-ээр давталт арилга.
- **POST/PUT/DELETE:** `method`, `headers`, `body: JSON.stringify`. `disabled` товч.
- Жагсаалт шинэчлэх: refetch эсвэл functional state update.
- **Cookie auth:** `credentials: "include"`; mutation-д `X-CSRF-Protection: 1`; token JavaScript-д байхгүй.
- **TanStack Query** — автомат кэш/refetch хэрэгтэй үед сонгож болох server-state сан. Эхлээд суурь request lifecycle-ийг ойлго.

---

## ✅ Дасгал

1. jsonplaceholder-аас `/posts` татаж, loading/error/success 3 төлвийг бүрэн зохицуул.
2. `useFetch` custom hook-оор дээрхийг дахин бич.
3. POST form бич — шинэ post үүсгэж, `disabled` товчтой.
4. Устгах товч нэм — DELETE хийгээд жагсаалтаас хас (filter).
5. Cookie auth-тай GET/mutation хүсэлт бич; Network табаар credentials/CSRF header-ийг шалга, token-ийг JavaScript-аар бүү унш.
6. (Сонголт) React Query суулгаж, нэг жишээг түүгээр дахин бич.

---

➡️ Дараагийн хичээл: [`06-routing.md`](./06-routing.md)
