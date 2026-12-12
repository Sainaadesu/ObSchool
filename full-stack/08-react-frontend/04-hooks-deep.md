# 04 — useRef, useContext, useReducer, custom hooks

> useState, useEffect-ээс цааш. Бусад чухал hook-ууд ба өөрийн hook бүтээх. Эдгээр нь кодыг цэвэр, дахин ашиглагдах болгоно.

## 🎯 Зорилго

- useRef — render үүсгэхгүй утга, DOM хандалт
- useContext — props drilling-аас зайлсхийх
- useReducer — нийлмэл state
- Custom hooks — логик дахин ашиглах

---

## 1. Hook-ийн дүрмүүд (сэргээлт)

Hook ашиглахад 2 дүрэм:
1. **Зөвхөн дээд түвшинд** дууд (давталт, нөхцөл, функц дотор биш).
2. **Зөвхөн React component эсвэл custom hook дотор** дууд.

> Эдгээр дүрмийг ESLint шалгана. Зөрчвөл алдаа гарна.

---

## 2. useRef — render үүсгэхгүй утга, DOM хандалт

`useRef` хоёр зориулалттай:

### A. DOM элементэд хандах

```jsx
import { useRef } from "react";

function FocusInput() {
  const inputRef = useRef(null);

  function handleClick() {
    inputRef.current.focus();  // DOM элементэд шууд хандах
  }

  return (
    <div>
      <input ref={inputRef} />
      <button onClick={handleClick}>Focus</button>
    </div>
  );
}
```

`ref={inputRef}` — элементийг ref-д холбоно. `inputRef.current` нь бодит DOM элемент.

### B. Render үүсгэхгүй утга хадгалах

State өөрчлөгдөхөд render болдог. Гэхдээ заримдаа утга хадгалмаар ч render хүсэхгүй (жнь: таймер ID):

```jsx
const timerRef = useRef(null);

timerRef.current = setInterval(...);  // өөрчлөхөд render БОЛОХГҮЙ
```

> **useState vs useRef:** state өөрчлөгдөхөд render болно; ref өөрчлөгдөхөд render **болохгүй**. UI-д харагдах өгөгдөлд state, дотоод хадгалалтад ref.

---

## 3. useContext — props drilling-ийн шийдэл

**Асуудал — props drilling:** Гүн component-д өгөгдөл хүргэхэд олон давхар дамжуулах:

```jsx
<App user={user}>
  <Layout user={user}>          {/* зүгээр л дамжуулж байна */}
    <Sidebar user={user}>        {/* зүгээр л дамжуулж байна */}
      <Profile user={user} />    {/* эцэст нь энд хэрэгтэй */}
```

`user`-ийг ашиглахгүй component-ууд дундуур дамжуулах нь залхуутай. **Context** нь үүнийг шийднэ — өгөгдлийг "глобал" болгож, аль ч гүнээс шууд авна.

### Context үүсгэх ба ашиглах

```jsx
import { createContext, useContext, useState } from "react";

// 1. Context үүсгэх
const UserContext = createContext();

// 2. Provider-ээр өгөгдөл өгөх
function App() {
  const [user, setUser] = useState({ name: "Bat" });
  return (
    <UserContext.Provider value={user}>
      <Layout />
    </UserContext.Provider>
  );
}

// 3. Аль ч гүнээс шууд авах (drilling-гүй)
function Profile() {
  const user = useContext(UserContext);
  return <p>Сайн уу, {user.name}</p>;
}
```

> 🔑 Context нь дамжуулалтыг алгасаж, өгөгдлийг шууд авна. Auth (нэвтэрсэн хэрэглэгч), theme зэрэг "глобал" өгөгдөлд маш тохиромжтой (Module 08-07, 08-09).

---

## 4. useReducer — нийлмэл state

`useState` энгийн state-д сайн. Гэхдээ нийлмэл (олон талбар, олон төрлийн өөрчлөлт) state-д **useReducer** илүү цэгцтэй.

```jsx
import { useReducer } from "react";

// Reducer — (одоогийн state, action) → шинэ state
function reducer(state, action) {
  switch (action.type) {
    case "increment":
      return { count: state.count + 1 };
    case "decrement":
      return { count: state.count - 1 };
    case "reset":
      return { count: 0 };
    default:
      return state;
  }
}

function Counter() {
  const [state, dispatch] = useReducer(reducer, { count: 0 });

  return (
    <div>
      <p>{state.count}</p>
      <button onClick={() => dispatch({ type: "increment" })}>+</button>
      <button onClick={() => dispatch({ type: "decrement" })}>-</button>
      <button onClick={() => dispatch({ type: "reset" })}>Тэглэх</button>
    </div>
  );
}
```

- `reducer(state, action)` — өөрчлөлтийн логикийг нэг газар төвлөрүүлнэ.
- `dispatch({ type: ... })` — "action" илгээж state-ийг өөрчилнө.

> Module 01-02-ийн switch энд хэрэглэгдэж байна. useReducer нь олон холбоотой state, нийлмэл логикт цэгцтэй (Redux-ийн суурь санаа).

---

## 5. Custom Hooks — логик дахин ашиглах

**Custom hook** бол `use`-ээр эхэлсэн, hook ашигладаг өөрийн функц. Давтагдах логикийг дахин ашиглагдах болгоно.

```jsx
// useToggle.js — custom hook
import { useState } from "react";

function useToggle(initial = false) {
  const [value, setValue] = useState(initial);
  const toggle = () => setValue((v) => !v);
  return [value, toggle];
}

export default useToggle;
```

Ашиглах:

```jsx
function App() {
  const [isOpen, toggleOpen] = useToggle(false);

  return (
    <div>
      <button onClick={toggleOpen}>{isOpen ? "Хаах" : "Нээх"}</button>
      {isOpen && <p>Агуулга</p>}
    </div>
  );
}
```

### Бодит жишээ — useFetch

```jsx
import { useState, useEffect } from "react";

function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        setData(null);
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        setData(json);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Тодорхойгүй алдаа");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchData();
    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
}
```

Ашиглах — маш цэвэрхэн:

```jsx
function Users() {
  const { data, loading, error } = useFetch("https://.../users");

  if (loading) return <p>Уншиж байна...</p>;
  if (error) return <p>Алдаа: {error}</p>;
  return <ul>{data.map((u) => <li key={u.id}>{u.name}</li>)}</ul>;
}
```

> 🔑 URL солигдох/ component unmount болох үед AbortController хуучин хүсэлтийг цуцална. Ингэснээр удаан хуучин response шинэ URL-ийн state-ийг дарж бичихгүй. Том апп-д TanStack Query/route loader зэрэг data layer cache, retry, cancellation-ийг төвлөрүүлдэг.

---

## 📝 Дүгнэлт

- Hook дүрэм: дээд түвшинд, зөвхөн component/custom hook дотор.
- **`useRef`** — DOM хандалт (`ref={}`, `.current`) эсвэл render үүсгэхгүй утга.
- **`useContext`** — props drilling-ийг шийднэ (глобал өгөгдөл: auth, theme). `createContext` → `Provider` → `useContext`.
- **`useReducer`** — нийлмэл state (reducer + dispatch + action). switch логик.
- **Custom hooks** — `use`-ээр эхэлсэн, логик дахин ашиглах функц (useToggle, useFetch).

---

## ✅ Дасгал

1. `useRef`-ээр input-д focus хийдэг товч бич.
2. `UserContext` үүсгэж, гүн component-д хэрэглэгчийн нэрийг drilling-гүй хүргэ.
3. `useReducer`-ээр нэмэх/хасах/тэглэх counter бич.
4. `useToggle` custom hook бичиж, хоёр өөр газар ашигла.
5. `useFetch` custom hook бичиж, API-аас өгөгдөл татаж харуул (loading/error-той).
6. Бод: useState vs useRef — аль нь render үүсгэдэг вэ, хэзээ алийг сонгох вэ?

---

➡️ Дараагийн хичээл: [`05-fetching-data.md`](./05-fetching-data.md)
