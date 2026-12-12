# 03 — useEffect ба side effects

> Component нь зөвхөн UI зурдаггүй — заримдаа "гадаад ертөнцтэй" харьцах хэрэгтэй: API дуудах, таймер тавих, гарчиг өөрчлөх. Эдгээрийг **side effect** гэх ба `useEffect`-ээр зохицуулна.

## 🎯 Зорилго

- Side effect гэж юу вэ
- useEffect-ийн бүтэц, dependency array
- Cleanup функц
- Нийтлэг хэрэглээ, алдаа

---

## 1. Side effect гэж юу вэ?

**Side effect** бол component-ийн "цэвэр render"-ээс гадуурх үйлдэл — гадаад ертөнцтэй харьцах:

- 🌐 API-аас өгөгдөл татах (fetch).
- ⏰ Таймер (setTimeout, setInterval).
- 📝 Document title өөрчлөх.
- 👂 Event listener нэмэх.
- 💾 Нууц биш preference-ийг localStorage-тай синхрончлох (auth token биш).

Эдгээрийг **render-ийн явцад шууд** хийж болохгүй (давталт, алдаа үүснэ). `useEffect` нь "render дууссаны дараа" эдгээрийг ажиллуулна.

---

## 2. useEffect-ийн бүтэц

```jsx
import { useEffect } from "react";

useEffect(() => {
  // side effect код энд
}, [dependencies]);
```

- **Эхний аргумент** — ажиллах функц (effect).
- **Хоёр дахь аргумент** — **dependency array** (хамаарлын жагсаалт). Энэ нь effect **хэзээ** ажиллахыг хянана.

---

## 3. Dependency array — хамгийн чухал хэсэг

Dependency array нь effect хэзээ ажиллахыг тодорхойлно. **Гурван хувилбар:**

### A. Хоосон array `[]` — mount cycle бүрд

```jsx
useEffect(() => {
  console.log("Component эхэлж ачаалагдлаа");
}, []);  // production mount бүрд нэг setup
```

> Development `StrictMode` setup → cleanup → setup гэсэн нэмэлт cycle ажиллуулж, cleanup дутууг илрүүлдэг. Тиймээс `[]`-ийг “ямар ч нөхцөлд яг нэг удаа” гэж ойлгохгүй; effect давтан setup хийхэд зөв ажилладаг, cleanup-тай байна.

### B. Хамааралтай `[value]` — value өөрчлөгдөх бүрт

```jsx
useEffect(() => {
  console.log("count өөрчлөгдлөө:", count);
}, [count]);  // count өөрчлөгдөх бүрт ажиллана
```

> Тодорхой state/prop өөрчлөгдөхөд хариу үйлдэл хийхэд.

### C. Array байхгүй — РENDER БҮРТ (болгоомжтой!)

```jsx
useEffect(() => {
  console.log("Render бүрт ажиллана");
});  // dependency байхгүй → render болгонд (ихэвчлэн БУРУУ)
```

> ⚠️ Энэ нь хязгааргүй давталт үүсгэж болзошгүй. Бараг үргэлж `[]` эсвэл `[deps]` зааж өг.

---

## 4. Жишээ — document title өөрчлөх

```jsx
import { useState, useEffect } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = `Тоо: ${count}`;  // browser-ийн tab гарчиг
  }, [count]);  // count өөрчлөгдөх бүрт

  return <button onClick={() => setCount((current) => current + 1)}>{count}</button>;
}
```

`count` өөрчлөгдөх бүрт tab-ийн гарчиг шинэчлэгдэнэ.

---

## 5. Cleanup функц — цэвэрлэгээ

Зарим effect "цэвэрлэгээ" шаарддаг (таймер зогсоох, listener устгах). Effect-ээс **функц буцаавал** React түүнийг цэвэрлэгээнд дуудна:

```jsx
useEffect(() => {
  const timer = setInterval(() => {
    console.log("тик");
  }, 1000);

  // Cleanup — component устах эсвэл effect дахин ажиллахын өмнө
  return () => {
    clearInterval(timer);  // таймер зогсоох
  };
}, []);
```

**Хэзээ cleanup ажиллах вэ?**
- Component устах (unmount) үед.
- Effect дахин ажиллахын өмнө (dependency өөрчлөгдвөл).

> 🔑 Cleanup нь **санах ойн алдагдал** (memory leak)-ээс сэргийлнэ. Таймер, event listener, subscription зэрэгт заавал cleanup хий.

---

## 6. Нийтлэг хэрэглээ — API татах (preview)

Хамгийн түгээмэл useEffect хэрэглээ — component ачаалагдахад өгөгдөл татах:

```jsx
import { useState, useEffect } from "react";

function UserList() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchUsers() {
      try {
        const res = await fetch("https://jsonplaceholder.typicode.com/users", {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        setUsers(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          setError(error instanceof Error ? error.message : "Өгөгдөл татаж чадсангүй");
        }
      }
    }

    fetchUsers();
    return () => controller.abort();
  }, []);

  if (error) return <p role="alert">{error}</p>;

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

> `AbortController` нь component unmount болох эсвэл dependency өөрчлөгдөхөд хуучин хүсэлтийг цуцалж, stale response state дарж бичихээс хамгаална. Effect callback-ийг шууд `async` болгохгүй — React cleanup function хүлээдэг.

---

## 7. Нийтлэг алдаанууд

### Хязгааргүй давталт

```jsx
// ❌ БУРУУ — dependency байхгүй, effect дотор state өөрчилсөн
useEffect(() => {
  setCount(count + 1);  // render → effect → setState → render → ... ∞
});

// ✅ Энэ өөрчлөлт хэрэглэгчийн үйлдлээс үүдэж байгаа тул event handler-д хий
function handleIncrement() {
  setCount((current) => current + 1);
}

<button onClick={handleIncrement}>Нэмэх</button>
```

State-ийг ямар нэг external system-тэй синхрончлоогүй бол effect хэрэггүй. Мөн development StrictMode-д mount effect setup → cleanup → setup байдлаар дахин шалгагдаж болох тул `[]`-г “яг нэг удаа” хийх баталгаа гэж бүү ашигла.

### Dependency мартах

```jsx
// ⚠️ count ашиглаж байгаа ч dependency-д байхгүй
useEffect(() => {
  console.log(count);
}, []);  // count хуучин утгаар "хөлдөнө"

// ✅ ашигласан бүх зүйлийг dependency-д
useEffect(() => {
  console.log(count);
}, [count]);
```

> 💡 [`eslint-plugin-react-hooks`-ийн `exhaustive-deps`](https://react.dev/reference/eslint-plugin-react-hooks/lints/exhaustive-deps) дүрэм dependency дутууг анхааруулдаг. Warning-ийг нуухын оронд effect-ийн логик, dependency-гээ зас.

---

## 📝 Дүгнэлт

- **Side effect** — render-ээс гадуурх үйлдэл (API, таймер, title, listener).
- **`useEffect(fn, [deps])`** — render-ийн дараа effect ажиллуулна.
- **Dependency array:** `[]` (mount cycle), `[value]` (өөрчлөгдөхөд), байхгүй (render бүрт — болгоомжтой).
- **Cleanup** — effect-ээс функц буцаа (таймер/listener зогсоох, memory leak-ээс сэргийлэх).
- API татах effect-д `res.ok`, error state, AbortController/cleanup хэрэгтэй; data library ашиглах нь олон тохиолдолд дээр.
- Алдаа: хязгааргүй давталт, dependency мартах.

---

## ✅ Дасгал

1. `count` state үүсгэж, useEffect-ээр document title-ийг шинэчил (`[count]`).
2. `[]` effect-д setup ба cleanup log бичиж, development StrictMode-д яагаад давхар харагдаж болохыг ажигла.
3. `setInterval`-аар секунд тоолох таймер бич, cleanup-аар зогсоо.
4. jsonplaceholder-аас `/users` татаж, жагсаалт харуул (useEffect + fetch).
5. Хязгааргүй давталт санаатай үүсгээд (dependency-гүй setState), яагаадыг ойлгож зас.
6. Input-ийн утгаар хайлт хийх effect бич (`[searchTerm]`).

---

➡️ Дараагийн хичээл: [`04-hooks-deep.md`](./04-hooks-deep.md)
