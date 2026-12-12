# 06 — React Router, олон хуудас

> Бодит апп нь олон "хуудас"-тай: нүүр, профайл, нэвтрэх г.м. React Router нь нэг хуудаст апп (SPA)-д олон хуудасны мэдрэмж, навигаци өгнө.

## 🎯 Зорилго

- SPA дахь routing-ийг ойлгох
- React Router тохируулах
- Хуудас хооронд шилжих, параметр дамжуулах

---

## 1. SPA ба routing

React апп бол **SPA** (Single Page Application) — нэг HTML хуудас, JavaScript нь агуулгыг динамикаар сольдог (Module 00-01-ийн "B загвар"-ыг сана).

Гэхдээ хэрэглэгчид олон хуудас мэт мэдрэгдэх ёстой: `/home`, `/about`, `/profile`. **React Router** нь URL-д тохируулан өөр component харуулж, энэ мэдрэмжийг өгнө — хуудсыг бүрэн дахин ачаалахгүйгээр.

```bash
npm install react-router-dom
```

---

## 2. Үндсэн тохиргоо

```jsx
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </BrowserRouter>
  );
}
```

- **`BrowserRouter`** — бүх routing-ийг боож өгнө (App-ийн орой).
- **`Routes`** — route-уудын багц.
- **`Route`** — `path` (URL) ба `element` (харуулах component)-ийг холбоно.

---

## 3. Навигаци — Link

Хуудас хооe шилжихэд `<a>` биш **`Link`** ашиглана (`<a>` нь хуудсыг бүрэн дахин ачаална):

```jsx
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav>
      <Link to="/">Нүүр</Link>
      <Link to="/about">Бидний тухай</Link>
      <Link to="/contact">Холбоо барих</Link>
    </nav>
  );
}
```

> 🔑 `<Link to="/about">` нь хуудсыг дахин ачаалахгүйгээр (SPA-ийн давуу тал) шилжүүлнэ. `<a href>` ашиглавал бүх апп дахин ачаалагдаж, удаан болно. Үргэлж `Link` ашигла.

### NavLink — идэвхтэй холбоо тодруулах

```jsx
import { NavLink } from "react-router-dom";

<NavLink to="/about" className={({ isActive }) => isActive ? "active" : ""}>
  Бидний тухай
</NavLink>
```

`NavLink` нь идэвхтэй (одоо байгаа) хуудсыг мэдээд, өөр class өгнө (цэс тодруулахад).

---

## 4. URL параметр — динамик route

`/users/1`, `/users/2` гэх мэт динамик хуудас:

```jsx
// Route тодорхойлох
<Route path="/users/:id" element={<UserDetail />} />

// Component дотор параметр унших
import { useParams } from "react-router-dom";

function UserDetail() {
  const { id } = useParams();  // URL-ээс :id-г авах

  // id-аар API дуудах (Module 08-05)
  const { data: user, loading } = useFetch(`/api/users/${id}`);

  if (loading) return <p>Уншиж байна...</p>;
  return <h1>{user.name}</h1>;
}
```

`:id` нь динамик хэсэг. `useParams()` нь түүнийг авна. Энэ нь Module 04-ийн API path param-тай (`/users/:id`) яг таарна — frontend, backend хоёр ижил санаа!

---

## 5. Програмаар шилжих — useNavigate

Эвентийн дараа (жнь: form илгээсний дараа) шилжих:

```jsx
import { useNavigate } from "react-router-dom";

function LoginForm() {
  const navigate = useNavigate();

  async function handleLogin() {
    // ... нэвтрэх логик ...
    navigate("/dashboard");  // амжилттай бол шилжүүлэх
  }

  return <button onClick={handleLogin}>Нэвтрэх</button>;
}
```

`useNavigate()` нь функц буцаана — `navigate("/зам")` гэж дуудаж шилжинэ. Нэвтэрсний дараа dashboard руу шилжүүлэхэд түгээмэл.

---

## 6. Query parameters унших

`/products?category=tech&sort=price` (Module 04-01-ийн query param):

```jsx
import { useSearchParams } from "react-router-dom";

function Products() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category");  // "tech"
  const sort = searchParams.get("sort");          // "price"
  // ...
}
```

---

## 7. Nested routes ба Layout

Хуудсууд нэг загвар (navbar, footer) хуваалцах бол:

```jsx
import { Outlet } from "react-router-dom";

function Layout() {
  return (
    <div>
      <Navbar />
      <Outlet />  {/* энд хүүхэд route-ууд render болно */}
      <Footer />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />        {/* / */}
          <Route path="about" element={<About />} />  {/* /about */}
          <Route path="users/:id" element={<UserDetail />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

`Layout` нь navbar/footer-ийг хуваалцаж, `<Outlet />`-д хүүхэд хуудсыг харуулна. Код давтахгүй.

---

## 8. 404 хуудас

Тодорхойлоогүй замд:

```jsx
<Route path="*" element={<NotFound />} />  {/* бусад бүх зам */}
```

`path="*"` — таарахгүй бүх замыг барина (Module 04-07-ийн 404-тэй төстэй санаа).

---

## 📝 Дүгнэлт

- **SPA** — нэг хуудас, JS агуулга солино. **React Router** нь олон хуудасны мэдрэмж өгнө.
- **`BrowserRouter > Routes > Route`** (`path` + `element`).
- **`Link`/`NavLink`** — навигаци (`<a>` биш — дахин ачаалахгүй).
- **`useParams`** — URL параметр (`:id`) унших (API path param-тай таарна).
- **`useNavigate`** — програмаар шилжих (нэвтэрсний дараа г.м).
- **`useSearchParams`** — query параметр.
- **Layout + `Outlet`** — хуудас хоорондын нийтлэг хэсэг.
- `path="*"` — 404.

---

## ✅ Дасгал

1. React Router суулгаж, 3 хуудас (`/`, `/about`, `/users`) тохируул.
2. `Link`-ээр navbar бичиж, хуудас хооронд шилж.
3. `/users/:id` route нэм, `useParams`-аар id-г аваад харуул.
4. `useNavigate`-ээр товч дарахад `/about` руу шилжүүл.
5. `Layout` + `Outlet`-ээр navbar-ийг бүх хуудсанд хуваалцуул.
6. `path="*"`-ээр 404 хуудас нэм.

---

➡️ Дараагийн хичээл: [`07-state-management.md`](./07-state-management.md)
