# 07 — State management (Context vs гадны сан)

> Апп томрох тусам "глобал" state (нэвтэрсэн хэрэглэгч, theme, сагс) олон component-д хэрэгтэй болно. Үүнийг хэрхэн зохион байгуулахыг сурна.

## 🎯 Зорилго

- Глобал state хэзээ хэрэгтэйг ойлгох
- Context API-аар глобал state хийх
- Гадны сангууд (Zustand, Redux) танилцуулга

---

## 1. Асуудал — глобал state

Зарим өгөгдөл **олон component-д** хэрэгтэй:
- 👤 Нэвтэрсэн хэрэглэгч (navbar, profile, бараг хаа сайгүй).
- 🎨 Theme (гэрэл/харанхуй).
- 🛒 Сагс (cart).

Эдгээрийг props-аар дамжуулах нь "props drilling" (Module 08-04) үүсгэнэ. Шийдэл: **глобал state**.

---

## 2. Local vs Global state — эхлээд бод

> 🔑 **Чухал зөвлөмж:** Бүх state-ийг глобал болгох хэрэггүй. Ихэнх state нь **локал** (нэг component-д) хамаарна. Зөвхөн **үнэхээр олон газар** хэрэгтэй өгөгдлийг глобал болго.

- **Local state** (useState) — нэг component, эсвэл цөөн ойрын component.
- **Global state** — апп даяар олон газар (auth, theme).

Хэт их глобал state нь кодыг ойлгоход хэцүү болгоно. "Хэрэгтэй үед нь" зарчмыг баримтал.

---

## 3. Context API — built-in шийдэл

Module 08-04-ийн `useContext`-ийг глобал state болгож өргөтгөе. Жишээ — auth context (нэвтэрсэн хэрэглэгч):

```jsx
// AuthContext.jsx
import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  function login(userData) {
    // Login API амжилттай болсны дараах нууц биш user DTO.
    setUser(userData);
  }

  async function logout() {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
      headers: { "X-CSRF-Protection": "1" },
    });
    if (!response.ok) throw new Error("Гарч чадсангүй. Дахин оролдоно уу.");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook — ашиглахад хялбар
export function useAuth() {
  return useContext(AuthContext);
}
```

App-ийг боож өгөх:

```jsx
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* ... */}
      </BrowserRouter>
    </AuthProvider>
  );
}
```

Аль ч component-оос ашиглах:

```jsx
function Navbar() {
  const { user, logout } = useAuth();
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Гарч чадсангүй");
    }
  }

  return (
    <nav>
      {user ? (
        <>
          <span>Сайн уу, {user.name}</span>
          <button onClick={handleLogout}>Гарах</button>
          {logoutError && <span role="alert">{logoutError}</span>}
        </>
      ) : (
        <Link to="/login">Нэвтрэх</Link>
      )}
    </nav>
  );
}
```

> 🔑 Context-д зөвхөн нууц биш user DTO байна. JWT-г сервер `HttpOnly` cookie-д тавих тул React түүнийг унших, `localStorage`-д хадгалах ёсгүй. Logout response амжилттай болсны дараа л local user-г цэвэрлэнэ; алдаа гарвал UI мэдэгдэнэ. Апп дахин ачаалахад `/auth/me` дуудаж user-ээ сэргээх бүрэн загварыг Module 08-09-д хийнэ.

---

## 4. Context-ийн хязгаар

Context сайн ч, хязгаартай:
- ⚠️ Context-ийн утга өөрчлөгдөхөд **бүх** хэрэглэгч component дахин render болно (гүйцэтгэлийн асуудал том апп-д).
- ⚠️ Олон context болоход "provider hell" (олон давхар provider) үүснэ.
- Нийлмэл, байнга өөрчлөгдөх state-д тийм ч тохиромжгүй.

Энгийн глобал state (auth, theme)-д Context төгс. Нийлмэл бол **гадны сан**.

---

## 5. Гадны state management сангууд

### Zustand — энгийн, орчин үеийн (зөвлөмж)

```bash
npm install zustand
```

```jsx
import { create } from "zustand";

// Store үүсгэх
const useCartStore = create((set) => ({
  items: [],
  addItem: (item) => set((state) => ({ items: [...state.items, item] })),
  removeItem: (id) =>
    set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
}));

// Аль ч component-д ашиглах (provider шаардлагагүй!)
function Cart() {
  const { items, addItem } = useCartStore();
  return <p>Сагсанд: {items.length}</p>;
}
```

**Давуу тал:** энгийн, бага код, provider шаардлагагүй, гүйцэтгэл сайн.

### Redux (Toolkit) — том, нарийн төслүүдэд

Redux бол хамгийн алдартай, гэхдээ нарийн state management сан. Том баг, нийлмэл апп-д хэрэглэдэг. Илүү олон код шаардана (boilerplate), гэхдээ хүчтэй хэрэгсэл, debugging сайн.

> Redux нь useReducer (Module 08-04)-ийн санааг апп даяар өргөтгөсөн гэж бодож болно: action → reducer → store.

---

## 6. Аль нь хэзээ?

| Хэрэгцээ | Шийдэл |
|----------|--------|
| Нэг component | `useState` (local) |
| Цөөн ойрын component | props эсвэл `useState`-ийг дээш өргөх |
| Энгийн глобал (auth, theme) | **Context API** |
| Нийлмэл глобал, дунд төсөл | **Zustand** |
| Том, нарийн, том баг | **Redux Toolkit** |

> 🔑 **Эхлэх дараалал:** useState → дээш өргөх (lift state up) → Context → гадны сан. Хэрэгцээ гарах хүртэл нарийн хэрэгсэл бүү ор. Ихэнх дунд төсөлд **Context + useState** хангалттай, эсвэл **Zustand** энгийн нэмэлт.

---

## 7. "Lift state up" — заримдаа хамгийн сайн

Гадны сан, Context-ийн өмнө хамгийн энгийн шийдэл: **state-ийг хамтын эцэг component-д өргөх**:

```jsx
function Parent() {
  const [shared, setShared] = useState("");  // эцэгт state
  return (
    <>
      <ChildA value={shared} />
      <ChildB onChange={setShared} />  {/* props-аар хуваалцана */}
    </>
  );
}
```

Хоёр component нэг өгөгдөл хуваалцах бол, тэдний хамтын эцэгт state тавьж, props-аар дамжуулна. Ихэнх тохиолдолд энэ хангалттай.

---

## 📝 Дүгнэлт

- Зарим өгөгдөл (auth, theme, cart) **олон component**-д хэрэгтэй → глобал state.
- **Бүх state-ийг глобал бүү болго** — ихэнх нь локал. Хэрэгтэй үед нь.
- **Context API** — built-in глобал state (auth, theme-д төгс). `createContext` → `Provider` → custom hook (`useAuth`).
- Context хязгаар: бүх хэрэглэгч render, provider hell.
- **Zustand** — энгийн орчин үеийн сан (provider-гүй). **Redux** — том, нарийн төсөлд.
- Дараалал: useState → lift up → Context → гадны сан.

---

## ✅ Дасгал

1. `AuthContext` (user, login, logout)-ийг бичиж, `useAuth` custom hook үүсгэ.
2. App-ийг `AuthProvider`-ээр боож, Navbar-д нэвтэрсэн хэрэглэгчийг харуул.
3. `ThemeContext` (light/dark) нэмж, toggle товч хий.
4. "Lift state up" жишээ бич — хоёр хүүхэд нэг state хуваалцана.
5. (Сонголт) Zustand суулгаж, cart store бичиж үз.
6. Бод: дараах state-ийг local/global аль нь вэ — form input, нэвтэрсэн хэрэглэгч, modal нээлттэй эсэх, theme?

---

➡️ Дараагийн хичээл: [`08-forms-validation.md`](./08-forms-validation.md)
