# 08 — Маягт, validation, UX

> Form бол хэрэглэгчтэй харьцах гол хэрэгсэл (нэвтрэх, бүртгүүлэх, өгөгдөл оруулах). Сайн form нь зөв validation, тодорхой алдаа, тав тухтай UX-тэй байна.

## 🎯 Зорилго

- Controlled form-ийг гүнзгийрүүлэх
- Frontend validation
- Алдаа харуулах, UX сайжруулах
- react-hook-form танилцуулга

---

## 1. Сэргээлт — controlled form

Module 08-02-ийн controlled form-ийг сана:

```jsx
function LoginForm() {
  const [form, setForm] = useState({ email: "", password: "" });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    await loginUser(form); // password-ийг log хийхгүй
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="login-email">Имэйл</label>
      <input
        id="login-email"
        name="email"
        type="email"
        autoComplete="email"
        value={form.email}
        onChange={handleChange}
      />

      <label htmlFor="login-password">Нууц үг</label>
      <input
        id="login-password"
        name="password"
        type="password"
        autoComplete="current-password"
        value={form.password}
        onChange={handleChange}
      />
      <button type="submit">Нэвтрэх</button>
    </form>
  );
}
```

Одоо энд **validation** ба **UX** нэмье.

---

## 2. Frontend validation

> ⚠️ Сэргээлт (Module 04-06): frontend validation бол зөвхөн **UX**-ийн төлөө. **Жинхэнэ хамгаалалт backend-д** байх ёстой. Frontend нь хэрэглэгчид хурдан санал хүсэлт өгөх зорилготой.

```jsx
function SignupForm() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  function validate() {
    const newErrors = {};

    if (!form.email) {
      newErrors.email = "Имэйл шаардлагатай";
    } else if (!form.email.includes("@")) {
      newErrors.email = "Зөв имэйл оруулна уу";
    }

    if (!form.password) {
      newErrors.password = "Нууц үг шаардлагатай";
    } else if (form.password.length < 15) {
      newErrors.password = "Нууц үг дор хаяж 15 тэмдэгт";
    } else if (form.password.length > 128) {
      newErrors.password = "Нууц үг 128 тэмдэгтээс урт байж болохгүй";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;  // алдаагүй бол true
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (validate()) {
      await registerUser(form); // password-ийг log хийхгүй
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="signup-email">Имэйл</label>
      <input
        id="signup-email"
        name="email"
        type="email"
        autoComplete="email"
        value={form.email}
        aria-invalid={Boolean(errors.email)}
        aria-describedby={errors.email ? "signup-email-error" : undefined}
        onChange={(e) => setForm((current) => ({ ...current, email: e.target.value }))}
      />
      {errors.email && <p id="signup-email-error">{errors.email}</p>}

      <label htmlFor="signup-password">Нууц үг</label>
      <input
        id="signup-password"
        name="password"
        type="password"
        autoComplete="new-password"
        value={form.password}
        aria-invalid={Boolean(errors.password)}
        aria-describedby={errors.password ? "signup-password-error" : undefined}
        onChange={(e) => setForm((current) => ({ ...current, password: e.target.value }))}
      />
      {errors.password && <p id="signup-password-error">{errors.password}</p>}

      <button type="submit">Бүртгүүлэх</button>
    </form>
  );
}
```

**Гол санаанууд:**
- `errors` state — талбар бүрийн алдааг хадгална.
- `validate()` — шалгаад, алдаатай бол `errors`-д бичнэ.
- `{errors.email && <p>...}` — алдаа байвал л харуулна (Module 08-01).

---

## 3. UX сайжруулах

### Илгээх үед товч идэвхгүй

```jsx
const [submitting, setSubmitting] = useState(false);

<button disabled={submitting}>
  {submitting ? "Илгээж байна..." : "Бүртгүүлэх"}
</button>
```

### Backend алдааг харуулах

```jsx
const [serverError, setServerError] = useState("");

async function handleSubmit(e) {
  e.preventDefault();
  if (!validate()) return;

  setSubmitting(true);
  setServerError("");
  try {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Protection": "1",
      },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "Алдаа гарлаа");
    }
    // амжилттай — шилжих (Module 08-06)
  } catch (err) {
    setServerError(err instanceof Error ? err.message : "Алдаа гарлаа");
  } finally {
    setSubmitting(false);
  }
}

// JSX-д:
{serverError && <p role="alert">{serverError}</p>}
```

> 🔑 Backend-ээс ирэх алдаа (жнь: "имэйл бүртгэлтэй" — Module 07-04-ийн 409) -г хэрэглэгчид харуулна. Frontend + backend validation хослоно.

---

## 4. Сайн form UX-ийн зарчмууд

- ✅ **Тодорхой алдаа** — "Алдаа" биш, "Нууц үг дор хаяж 15 тэмдэгт".
- ✅ **Label ба accessibility** — `label`, `aria-invalid`, `aria-describedby`, `role="alert"` ашигла.
- ✅ **Password-ийг log хийхгүй** — DevTools, monitoring, shared log-д нууц үлдээхгүй.
- ✅ **Алдааг талбарын хажууд** харуул (хаана буруудсан нь тодорхой).
- ✅ **Илгээх үед товч идэвхгүй** (давхар илгээхээс сэргийлэх).
- ✅ **Loading төлөв** ("Илгээж байна...").
- ✅ **Амжилтын хариу** (мессеж эсвэл шилжих).
- ✅ **Backend алдааг харуулах**.
- ⚠️ Хэт эрт validate хийхгүй (хэрэглэгч бичиж дуусаагүй байхад улаан болгох нь ээдрээтэй) — submit эсвэл blur дээр илүү тохиромжтой.

---

## 5. react-hook-form — мэргэжлийн арга

Гараар validation олон болоход төвөгтэй. **react-hook-form** нь form-ийг хялбар, гүйцэтгэлтэй болгоно:

```bash
npm install react-hook-form
```

```jsx
import { useForm } from "react-hook-form";

function SignupForm() {
  const { register, handleSubmit, formState: { errors } } = useForm();

  async function onSubmit(data) {
    await registerUser(data); // password-ийг log хийхгүй
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label htmlFor="rhf-email">Имэйл</label>
      <input
        id="rhf-email"
        type="email"
        autoComplete="email"
        aria-invalid={Boolean(errors.email)}
        aria-describedby={errors.email ? "rhf-email-error" : undefined}
        {...register("email", {
          required: "Имэйл шаардлагатай",
          pattern: { value: /\S+@\S+/, message: "Зөв имэйл оруулна уу" },
        })}
      />
      {errors.email && <p id="rhf-email-error">{errors.email.message}</p>}

      <label htmlFor="rhf-password">Нууц үг</label>
      <input
        id="rhf-password"
        type="password"
        autoComplete="new-password"
        aria-invalid={Boolean(errors.password)}
        aria-describedby={errors.password ? "rhf-password-error" : undefined}
        {...register("password", {
          required: "Нууц үг шаардлагатай",
          minLength: { value: 15, message: "Дор хаяж 15 тэмдэгт" },
          maxLength: { value: 128, message: "128 тэмдэгтээс урт байж болохгүй" },
        })}
      />
      {errors.password && <p id="rhf-password-error">{errors.password.message}</p>}

      <button type="submit">Бүртгүүлэх</button>
    </form>
  );
}
```

**Давуу тал:** бага код, автомат validation, гүйцэтгэл сайн (бага render). Zod-той хослуулж болно (Module 04-06).

> 💡 Бодит төслүүдэд react-hook-form маш түгээмэл. Эхлээд **гараар** form/validation хийж, доор юу болж байгааг ойлго. Дараа нь react-hook-form-оор хялбарчил.

---

## 📝 Дүгнэлт

- Controlled form (Module 08-02) дээр **validation + UX** нэмнэ.
- Frontend validation = зөвхөн UX; **жинхэнэ хамгаалалт backend-д** (Module 04-06).
- `errors` state-д талбар бүрийн алдаа; хажууд нь харуул (`{errors.x && ...}`).
- UX: тодорхой алдаа, `disabled` товч, loading, амжилтын хариу, **backend алдаа харуулах**.
- **react-hook-form** — мэргэжлийн арга (`register`, `handleSubmit`, бага код).
- Эхлээд гараар ойлго, дараа нь сан ашигла.

---

## ✅ Дасгал

1. Бүртгэлийн form бич — email, password validation-тай (гараар).
2. Алдааг талбар бүрийн хажууд улаанаар харуул.
3. `submitting` state-ээр илгээх үед товчийг идэвхгүй болго.
4. Backend алдаа (`serverError`)-ийг харуулах хэсэг нэм.
5. (Сонголт) react-hook-form суулгаж, дээрхийг түүгээр дахин бич.
6. Бод: яагаад frontend validation байхад backend validation хэрэгтэй хэвээр байна вэ?

---

➡️ Дараагийн хичээл: [`09-connect-frontend-backend.md`](./09-connect-frontend-backend.md)
