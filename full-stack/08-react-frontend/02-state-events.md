# 02 — useState, эвент, controlled forms

> Props бол "дээрээс ирэх" өгөгдөл. **State** бол component-ийн "өөрийн санах ой" — өөрчлөгдөж, UI-г шинэчилдэг. Энэ бол React-ийн интерактив байдлын зүрх.

## 🎯 Зорилго

- State гэж юу вэ, useState ашиглах
- Эвент зохицуулах (onClick, onChange)
- Controlled form бүтээх

---

## 1. State гэж юу вэ?

**State** бол component-ийн дотоод, **өөрчлөгдөж болох** өгөгдөл. State өөрчлөгдөхөд React тэр component-ийг **автоматаар дахин render** хийж, UI-г шинэчилнэ.

**Props vs State:**
| | Props | State |
|--|-------|-------|
| Хаанаас | Эцгээс ирнэ | Component дотор |
| Өөрчлөх | Болохгүй (read-only) | Болно (setState-ээр) |
| Зорилго | Өгөгдөл дамжуулах | Өөрчлөгдөх өгөгдөл |

---

## 2. useState — state ашиглах

`useState` бол React **hook** — component-д state нэмнэ:

```jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);  // эхлэл утга 0

  return (
    <div>
      <p>Тоо: {count}</p>
      <button onClick={() => setCount(count + 1)}>Нэмэх</button>
    </div>
  );
}
```

Задлая:
- `useState(0)` — эхлэл утга `0`-той state үүсгэнэ.
- `[count, setCount]` — destructuring (Module 01-06): `count` нь утга, `setCount` нь түүнийг өөрчлөх функц.
- `setCount(count + 1)` — state-ийг шинэчилнэ → React дахин render хийнэ → шинэ `count` харагдана.

> 🔑 **Чухал:** State-ийг **шууд бүү өөрчил** (`count = count + 1` ❌). Үргэлж **setter** ашигла (`setCount(...)` ✅). Зөвхөн setter л React-д "дахин render хий" гэж хэлдэг.

---

## 3. Эвент зохицуулах

React-д эвентийг camelCase атрибутаар, функц өгч зохицуулна:

```jsx
function Button() {
  function handleClick() {
    console.log("Дарагдлаа!");
  }

  return <button onClick={handleClick}>Дар</button>;
}
```

Нийтлэг эвентүүд:
- `onClick` — товч дарах.
- `onChange` — input өөрчлөгдөх.
- `onSubmit` — form илгээх.
- `onMouseEnter`, `onKeyDown` гэх мэт.

> ⚠️ `onClick={handleClick}` (функцийг **дамжуулна**), `onClick={handleClick()}` биш (энэ нь шууд дуудна — буруу). Аргумент хэрэгтэй бол: `onClick={() => handleClick(id)}`.

---

## 4. Олон төрлийн state

```jsx
function Form() {
  const [name, setName] = useState("");        // string
  const [age, setAge] = useState(0);           // number
  const [isActive, setIsActive] = useState(false);  // boolean
  const [items, setItems] = useState([]);      // array
  const [user, setUser] = useState({ name: "", email: "" });  // object
}
```

### Объект/массив state шинэчлэх (Module 01-04 reference!)

State объект/массивыг шинэчлэхэд **шинэ хуулбар** үүсгэх ёстой (Module 01-04, 01-06-ийн spread):

```jsx
const [user, setUser] = useState({ name: "Bat", age: 25 });

// ❌ Буруу — шууд өөрчилсөн (React мэдэхгүй)
user.age = 26;
setUser(user);

// ✅ Зөв — шинэ объект (spread)
setUser({ ...user, age: 26 });
```

```jsx
const [items, setItems] = useState([1, 2, 3]);

// ✅ Массивт нэмэх — шинэ массив
setItems([...items, 4]);

// ✅ Массиваас хасах — filter
setItems(items.filter((item) => item !== 2));
```

> 🔑 Module 01-04-ийн "reference vs value" энд маш чухал болж байна! React нь reference өөрчлөгдсөн эсэхээр шинэчлэлтийг мэддэг. Тиймээс **шинэ** объект/массив үүсгэх ёстой.

---

## 5. Controlled form — input-ийг state-тэй холбох

React-д form input-ийг **state-ээр удирддаг** (controlled component). Input-ийн утга нь state, өөрчлөлт нь setter:

```jsx
function NameForm() {
  const [name, setName] = useState("");

  return (
    <div>
      <input
        type="text"
        value={name}                          // утга = state
        onChange={(e) => setName(e.target.value)}  // өөрчлөлт → state
      />
      <p>Сайн уу, {name}</p>
    </div>
  );
}
```

Хэрхэн ажилладаг вэ?
- `value={name}` — input-ийн утга state-ээс ирнэ.
- `onChange` — хэрэглэгч бичих болгонд `e.target.value` (бичсэн утга)-аар state шинэчилнэ.
- State өөрчлөгдөх → дахин render → input шинэ утгыг харуулна.

> `e.target.value` — эвентийн объектоос (`e`) input-ийн одоогийн утгыг авна.

---

## 6. Олон талбартай form

Талбар бүрд тусдаа state, эсвэл нэг объект:

```jsx
function SignupForm() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();  // хуудас дахин ачаалахаас сэргийлэх
    await registerUser(form); // password-ийг console/log-д бичихгүй
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="signup-name">Нэр</label>
      <input id="signup-name" name="name" autoComplete="name" value={form.name} onChange={handleChange} />

      <label htmlFor="signup-email">Имэйл</label>
      <input id="signup-email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} />

      <label htmlFor="signup-password">Нууц үг</label>
      <input id="signup-password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={handleChange} />
      <button type="submit">Бүртгүүлэх</button>
    </form>
  );
}
```

**Гол санаанууд:**
- Нэг `handleChange` бүх input-д ажиллана (`name` атрибутаар ялгана).
- `[name]: value` — computed property (Module 01-06): динамик түлхүүр.
- `e.preventDefault()` — form илгээхэд хуудас дахин ачаалахаас сэргийлнэ (заавал!).

> Энэ form загвар нь Module 07-ийн auth (register/login)-тай холбогдоно — энэ өгөгдлийг backend рүү илгээнэ (Module 08-05).

---

## 📝 Дүгнэлт

- **State** — component-ийн өөрчлөгдөх дотоод өгөгдөл. Өөрчлөгдөхөд UI шинэчлэгдэнэ.
- **`useState(эхлэл)`** → `[утга, setter]`. **Setter-ээр** л өөрчил (шууд биш).
- **Эвент:** `onClick`, `onChange` — функц **дамжуул** (дуудахгүй).
- Объект/массив state-ийг **spread**-ээр шинэ хуулбар үүсгэж шинэчил (Module 01-04 reference).
- **Controlled form:** `value={state}` + `onChange={setter}`.
- Олон талбар: computed key `[name]: value`, `e.preventDefault()`.

---

## ✅ Дасгал

1. `Counter` component бич — нэмэх, хасах, тэглэх товчтой.
2. Текст input-ийг controlled-ээр бичиж, бичсэнийг доор нь шууд харуул.
3. `useState`-ээр boolean toggle хий (харуулах/нуух товч).
4. Массив state-д товч дарахад элемент **нэмэх** (spread ашигла).
5. Массиваас элемент **устгах** (filter ашигла).
6. Олон талбартай (name, email, password) signup form бич — нэг `handleChange`, submit дээр API function дууд; password-ийг log хийхгүй.

---

➡️ Дараагийн хичээл: [`03-useeffect.md`](./03-useeffect.md)
