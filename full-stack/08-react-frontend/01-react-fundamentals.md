# 01 — React суурь: Component, JSX, props

> React-ийн үндсэн ойлголтуудыг бат болгоё. Чи эдгээрийг мэддэг байж магадгүй ч, гүн ойлгох нь дараагийн нарийн сэдвүүдийн суурь.

## 🎯 Зорилго

- React гэж юу вэ, яагаад хэрэглэдэг
- Component, JSX-ийг ойлгох
- Props-аар өгөгдөл дамжуулах
- Render хэрхэн ажилладаг

---

## 1. React гэж юу вэ?

**React** бол хэрэглэгчийн интерфейс (UI) бүтээх JavaScript сан. Facebook хийсэн, өнөөдрийн хамгийн түгээмэл frontend хэрэгсэл.

**Гол санаанууд:**
- 🧩 **Component-based** — UI-г жижиг, дахин ашиглагдах хэсгүүдэд (component) хуваана.
- 🔄 **Declarative** — "UI ийм харагдах ёстой" гэж тунхаглана, React DOM-ийг автоматаар шинэчилнэ.
- ⚡ **Reactive** — өгөгдөл (state) өөрчлөгдөхөд UI автоматаар шинэчлэгдэнэ.

> Module 00-01-ийг сана: React бол frontend сан, browser дотор ажиллаж, backend API-аас өгөгдөл авч харуулна (MERN загвар).

---

## 2. Төсөл эхлүүлэх — Vite

Орчин үед React төслийг **Vite**-ээр эхлүүлдэг (хурдан, орчин үеийн):

```bash
npm create vite@latest my-app -- --template react
cd my-app
npm install
npm run dev
```

`http://localhost:5173` дээр апп ажиллана.

> Хуучин `create-react-app` удаан тул орчин үед **Vite** зөвлөдөг. Бүтэц: `src/` дотор component-ууд, `src/main.jsx` эхлэх цэг.

---

## 3. Component — UI-ийн барилгын тоосго

**Component** бол UI-ийн дахин ашиглагдах хэсэг. React-д component бол JSX буцаадаг **функц**:

```jsx
function Welcome() {
  return <h1>Сайн уу, React!</h1>;
}

export default Welcome;
```

Ашиглах — HTML таг шиг:

```jsx
function App() {
  return (
    <div>
      <Welcome />
      <Welcome />
    </div>
  );
}
```

**Дүрмүүд:**
- Component нэр **том үсгээр** эхэлнэ (`Welcome`, `App`) — энэ нь HTML таг-аас ялгана.
- JSX буцаана.
- Дахин ашиглагдана (`<Welcome />`-г олон удаа).

---

## 4. JSX — JavaScript дотор HTML

**JSX** нь JavaScript дотор HTML шиг бичих синтакс. Browser шууд ойлгохгүй тул Vite/Babel нь JavaScript болгон хувиргадаг.

```jsx
const element = <h1>Сайн уу</h1>;
```

### JSX дотор JavaScript — `{}`

Буржгар хаалт `{}` дотор JavaScript илэрхийлэл бичнэ:

```jsx
function Greeting() {
  const name = "Bat";
  const age = 25;
  return (
    <div>
      <h1>Сайн уу, {name}!</h1>
      <p>Чи {age} настай</p>
      <p>Ирэх жил {age + 1} болно</p>
    </div>
  );
}
```

### JSX дүрмүүд (анхаарах)

```jsx
// 1. Нэг үндэс элемент буцаах (эсвэл <>...</> fragment)
return (
  <>
    <h1>Гарчиг</h1>
    <p>Текст</p>
  </>
);

// 2. class биш className (class бол JS түлхүүр үг)
<div className="container">

// 3. Таг хаах ёстой
<img src="..." />
<br />

// 4. camelCase атрибут
<button onClick={...}>  // onclick биш onClick
```

---

## 5. Props — component-д өгөгдөл дамжуулах

**Props** (properties) нь эцэг component-оос хүүхдэд **өгөгдөл дамжуулах** арга. HTML атрибут шиг харагдана:

```jsx
// Хүлээн авах component
function Greeting(props) {
  return <h1>Сайн уу, {props.name}!</h1>;
}

// Дамжуулах
function App() {
  return (
    <div>
      <Greeting name="Bat" />
      <Greeting name="Saraa" />
    </div>
  );
}
```

`<Greeting name="Bat" />` нь `props.name = "Bat"` болж дамжина.

### Props-ийг destructure хийх (түгээмэл)

Module 01-06-ийн destructuring энд:

```jsx
function Greeting({ name, age }) {
  return <p>{name}, {age} настай</p>;
}

<Greeting name="Bat" age={25} />
```

> 💡 Текст props-ийг `name="Bat"` (хашилттай), бусад төрлийг `age={25}` (хаалттай) дамжуулна.

### Props бол өөрчлөгдөшгүй (read-only)

Component нь өөрт ирсэн props-ийг **өөрчилж болохгүй** — зөвхөн уншина. Өгөгдөл "дээрээс доош" (эцгээс хүүхдэд) урсдаг (one-way data flow).

---

## 6. Жагсаалт render хийх — `map`

Module 01-05-ийн `map` энд маш чухал болно. Массивыг JSX элемент болгож хувиргана:

```jsx
function UserList() {
  const users = ["Bat", "Saraa", "Dorj"];

  return (
    <ul>
      {users.map((user) => (
        <li key={user}>{user}</li>
      ))}
    </ul>
  );
}
```

> ⚠️ **`key` prop заавал хэрэгтэй** — React элемент бүрийг ялгахад ашиглана. Давтагдашгүй утга (ихэвчлэн `id`) өг. Үгүй бол анхааруулга гарч, алдаа үүсч болзошгүй.

Объектын массив:

```jsx
const users = [
  { id: 1, name: "Bat" },
  { id: 2, name: "Saraa" },
];

return (
  <ul>
    {users.map((user) => (
      <li key={user.id}>{user.name}</li>
    ))}
  </ul>
);
```

---

## 7. Нөхцөлт render

JSX дотор нөхцлөөр харуулах (Module 01-02-ийн ternary):

```jsx
function Status({ isLoggedIn }) {
  return (
    <div>
      {isLoggedIn ? <p>Тавтай морил!</p> : <p>Нэвтэрнэ үү</p>}
    </div>
  );
}

// && оператор (зөвхөн үнэн үед харуулах)
function Notification({ count }) {
  return (
    <div>
      {count > 0 && <p>{count} шинэ мэдэгдэл</p>}
    </div>
  );
}
```

---

## 📝 Дүгнэлт

- **React** — component-based, declarative UI сан (browser-т, MERN-ийн frontend).
- **Vite**-ээр төсөл эхлүүлнэ.
- **Component** — JSX буцаадаг функц (том үсгээр эхэлнэ, дахин ашиглагдана).
- **JSX** — JS дотор HTML. `{}`-д JavaScript. `className`, camelCase, таг хаах.
- **Props** — эцгээс хүүхдэд өгөгдөл (read-only, one-way). Destructure хийнэ.
- **`map`**-аар жагсаалт render (**`key` заавал**).
- Нөхцөлт render: ternary `? :`, `&&`.

---

## ✅ Дасгал

1. Vite-ээр React төсөл үүсгэж ажиллуул.
2. `Greeting` component үүсгэж, `name` prop-оор хэд хэдэн удаа ашигла.
3. `UserCard` component бич — `name`, `email`, `age` props-ийг destructure-аар авч харуул.
4. Объектын массивыг (`products`) `map`-аар жагсаалт болгон render хий (`key`-тэй).
5. Нөхцөлт render: `isAvailable` prop-оор "Нөөцтэй"/"Дууссан" харуул (ternary).
6. `count > 0` үед л мэдэгдэл харуулах `&&` ашигла.

---

➡️ Дараагийн хичээл: [`02-state-events.md`](./02-state-events.md)
