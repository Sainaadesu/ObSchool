# 03 — Apollo Server (backend тохируулах)

> Schema-г бодит ажилладаг GraphQL сервер болгоё. Apollo Server бол Node-д GraphQL API бүтээх хамгийн түгээмэл сан.

## 🎯 Зорилго

- Apollo Server тохируулах
- Schema (typeDefs) + resolvers холбох
- Эхний GraphQL query ажиллуулах

---

## 1. Apollo Server гэж юу вэ?

**Apollo Server** бол Node дээр GraphQL API бүтээх сан. Энэ нь:
- Schema-г хүлээж авна (Module 13-02).
- Query/mutation-ийг боловсруулна.
- GraphiQL/Apollo Studio (интерактив туршилтын хэрэгсэл) өгнө.
- Express (Module 04)-тэй хослоно.

> GraphQL Yoga, Mercurius зэрэг өөр сонголт бий. Энэ курс нэг tool-ийг “хамгийн сайн” гэж зарлахгүй; Apollo-ийн current API-г жишээ болгон хэрэглэнэ.

---

## 2. Хоёр гол хэсэг — typeDefs ба resolvers

GraphQL сервер 2 зүйлээс бүрдэнэ:

1. **typeDefs** (schema) — ямар өгөгдөл, query байгаа (Module 13-02). "Юу" хийж болохыг заана.
2. **resolvers** — query/mutation бүр **хэрхэн** өгөгдөл авах функцууд. "Яаж" хийхийг заана.

```
typeDefs (schema)  →  "Query.users байна"  (гэрээ)
resolvers          →  "Query.users-ийг ингэж авна"  (хэрэгжүүлэлт)
```

> 🔑 Энэ нь Module 04-08-ийн route (юу) ба controller (яаж)-ийн ялгаатай төстэй. Schema нь гэрээ, resolver нь логик.

---

## 3. Тохиргоо

```bash
npm install @apollo/server graphql zod
```

Энд Apollo Server 5 ашиглаж байгаа тул Node.js 20+ шаардана. Express 5-тэй хослуулахдаа `@as-integrations/express5` суулгана. Lockfile-аа commit хийж, major version солигдвол migration guide унш.

---

## 4. Эхний Apollo Server

```javascript
// server.js
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { randomUUID } from "node:crypto";
import { GraphQLError } from "graphql";
import { z } from "zod";

// 1. Schema (typeDefs) — Module 13-02
const typeDefs = `#graphql
  type User {
    id: ID!
    name: String!
    email: String!
  }

  type Query {
    users: [User!]!
    user(id: ID!): User
  }
`;

// 2. Resolvers — query бүрийг хэрхэн биелүүлэх
let users = [
  { id: "1", name: "Bat", email: "bat@mail.com" },
  { id: "2", name: "Saraa", email: "saraa@mail.com" },
];

const resolvers = {
  Query: {
    users: () => users,                                    // бүгдийг буцаах
    user: (parent, args) => users.find((u) => u.id === args.id),  // id-аар олох
  },
};

// 3. Сервер үүсгэх
const server = new ApolloServer({ typeDefs, resolvers });

const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
});

console.log(`🚀 GraphQL сервер: ${url}`);
```

Ажиллуулах → `http://localhost:4000` дээр **Apollo Sandbox** (интерактив GraphQL туршилтын хэрэгсэл) нээгдэнэ.

---

## 5. Query ажиллуулах (Apollo Sandbox)

Browser-т `http://localhost:4000` нээж, query бич:

```graphql
query {
  users {
    name
    email
  }
}
```

Хариу:
```json
{
  "data": {
    "users": [
      { "name": "Bat", "email": "bat@mail.com" },
      { "name": "Saraa", "email": "saraa@mail.com" }
    ]
  }
}
```

Зөвхөн `name` хүсвэл:
```graphql
query {
  users { name }
}
```
→ зөвхөн нэрс ирнэ (Module 13-01-ийн "client удирддаг").

Аргументтай:
```graphql
query {
  user(id: "1") {
    name
    email
  }
}
```

> 💡 Apollo Sandbox нь schema-аас autocomplete, баримт автоматаар өгдөг — query бичихэд тус болно (Module 13-02-ийн "schema нь баримт").

---

## 6. Resolver-ийн бүтэц — 4 аргумент

Resolver функц бүр 4 аргумент авдаг (одоохондоо эхний хоёр чухал):

```javascript
const resolvers = {
  Query: {
    user: (parent, args, context, info) => {
      // parent  — эцэг объект (үүрлэсэн resolver-д, доор)
      // args    — query-ийн аргументууд ({ id: "1" })
      // context — хуваалцсан өгөгдөл (auth, DB — Module 13-04)
      // info    — query-ийн дэлгэрэнгүй (ховор)
      return users.find((u) => u.id === args.id);
    },
  },
};
```

- **`args`** — client-ийн дамжуулсан аргумент (`user(id: "1")` → `args.id`).
- **`context`** — бүх resolver хуваалцах өгөгдөл (нэвтэрсэн хэрэглэгч, DB холболт — Module 13-04).

---

## 7. Mutation resolver

Schema-д mutation нэмье (Module 13-02):

```javascript
const typeDefs = `#graphql
  type User {
    id: ID!
    name: String!
    email: String!
  }
  type Query {
    users: [User!]!
  }
  type Mutation {
    createUser(name: String!, email: String!): User!
  }
`;

const resolvers = {
  Query: {
    users: () => users,
  },
  Mutation: {
    createUser: (parent, args) => {
      const result = z.object({
        name: z.string().trim().min(2).max(100),
        email: z.email().max(254),
      }).strict().safeParse(args);
      if (!result.success) {
        throw new GraphQLError("Оролтын утга буруу", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
      const newUser = { id: randomUUID(), ...result.data };
      users = [...users, newUser];
      return newUser;
    },
  },
};
```

Client mutation:
```graphql
mutation {
  createUser(name: "Dorj", email: "dorj@mail.com") {
    id
    name
  }
}
```

> 🔑 Resolver нь зүгээр **функц** — ямар ч эх сурвалжаас (массив, DB, өөр API) өгөгдөл авч болно. Одоо массив ашиглаж байна, дараагийн хичээлд **DB** холбоно (Module 13-04).

> Энэ нь зөвхөн process memory дахь **synthetic public demo**: restart хийхэд арилна, list нь хоёр мөр. Production user creation/deletion биш; DB хувилбарт pagination, authentication/role, duplicate handling, safe DTO заавал нэмнэ.

---

## 8. Express-тэй хослуулах (товч)

Бодит апп-д GraphQL-ийг Express (Module 04) серверт нэгтгэж болно (REST + GraphQL зэрэг):

```javascript
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";

const app = express();
const clientOrigin = process.env.CLIENT_ORIGIN;
if (!clientOrigin) throw new Error("CLIENT_ORIGIN тохируулаагүй");

app.use(cors({
  origin: clientOrigin,
  credentials: true,
  allowedHeaders: ["Content-Type", "X-CSRF-Protection", "Apollo-Require-Preflight"],
}));
app.use(cookieParser());

const server = new ApolloServer({
  typeDefs,
  resolvers,
  csrfPrevention: true,
});
await server.start();

app.use(
  "/graphql",
  (req, res, next) => {
    const trustedOrigin = req.get("Origin") === clientOrigin;
    const hasMarker = req.get("X-CSRF-Protection") === "1";
    if (!trustedOrigin || !hasMarker) {
      return res.status(403).json({ error: "CSRF шалгалт амжилтгүй" });
    }
    next();
  },
  express.json({ limit: "50kb" }),
  expressMiddleware(server, { context: ({ req }) => buildContext(req) })
);
// REST route-ууд ч энд (Module 04)
app.listen(4000);
```

> Cookie auth-тай GraphQL request бүр custom CSRF header + exact Origin-той. Apollo-ийн built-in CSRF prevention нь нэмэлт хамгаалалт боловч authorization/Origin шалгалтыг орлохгүй. `buildContext` хүсэлт бүрд auth болон request-scoped DataLoader үүсгэнэ (13-04/06).

Standalone demo-ийн embedded Sandbox schema сурахад тохиромжтой. Харин integrated strict Origin/CSRF сервер production frontend-ээс өөр Sandbox origin-ийг зориудаар хааж болно. Production allowlist-ийг сулруулахгүй; development-д зөвшөөрсөн local GraphQL client ашиглах эсвэл curl хүсэлтдээ яг `CLIENT_ORIGIN`, `Content-Type: application/json`, `X-CSRF-Protection: 1` header өг.

---

## 📝 Дүгнэлт

- **Apollo Server** — Node-д GraphQL API бүтээх түгээмэл сан.
- 2 хэсэг: **typeDefs** (schema, "юу") + **resolvers** (логик, "яаж"). Route/controller-тэй төстэй.
- `new ApolloServer({ typeDefs, resolvers })`, `startStandaloneServer`.
- **Apollo Sandbox** — интерактив туршилт, autocomplete, баримт.
- Resolver 4 аргумент: **`args`** (query аргумент), **`context`** (хуваалцсан, auth/DB), parent, info.
- **Query** resolver (унших), **Mutation** resolver (өөрчлөх).
- Resolver зүгээр функц — массив, DB, API-аас өгөгдөл авна.
- Express-тэй хослоно (REST + GraphQL нэг сервер).

---

## ✅ Дасгал

1. `@apollo/server`, `graphql` суулгаж, эхний сервер ажиллуул.
2. `User` type + `users`, `user(id)` query-г массиваар хэрэгжүүл.
3. Apollo Sandbox-д query ажиллуулж, зөвхөн тодорхой талбар авч үз.
4. `Product` type + query нэмж, өөрийн өгөгдлөөр турш.
5. `createUser` mutation хэрэгжүүлж, Sandbox-аас дууд.
6. Resolver-ийн `args`-ийг test assertion-аар шалга; production log-д raw input/secret бүү бич.

---

➡️ Дараагийн хичээл: [`04-resolvers-data.md`](./04-resolvers-data.md)
