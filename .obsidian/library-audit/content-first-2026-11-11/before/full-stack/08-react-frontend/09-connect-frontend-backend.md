# 09 — Дадлага: Frontend + Backend бүрэн холбох

> Курсын чухал мөч. Backend (Module 04-07) ба frontend (Module 08)-ийг нэгтгэн, **бодит, full-stack апп** болгоно. Auth-тай, бүрэн ажилладаг. Энэ бол MERN-ийн бүх үсэг нэгдэх цэг.

## 🎯 Зорилго

- Frontend-ийг backend API-тай бүрэн холбох
- Auth урсгалыг бүрэн хэрэгжүүлэх (нэвтрэх → HttpOnly cookie → хамгаалагдсан хүсэлт)
- Full-stack апп-ийн бүтэц ойлгох

---

## 1. Бүтэц — full-stack төсөл

```
fullstack-app/
├── backend/              ← Module 04-07-ийн API
│   ├── src/...
│   ├── .env
│   └── server.js         (http://localhost:3000)
│
└── frontend/             ← Module 08-ийн React (Vite)
    ├── src/
    │   ├── api/          ← API дуудлагууд
    │   ├── context/      ← AuthContext
    │   ├── pages/        ← хуудсууд
    │   ├── components/
    │   └── App.jsx
    └── ...               (http://localhost:5173)
```

Хоёр тусдаа сервер: backend (API) ба frontend (React). Хоорондоо HTTP-ээр харьцана.

---

## 2. CORS тохируулах (заавал!)

Frontend (`:5173`) backend (`:3000`) руу хандахад **өөр origin** тул CORS хэрэгтэй (Module 04-09):

```javascript
// backend/src/app.js
import cors from "cors";

app.use(cors({
  origin: "http://localhost:5173",  // `*` биш, яг frontend origin
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "X-CSRF-Protection"],
}));
```

> ⚠️ `credentials: true` үед `Access-Control-Allow-Origin: *` зөвшөөрөгдөхгүй. Module 07-04-ийн exact Origin + CSRF middleware мөн backend-д ажиллана. CORS алдаа харагдлаа гээд зөвхөн browser мессежээр дүгнэхгүй: Network tab-аас preflight, origin, port, credentials, allowed header-аа шалга.

---

## 3. API давхарга — frontend талд

API дуудлагуудыг нэг газар төвлөрүүлье (цэгцтэй):

```jsx
// frontend/src/api/client.js
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000/api";

export async function apiRequest(endpoint, options = {}) {
  const { body, headers = {}, ...requestOptions } = options;
  const method = (requestOptions.method ?? "GET").toUpperCase();
  const isMutation = !["GET", "HEAD", "OPTIONS"].includes(method);
  const isFormData = body instanceof FormData;

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...requestOptions,
    method,
    body,
    credentials: "include", // HttpOnly cookie-г browser автоматаар явуулна
    headers: {
      ...(body !== undefined && !isFormData && { "Content-Type": "application/json" }),
      ...(isMutation && { "X-CSRF-Protection": "1" }),
      ...headers,
    },
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const error = new Error(data.error || `HTTP ${res.status}`);
    error.status = res.status;
    throw error;
  }

  // 204 (No Content) бол body байхгүй
  if (res.status === 204) return null;
  return res.json();
}
```

> 🔑 Browser JavaScript JWT-г огт уншихгүй. Login-ийн `Set-Cookie` хариуг browser хадгалж, `credentials: "include"` хүсэлт бүрд автоматаар явуулна. `FormData` үед `Content-Type`-ийг гараар тавихгүй — browser boundary-г өөрөө нэмнэ. Mutation үед CSRF marker автоматаар нэмэгдэнэ.

---

## 4. Auth API дуудлагууд

```jsx
// frontend/src/api/auth.js
import { apiRequest } from "./client.js";

export function registerUser(data) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function loginUser(data) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getMyProfile(options = {}) {
  return apiRequest("/auth/me", options); // cookie автоматаар явна
}

export function logoutUser() {
  return apiRequest("/auth/logout", { method: "POST" });
}
```

---

## 5. AuthContext — нэвтрэлтийн төлөв

Module 08-07-ийн AuthContext-ийг backend-тэй холбоё:

```jsx
// frontend/src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { getMyProfile, loginUser, logoutUser } from "../api/auth.js";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // HttpOnly cookie JavaScript-д харагдахгүй: серверээс session-ээ асууж сэргээнэ.
  useEffect(() => {
    const controller = new AbortController();

    async function loadUser() {
      try {
        const profile = await getMyProfile({ signal: controller.signal });
        setUser(profile.user ?? profile);
      } catch (error) {
        if (error.name !== "AbortError") setUser(null);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadUser();
    return () => controller.abort();
  }, []);

  async function login(email, password) {
    const data = await loginUser({ email, password });
    setUser(data.user);
  }

  async function logout() {
    await logoutUser(); // сервер cookie-г ижил option-оор clear хийнэ
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

> 🔑 Энд бүх зүйл нэгдэж байна: Module 07 (cookie JWT, login API), Module 08-03 (effect cleanup), 08-04 (custom hook), 08-07 (Context). Апп ачаалахад `/auth/me` одоогийн user-ийг DB-ээс сэргээнэ; React-д token хадгалахгүй.

---

## 6. Login хуудас

```jsx
// frontend/src/pages/Login.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      navigate("/dashboard");  // амжилттай → шилжих (Module 08-06)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Нэвтрэхэд алдаа гарлаа");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="email">Имэйл</label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        value={form.email}
        onChange={(e) => setForm((current) => ({ ...current, email: e.target.value }))}
        required
      />
      <label htmlFor="password">Нууц үг</label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        value={form.password}
        onChange={(e) => setForm((current) => ({ ...current, password: e.target.value }))}
        required
      />
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={submitting}>
        {submitting ? "Нэвтэрч байна..." : "Нэвтрэх"}
      </button>
    </form>
  );
}
```

---

## 7. Хамгаалагдсан хуудас (Protected Route)

Зөвхөн нэвтэрсэн хэрэглэгчид зориулсан хуудас:

```jsx
// frontend/src/components/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <p>Уншиж байна...</p>;
  if (!user) return <Navigate to="/login" />;  // нэвтрээгүй → login руу

  return children;
}
```

Ашиглах (Module 08-06):

```jsx
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  }
/>
```

> 🔑 `ProtectedRoute` бол зөвхөн navigation/UX gate; security boundary биш. Хэрэглэгч frontend кодыг тойрч API-г шууд дуудаж чадна. Жинхэнэ authentication/authorization-ийг backend-ийн `protect`, ownership, role шалгалт заавал хийдэг.

---

## 8. Бүрэн урсгал (нэгтгэл)

Одоо full-stack auth урсгал бүрэн ажиллана:

```
1. Хэрэглэгч Login хуудсанд имэйл/нууц үг оруулна
2. frontend → POST /api/auth/login (backend)
3. backend Argon2id hash-аар нууц үг шалгаж, JWT-г `HttpOnly` cookie-д `Set-Cookie`-гоор тавина
4. frontend зөвхөн safe user DTO-г AuthContext-д тогтооно; token JavaScript-д харагдахгүй
5. Хэрэглэгч хамгаалагдсан хуудас руу орно (ProtectedRoute зөвшөөрнө)
6. `apiRequest`-ийн `credentials: "include"`-ээр cookie автоматаар явна; mutation CSRF marker-тэй
7. backend `protect` JWT-г бүрэн шалгаад, current user/role-г DB-ээс уншиж өгөгдөл буцаана
```

**Энэ бол бүрэн MERN/full-stack апп!** Frontend (React) + Backend (Express) + Database (MongoDB/PostgreSQL) + Auth (JWT) бүгд нэгдэв.

---

## 9. Дата CRUD холбох

Auth-аас гадна ердийн өгөгдөл (жнь: posts) холбох:

```jsx
// frontend/src/api/posts.js
import { apiRequest } from "./client.js";

export const getPosts = (options = {}) => apiRequest("/posts", options);
export const createPost = (data) =>
  apiRequest("/posts", { method: "POST", body: JSON.stringify(data) });
export const deletePost = (id) =>
  apiRequest(`/posts/${id}`, { method: "DELETE" });
```

Component-д (Module 08-05-ийн загвар):

```jsx
function Posts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getPosts({ signal: controller.signal })
      .then(setPosts)
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  async function handleCreate(title) {
    const newPost = await createPost({ title });
    setPosts((current) => [...current, newPost]);
  }

  if (loading) return <p>Уншиж байна...</p>;
  if (error) return <p role="alert">{error}</p>;
  return <ul>{posts.map((p) => <li key={p._id}>{p.title}</li>)}</ul>;
}
```

---

## 📝 Дүгнэлт

- Full-stack = тусдаа **backend** (API) + **frontend** (React), HTTP-ээр холбогдоно.
- **CORS** заавал тохируул (frontend origin).
- Frontend **API давхарга** (`apiRequest`) — credentialed cookie, JSON/FormData, CSRF marker, HTTP алдааг нэг газар удирдана.
- **AuthContext** — safe user DTO, login/logout, апп ачаалахад `/auth/me`-ээр user сэргээх; token React-д байхгүй.
- **ProtectedRoute** — нэвтрээгүй бол login руу чиглүүлэх UX; backend API хамгаалалт тусдаа заавал байна.
- Бүрэн урсгал: login → HttpOnly cookie → credentialed хүсэлт → backend JWT + current user шалгалт.
- CRUD-г ижил `apiRequest` загвараар холбоно.

---

## ✅ Дадлага (full-stack — том даалгавар)

1. Backend (Module 07-ийн auth API) ажиллуул, CORS нэм.
2. Vite React frontend үүсгэж, `apiRequest` client бич.
3. `AuthContext` (login, logout, апп ачаалахад user сэргээх) бич.
4. Login ба Register хуудас бичиж, backend-тэй холбо.
5. `ProtectedRoute` бичиж, Dashboard-ийг хамгаал.
6. Бүрэн урсгалыг турш: бүртгүүлэх → нэвтрэх → хамгаалагдсан хуудас → гарах.
7. Дата CRUD (posts) нэмж, cookie + CSRF хамгаалалттай хүсэлтээр бүрэн холбо.

---

## 🎉 Модуль 08 дууслаа — ТОМ АМЖИЛТ!

Чи одоо:
- ✅ React суурь (component, props, JSX) бат ойлгосон
- ✅ State, эвент, controlled form
- ✅ useEffect, бусад hooks, custom hooks
- ✅ API-аас өгөгдөл татах (loading/error)
- ✅ Routing (олон хуудас)
- ✅ State management (Context)
- ✅ Form validation, UX
- ✅ **Frontend-ээ backend-тэй бүрэн холбосон (auth-тай)!**

**Чи одоо бодит full-stack апп бүтээж чадна — MERN-ийн бүх үсэг нэгдлээ!** Дараа нь кодоо илүү найдвартай болгох — TypeScript руу орно.

---

➡️ Дараагийн модуль: [`../09-typescript/README.md`](../09-typescript/README.md)
