# 04 — Frontend бүтээх

> Backend бэлэн боллоо. Одоо хэрэглэгчийн нүүр царай — React frontend-ийг бүтээнэ. Module 08-ийн бүх мэдлэгийг нэгтгэнэ.

## 🎯 Зорилго

- Frontend-ийг цэгцтэй бүтээх
- Хуудас, компонент, routing
- (Дараа Module 11-05-д backend-тэй холбоно)

> Энэ хичээлд UI бүтцийг бэлдэнэ. Backend-тэй бодит холболтыг Module 11-05-д хийнэ.

---

## 1. Frontend бүтэц

Module 08-09-ийн бүтцээр:

```
frontend/
├── src/
│   ├── api/
│   │   ├── client.ts       ← generic apiRequest (Module 09-06)
│   │   ├── auth.ts
│   │   └── tasks.ts
│   ├── context/
│   │   └── AuthContext.tsx ← (Module 08-07)
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── ProtectedRoute.tsx
│   │   ├── TaskList.tsx
│   │   └── TaskItem.tsx
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   └── Dashboard.tsx
│   ├── App.tsx
│   └── main.tsx
├── .env                    ← VITE_API_URL
└── ...
```

```bash
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install react-router-dom zod
```

`.env`:
```
VITE_API_URL=http://localhost:3000/api
```

---

## 2. Алхам 1 — Routing бэлдэх

Module 08-06-ийн Router-ээр хуудаснуудыг холбо:

```tsx
// App.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
```

> ✅ Эхлээд хоосон хуудаснуудаар routing ажиллаж байгааг шалга, дараа нь агуулга нэм.

---

## 3. Алхам 2 — API давхарга

Module 08-09-ийн `apiRequest`-ийг бэлд:

```typescript
// api/client.ts — unknown JSON-г Zod parser-аар шалгадаг generic apiRequest (Module 09-06)
// api/auth.ts — registerUser, loginUser, getMyProfile
// api/tasks.ts — getTasks, createTask, updateTask, deleteTask
```

```typescript
// api/client.ts
import { z } from "zod";

const BASE_URL = import.meta.env.VITE_API_URL ?? "/api";
const ErrorSchema = z.object({ error: z.string() }).passthrough();
type ApiOptions = Omit<RequestInit, "headers"> & { headers?: Record<string, string> };

async function send(endpoint: string, options: ApiOptions = {}) {
  const method = (options.method ?? "GET").toUpperCase();
  const isMutation = !["GET", "HEAD", "OPTIONS"].includes(method);
  const hasJsonBody = options.body !== undefined && !(options.body instanceof FormData);
  return fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    method,
    credentials: "include",
    headers: {
      ...(hasJsonBody && { "Content-Type": "application/json" }),
      ...(isMutation && { "X-CSRF-Protection": "1" }),
      ...options.headers,
    },
  });
}

async function assertOk(response: Response) {
  if (response.ok) return;
  const raw: unknown = await response.json().catch(() => null);
  const parsed = ErrorSchema.safeParse(raw);
  throw new Error(parsed.success ? parsed.data.error : `HTTP ${response.status}`);
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiOptions,
  schema: z.ZodType<T>
): Promise<T> {
  const response = await send(endpoint, options);
  await assertOk(response);
  if (response.status === 204) throw new Error("API response contract зөрлөө");
  const raw: unknown = await response.json();
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new Error("Серверийн хариуны бүтэц буруу");
  return parsed.data;
}

export async function apiRequestNoContent(endpoint: string, options: ApiOptions) {
  const response = await send(endpoint, options);
  await assertOk(response);
  if (response.status !== 204) throw new Error("API response contract зөрлөө");
}
```

```typescript
// api/tasks.ts
import { z } from "zod";
import { apiRequest, apiRequestNoContent } from "./client.js";

const TaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  status: z.enum(["todo", "in-progress", "done"]),
  priority: z.enum(["low", "medium", "high"]),
  dueDate: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
}).strict();

export type Task = z.infer<typeof TaskSchema>;
export type TaskInput = Pick<Task, "title"> & Partial<
  Pick<Task, "description" | "status" | "priority" | "dueDate">
>;

const TaskListSchema = z.object({
  data: z.array(TaskSchema),
  pagination: z.object({
    page: z.number().int().min(1),
    total: z.number().int().nonnegative(),
    totalPages: z.number().int().nonnegative(),
  }).strict(),
}).strict();

export const getTasks = (options: RequestInit = {}) =>
  apiRequest("/tasks", options, TaskListSchema);
export const createTask = (data: TaskInput) =>
  apiRequest("/tasks", { method: "POST", body: JSON.stringify(data) }, TaskSchema);
export const updateTask = (id: string, data: Partial<TaskInput>) =>
  apiRequest(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(data) }, TaskSchema);
export const deleteTask = (id: string) =>
  apiRequestNoContent(`/tasks/${id}`, { method: "DELETE" });
```

> `apiRequest(endpoint, options, schema)` нь `response.json()`-ийг `unknown` авч schema.parse хийсний дараа type-ийг infer хийнэ; `apiRequestNoContent` 204-г тусад нь зохицуулна. `as T` гэж сохроор итгэхгүй. API DTO нь backend-ийн `toTaskDto`-той яг таарна.

---

## 4. Алхам 3 — AuthContext

Module 08-07/09-ийн AuthContext (login, logout, user сэргээх):

```tsx
// context/AuthContext.tsx (Module 08-09)
```

App-ийг боож өгөх:
```tsx
// main.tsx
<AuthProvider>
  <App />
</AuthProvider>
```

---

## 5. Алхам 4 — Auth хуудаснууд

### Register, Login (Module 08-08, 08-09)

```tsx
// pages/Login.tsx — controlled form + useAuth().login + navigate (Module 08-09)
// pages/Register.tsx — ижил, registerUser
```

Гол цэгүүд (Module 08-08):
- Controlled form (`value` + `onChange`).
- Validation (хоосон талбар).
- Backend алдаа харуулах (`serverError`).
- Амжилттай → `navigate("/dashboard")`.

---

## 6. Алхам 5 — ProtectedRoute + Navbar

```tsx
// components/ProtectedRoute.tsx (Module 08-09)
import type { PropsWithChildren } from "react";

function ProtectedRoute({ children }: PropsWithChildren) {
  const { user, loading } = useAuth();
  if (loading) return <p>Уншиж байна...</p>;
  if (!user) return <Navigate to="/login" />;
  return children;
}
```

```tsx
// App.tsx-д Dashboard-ийг хамгаалах
<Route path="/dashboard" element={
  <ProtectedRoute><Dashboard /></ProtectedRoute>
} />
```

```tsx
// components/Navbar.tsx — нэвтэрсэн эсэхээс хамаарна (Module 08-07)
function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav>
      <Link to="/">Нүүр</Link>
      {user ? (
        <>
          <Link to="/dashboard">Даалгаврууд</Link>
          <span>{user.name}</span>
          <button onClick={logout}>Гарах</button>
        </>
      ) : (
        <Link to="/login">Нэвтрэх</Link>
      )}
    </nav>
  );
}
```

---

## 7. Алхам 6 — Task UI компонентууд

### Dashboard — даалгаврын жагсаалт (Module 08-05)

```tsx
// pages/Dashboard.tsx
import { useState, useEffect } from "react";
import { getTasks, createTask, deleteTask, type Task } from "../api/tasks.js";

function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getTasks({ signal: controller.signal })
      .then((response) => setTasks(response.data))
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err instanceof Error ? err.message : "Даалгавар татаж чадсангүй");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  async function handleCreate(title: string) {
    try {
      const newTask = await createTask({ title });
      setTasks((current) => [newTask, ...current]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Даалгавар үүсгэж чадсангүй");
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteTask(id);
      setTasks((current) => current.filter((task) => task.id !== id));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Даалгавар устгаж чадсангүй");
    }
  }

  if (loading) return <p>Уншиж байна...</p>;
  if (error) return <p role="alert">{error}</p>;

  return (
    <div>
      <h1>Миний даалгаврууд</h1>
      <TaskForm onCreate={handleCreate} />
      <TaskList tasks={tasks} onDelete={handleDelete} />
    </div>
  );
}
```

### TaskList, TaskItem (Module 08-01 — map, props)

```tsx
// components/TaskList.tsx
import type { Task } from "../api/tasks.js";

type TaskListProps = { tasks: Task[]; onDelete: (id: string) => Promise<void> };

function TaskList({ tasks, onDelete }: TaskListProps) {
  if (tasks.length === 0) return <p>Даалгавар алга</p>;
  return (
    <ul>
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onDelete={onDelete} />
      ))}
    </ul>
  );
}

// components/TaskItem.tsx
type TaskItemProps = { task: Task; onDelete: (id: string) => Promise<void> };

function TaskItem({ task, onDelete }: TaskItemProps) {
  return (
    <li>
      <span>{task.title}</span>
      <span>{task.status}</span>
      <button onClick={() => void onDelete(task.id)}>Устгах</button>
    </li>
  );
}
```

---

## 8. Frontend шалгах жагсаалт

- ✅ Routing ажиллаж байна уу (хуудас хооронд шилжих).
- ✅ Register/Login хуудас харагдаж байна уу.
- ✅ ProtectedRoute нэвтрээгүйг login руу шилжүүлж байна уу.
- ✅ Navbar нэвтэрсэн эсэхээс хамаарч өөрчлөгдөж байна уу.
- ✅ Dashboard даалгавар харуулж байна уу.
- ✅ Task үүсгэх/устгах UI ажиллаж байна уу.

> Энэ хичээлд UI бүтэц бэлэн боллоо. **Module 11-05-д backend-тэй бодитоор холбож**, бүх урсгалыг ажиллуулна.

---

## 📝 Дүгнэлт

- Frontend-ийг **цэгцтэй бүтцээр** (api, context, components, pages — Module 08-09).
- Дараалал: routing → API давхарга → AuthContext → auth хуудас → ProtectedRoute/Navbar → Task UI.
- **API давхарга** (`apiRequest`, `tasks.ts`) — дуудлага, runtime response schema-г төвлөрүүл.
- **AuthContext** — login/logout, user сэргээх (Module 08-07/09).
- **Dashboard** — getTasks (useEffect), create/delete (state шинэчлэх — Module 08-05).
- **TaskList/TaskItem** — map, props (Module 08-01).
- UI бэлэн → Module 11-05-д холбоно.

---

## ✅ Даалгавар

1. Frontend бүтэц бэлд (Vite, Router, хавтаснууд, .env).
2. Routing тохируул (хоосон хуудаснуудаар эхэл).
3. Runtime schema-тай API давхарга (`client.ts`, `auth.ts`, `tasks.ts`) бич.
4. AuthContext бичиж, App-ийг боо.
5. Login/Register хуудас (controlled form, validation).
6. ProtectedRoute + Navbar (нэвтэрсэн эсэхээс хамаарах).
7. Dashboard + TaskList + TaskItem + TaskForm бич.
8. Frontend шалгах жагсаалтаар турш.

---

➡️ Дараагийн хичээл: [`05-integration.md`](./05-integration.md)
