# 05 — Холбож нэгтгэх, auth

> Backend (Module 11-03) ба frontend (Module 11-04) бэлэн. Одоо тэдгээрийг **бодитоор холбож**, бүх урсгалыг ажиллуулна. Энэ бол MERN бүхэлдээ нэгдэх мөч.

## 🎯 Зорилго

- Frontend-backend-ийг бүрэн холбох
- Auth урсгалыг эхнээс дуустал ажиллуулах
- Нийтлэг холболтын асуудлыг шийдэх

---

## 1. Холболтын бэлтгэл шалгах

Холбохоосоо өмнө:

- ✅ Backend ажиллаж байна (`http://localhost:3000`).
- ✅ Frontend ажиллаж байна (`http://localhost:5173`).
- ✅ Backend CORS-д frontend хаяг нэмэгдсэн (Module 04-09):
  ```javascript
  app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
    allowedHeaders: ["Content-Type", "X-CSRF-Protection"],
  }));
  ```
- ✅ Frontend `.env`-д backend URL (`VITE_API_URL=http://localhost:3000/api`).

> ⚠️ CORS ба VITE_API_URL — холболтын хамгийн түгээмэл асуудлын эх булаг (Module 10-07). Эхлээд эдгээрийг шалга.

---

## 2. Auth урсгалыг холбох

### Register урсгал

```
1. Хэрэглэгч Register хуудсанд мэдээлэл оруулна
2. frontend → POST /api/auth/register (apiRequest)
3. backend: strict validation → Argon2id hash → user үүсгэх → JWT-г HttpOnly cookie-д тавих
4. frontend: safe user DTO-г AuthContext-д; token JavaScript-д харагдахгүй
5. navigate("/dashboard")
```

**Шалгах:** Register хийгээд:
- DB-д хэрэглэгч үүссэн үү? (Compass/Studio)
- Нууц үг hash хэлбэрээр үү? (Module 07-02)
- Network-ийн response-д `Set-Cookie` + `HttpOnly; SameSite=Lax` байна уу? (cookie утгыг JavaScript-аар уншихгүй)
- Dashboard руу шилжсэн үү?

### Login урсгал

```
1. Login хуудсанд имэйл/нууц үг
2. frontend → POST /api/auth/login
3. backend: хэрэглэгч олох → Argon2id verify → HttpOnly cookie
4. frontend: safe user тогтоох → navigate
```

**Шалгах:** буруу нууц үгээр → алдааны мессеж? Зөвөөр → dashboard?

---

## 3. Хамгаалагдсан өгөгдөл холбох

### Cookie автоматаар явах эсэхийг шалгах

`apiRequest` (Module 08-09) нь credentialed cookie ба mutation CSRF marker-ийг нэг газар тохируулна:

```jsx
credentials: "include",
headers: {
  ...(hasJsonBody && { "Content-Type": "application/json" }),
  ...(isMutation && { "X-CSRF-Protection": "1" }),
},
```

**Шалгах (DevTools → Network — Module 10-01):**
- `/api/tasks` хүсэлтэд Cookie header browser-аас явсан уу? (`HttpOnly` учраас token утгыг JS/console-оос хайхгүй.)
- POST/PATCH/DELETE-д `X-CSRF-Protection: 1`, зөв Origin байна уу?
- Backend 200 + даалгаврууд буцааж байна уу?
- Токенгүй бол 401 ирж байна уу?

### Task CRUD холбох

```
GET /api/tasks    → Dashboard даалгаврууд харуулна
POST /api/tasks   → Шинэ даалгавар нэмэх → жагсаалт шинэчлэх
PATCH /api/tasks/:id → Засах
DELETE /api/tasks/:id → Устгах → жагсаалтаас хасах
```

**Шалгах:** Даалгавар үүсгэх → жагсаалтад гарч ирэх → устгах → алга болох → **хуудас сэргээхэд (refresh) хэвээр** (DB-д хадгалагдсан).

---

## 4. Нэвтрэлтийг "санах" (persist)

Хуудас сэргээхэд (refresh) хэрэглэгч нэвтэрсэн хэвээр байх ёстой. Module 08-09-ийн AuthContext-ийн `useEffect`:

```jsx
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
```

**Шалгах:** Нэвтрээд, хуудас сэргээ (F5) → `/auth/me` 200 болж user сэргэсэн үү? Cookie хугацаа дууссан/хүчингүй бол 401 ба login UI гарна.

---

## 5. Нийтлэг холболтын асуудал ба шийдэл

### CORS алдаа

```
blocked by CORS policy
```
**Шийдэл:** backend exact frontend origin + `credentials: true`; frontend `credentials: "include"`; preflight-д CSRF header зөвшөөрсөн эсэхийг Network табаас тус тус шалга.

### 401 — cookie байхгүй/хүчингүй байна

**Шалга (Network таб):** login response `Set-Cookie`, request credentials, cookie-ийн domain/path/SameSite/Secure, JWT expiry/issuer/audience, backend current user lookup. JavaScript-аар HttpOnly cookie-г унших гэж бүү оролд.

### 404 — буруу URL

**Шалга:** `VITE_API_URL` зөв үү? Endpoint зам тааруулсан уу (`/api/tasks`)?

### Өгөгдөл харагдахгүй

**Шалга (Network):** хүсэлт явсан уу? Ямар status? Хариу юу? `res.body`-г шалга.

> 🔑 Холболтын алдааг таамгаар биш **Network таб**-аар салгаж шалга: preflight уу, бодит request үү, status, Origin, cookie flag, CSRF header, URL, response body аль нь зөрөв?

---

## 6. Бүх урсгалыг турших (end-to-end)

Бодит хэрэглэгч мэт бүх урсгалыг турш:

```
1. ✅ Бүртгүүлэх → амжилттай, dashboard руу
2. ✅ Гарах → login руу
3. ✅ Нэвтрэх → dashboard
4. ✅ Даалгавар үүсгэх → жагсаалтад гарна
5. ✅ Даалгавар засах → шинэчлэгдэнэ
6. ✅ Даалгавар устгах → алга болно
7. ✅ Хуудас сэргээх (F5) → нэвтэрсэн хэвээр, өгөгдөл хэвээр
8. ✅ Гарч, дахин нэвтрэхэд → ижил өгөгдөл
9. ✅ Өөр хэрэглэгчээр нэвтрэх → зөвхөн түүний даалгаврууд (ownership!)
```

> 🎉 Энэ бүгд ажиллавал local орчин дахь **feature-complete core flow** бэлэн. Одоо Module 11-06-ийн automated security/validation tests, coverage, accessibility, typecheck/build gate-ийг хааж байж capstone дуусна.

---

## 7. Жижиг сайжруулалт (UX)

Холбогдсоны дараа UX-ийг сайжруул (Module 08-08):
- Loading төлөв ("Уншиж байна...").
- Алдааны мессеж (тодорхой).
- Хоосон төлөв ("Даалгавар алга, нэмээрэй").
- Товч disabled (илгээх үед).
- Амжилтын мэдэгдэл.

---

## 📝 Дүгнэлт

- Холбохын өмнө: backend+frontend ажиллаж байна, **CORS**, **VITE_API_URL** шалга.
- **Auth урсгал:** register/login → HttpOnly cookie + safe user DTO → AuthContext → navigate.
- **Cookie/CSRF contract**-ийг Network табаар шалга; token-ийг React/localStorage-д хадгалахгүй.
- **Task CRUD** холбож, жагсаалт шинэчлэх; refresh-д хэвээр (DB).
- **Нэвтрэлт persist:** AuthContext useEffect-ээр credentialed `/auth/me` дуудаж cookie session-ээс user сэргээх.
- CORS, cookie, CSRF, URL-ийг **Network таб**-аар тус тус оношил.
- **End-to-end** бүх урсгалыг турш (ownership хүртэл).

---

## ✅ Даалгавар

1. CORS, VITE_API_URL зөв тохирсныг шалга.
2. Register урсгалыг бүрэн холбож, DB hash + response cookie flag шалга.
3. Login урсгал (зөв/буруу нууц үг) холбо.
4. Task CRUD-ийг бүрэн холбож, Network табаар cookie + CSRF marker явахыг шалга.
5. Нэвтрэлт persist (F5-д хэвээр) ажиллуул.
6. **End-to-end** бүх 9 урсгалыг турш (ownership хүртэл).
7. UX сайжруул (loading, алдаа, хоосон төлөв).

---

➡️ Дараагийн хичээл: [`06-testing-polish.md`](./06-testing-polish.md)
