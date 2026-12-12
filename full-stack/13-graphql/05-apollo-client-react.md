# 05 — Apollo Client (React frontend)

> GraphQL серверийг React-тай холбоё. Apollo Client нь query, mutation, кэшлэлтийг хялбар болгож, Module 08-ийн React-д GraphQL авчирна.

## 🎯 Зорилго

- Apollo Client тохируулах
- `useQuery`-ээр өгөгдөл татах
- `useMutation`-ээр өгөгдөл өөрчлөх
- Кэш, loading/error

---

## 1. Apollo Client гэж юу вэ?

**Apollo Client** бол React-д GraphQL ашиглах сан. Энэ нь:
- Query/mutation илгээх.
- **Автомат кэш** (Module 08-05-ийн React Query-тэй төстэй).
- Loading, error төлөв удирдах.
- React hook (`useQuery`, `useMutation`) өгөх.

> Module 08-05-д REST-д `fetch` + useEffect + loading/error гараар хийсэн. Apollo нь GraphQL-д үүнийг автоматжуулна.

---

## 2. Тохиргоо

```bash
npm install @apollo/client graphql rxjs
```

```jsx
// main.jsx
import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";

const httpLink = new HttpLink({
  uri: import.meta.env.VITE_GRAPHQL_URL,
  credentials: "include",
  headers: { "X-CSRF-Protection": "1" },
});

const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),          // автомат кэш
});

// App-ийг ApolloProvider-ээр боох (Module 08-07-ийн Provider шиг)
root.render(
  <ApolloProvider client={client}>
    <App />
  </ApolloProvider>
);
```

- `ApolloClient` — серверийн хаяг + кэш.
- `ApolloProvider` — App-ийг боож, бүх component-д client хүргэнэ (Context — Module 08-07).

> Энэ нь **Apollo Client 4** import layout: core/client/cache/link нь `@apollo/client`, React provider/hooks нь `@apollo/client/react`-аас. `rxjs` нь peer dependency. HttpOnly cookie-г JS уншихгүй; `credentials` + CSRF marker GraphQL request бүрд явна.

---

## 3. `useQuery` — өгөгдөл татах

```jsx
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";

// Query тодорхойлох
const GET_USERS = gql`
  query GetUsers {
    users {
      id
      name
      email
    }
  }
`;

function UserList() {
  const { loading, error, data } = useQuery(GET_USERS);

  if (loading) return <p>Уншиж байна...</p>;
  if (error) return <p role="alert">Алдаа: {error.message}</p>;

  const users = data?.users ?? [];
  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

**Гол санаанууд:**
- `gql\`...\`` — GraphQL query-г бичих (Module 13-02-ийн query).
- `useQuery(GET_USERS)` → `{ loading, error, data }` (Module 08-05-ийн 3 төлөв, гэхдээ **автомат**!).
- `data.users` — серверийн хариу.

> 🔑 Module 08-05-д loading/error/data-г гараар (`useState` + `useEffect` + `try/catch`) хийж байсан. Apollo нь нэг `useQuery`-д **бүгдийг автомат** өгнө. Энэ бол GraphQL client-ийн том давуу тал.

---

## 4. Хувьсагчтай query (аргумент)

```jsx
const GET_USER = gql`
  query GetUser($id: ID!) {
    user(id: $id) {
      name
      email
    }
  }
`;

function UserDetail({ userId }) {
  const { loading, error, data } = useQuery(GET_USER, {
    variables: { id: userId },   // аргумент дамжуулах
  });

  if (loading) return <p>Уншиж байна...</p>;
  if (error) return <p role="alert">{error.message}</p>;
  if (!data?.user) return <p>Хэрэглэгч олдсонгүй</p>;
  return <h1>{data.user.name}</h1>;
}
```

`$id: ID!` — query хувьсагч. `variables: { id }`-аар утга дамжуулна (Module 13-03-ийн `args`).

---

## 5. `useMutation` — өгөгдөл өөрчлөх

```jsx
import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";

const CREATE_USER = gql`
  mutation CreateUser($name: String!, $email: String!) {
    createUser(name: $name, email: $email) {
      id
      name
      email
    }
  }
`;

function CreateUserForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [createUser, { loading, error }] = useMutation(CREATE_USER);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError("");
    try {
      const result = await createUser({ variables: { name, email } });
      if (!result.data?.createUser) {
        throw new Error("Сервер хэрэглэгчийн өгөгдөл буцаасангүй");
      }
      setName("");
      setEmail("");
    } catch (cause) {
      // Rejection-ийг залгихгүй; stable server message эсвэл generic fallback харуулна.
      setSubmitError(cause instanceof Error ? cause.message : "Хэрэглэгч үүсгэж чадсангүй");
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="name">Нэр</label>
      <input id="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
      <label htmlFor="email">Имэйл</label>
      <input
        id="email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        maxLength={254}
      />
      <button type="submit" disabled={loading}>Үүсгэх</button>
      {(submitError || error) && (
        <p role="alert">Алдаа: {submitError || error?.message}</p>
      )}
    </form>
  );
}
```

- `useMutation(CREATE_USER)` → `[мутацийн функц, { loading, error }]`.
- `createUser({ variables })` — дуудаж mutation хийнэ (Module 08-02-ийн controlled form-тай хослоно).

---

## 6. Кэш шинэчлэх (mutation дараа)

Mutation хийсний дараа жагсаалтыг шинэчлэх хэрэгтэй. Apollo хэд хэдэн арга өгдөг:

```jsx
// Арга 1: refetch (хамгийн энгийн)
const [createUser] = useMutation(CREATE_USER, {
  refetchQueries: [{ query: GET_USERS }],   // mutation дараа дахин татах
});

// Арга 2: кэш гараар шинэчлэх (хурдан, дэвшилтэт)
const [createUser] = useMutation(CREATE_USER, {
  update(cache, { data }) {
    const createdUser = data?.createUser;
    if (!createdUser) return;
    const existing = cache.readQuery({ query: GET_USERS });
    const users = existing?.users ?? [];
    cache.writeQuery({
      query: GET_USERS,
      data: { users: [...users, createdUser] },
    });
  },
});
```

> Module 08-05-ийн "refetch vs локал шинэчлэх"-тэй ижил санаа. `refetchQueries` энгийн, `update` хурдан. Эхэндээ `refetchQueries` ашиглахад хангалттай.

---

## 7. HttpOnly cookie auth (Module 07)

Protected query/mutation-д JWT-г React уншихгүй. Section 2-ын нэг `HttpLink` contract хангалттай:

```jsx
import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";

const httpLink = new HttpLink({
  uri: import.meta.env.VITE_GRAPHQL_URL,
  credentials: "include",
  headers: {
    "X-CSRF-Protection": "1",
    "Apollo-Require-Preflight": "true",
  },
});

const client = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
});
```

> Login REST response-ийн `Set-Cookie`-г browser хадгална. `credentials: "include"` cookie-г GraphQL endpoint рүү явуулж, custom header + exact Origin нь CSRF contract-ийг хангана. Server context cookie JWT-г бүрэн шалгаж current user-г DB-ээс уншина. `localStorage`/auth link шаардлагагүй.

---

## 8. REST vs GraphQL frontend харьцуулалт

| | REST (Module 08-05) | GraphQL (Apollo) |
|--|---------------------|------------------|
| Татах | `fetch` + useEffect + useState | `useQuery` (автомат) |
| Loading/error | Гараар (`try/catch`) | Автомат |
| Кэш | Гараар эсвэл React Query | Автомат (InMemoryCache) |
| Над хэрэгтэй өгөгдөл | Бүх endpoint | Query-д зааж |

> Apollo Client нь GraphQL-д Module 08-05-ийн ажлыг ихээхэн автоматжуулна. Гэхдээ нэмэлт сан, тохиргоо. REST + React Query ч ижил тав тух өгнө — сонголт.

---

## 📝 Дүгнэлт

- **Apollo Client** — React-д GraphQL: query/mutation, **автомат кэш**, loading/error.
- `ApolloProvider`-ээр App-ийг боо (Module 08-07 Provider).
- **`useQuery(QUERY)`** → `{ loading, error, data }` (Module 08-05 автомат хувилбар).
- `gql\`...\`` — query бичих. `variables`-ээр аргумент.
- **`useMutation(M)`** → `[функц, { loading, error }]`. `createUser({ variables })`.
- Mutation дараа кэш: `refetchQueries` (энгийн) эсвэл `update` (хурдан).
- **Auth:** HttpOnly cookie + credentialed `HttpLink` + CSRF marker; token JavaScript-д байхгүй.

---

## ✅ Дасгал

1. `@apollo/client` суулгаж, `ApolloProvider` тохируул.
2. `GET_USERS` query бичиж, `useQuery`-ээр жагсаалт харуул (loading/error-той).
3. Хувьсагчтай query (`user(id)`) бичиж, `variables`-ээр ашигла.
4. `CREATE_USER` mutation бичиж, controlled form-той холбо.
5. Mutation дараа `refetchQueries`-ээр жагсаалт шинэчил.
6. Cookie login хийсний дараа credentialed `HttpLink`-ээр protected query турш; logout/expired cookie-ийн `UNAUTHENTICATED` алдааг UI-д зохицуул.

---

➡️ Дараагийн хичээл: [`06-advanced-graphql.md`](./06-advanced-graphql.md)
