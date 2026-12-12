# 02 — Schema, types, query, mutation

> GraphQL API-ийн "гэрээ" — schema. Ямар өгөгдөл байгаа, ямар query/mutation хийж болохыг тодорхойлно. Энэ бол GraphQL-ийн зүрх.

## 🎯 Зорилго

- GraphQL schema, type system
- Query (унших) тодорхойлох
- Mutation (өөрчлөх) тодорхойлох
- Scalar, object, list төрлүүд

---

## 1. Schema гэж юу вэ?

**Schema** бол GraphQL API-ийн **бүх боломжийг тодорхойлсон гэрээ**: ямар төрөл байгаа, ямар query/mutation хийж болохыг зааж, баримтжуулна.

> Schema нь Module 09-ийн TypeScript interface, Module 05-ийн Mongoose schema-тай ойролцоо санаа — "өгөгдөл ийм бүтэцтэй байна" гэж тодорхой зааж, алдаанаас хамгаална.

GraphQL schema-г **SDL** (Schema Definition Language) гэдэг тусгай синтаксаар бичнэ.

---

## 2. Type — өгөгдлийн бүтэц

`type`-ээр объектын бүтцийг тодорхойлно (Module 09-ийн interface шиг):

```graphql
type User {
  id: ID!
  name: String!
  email: String!
  age: Int
  isActive: Boolean!
}
```

**Гол санаанууд:**
- `User` — төрлийн нэр.
- Талбар бүрд **төрөл** (`String`, `Int`...).
- **`!`** — "заавал, null биш" (required). `!`-гүй бол null байж болно (Module 09-ийн optional `?`-ийн эсрэг санаа).

---

## 3. Scalar төрлүүд — үндсэн төрлүүд

GraphQL-д суурь (scalar) төрлүүд:

| Төрөл | Тайлбар |
|-------|---------|
| `String` | Текст |
| `Int` | Бүхэл тоо |
| `Float` | Бутархай тоо |
| `Boolean` | true/false |
| `ID` | Давтагдашгүй танигч (string шиг ч тусгай утга) |

```graphql
type Product {
  id: ID!
  name: String!
  price: Float!
  inStock: Boolean!
  quantity: Int
}
```

> Custom scalar (Date, JSON г.м) ч тодорхойлж болно, гэхдээ суурь нь эдгээр.

---

## 4. List ба үүрлэсэн төрөл

```graphql
type User {
  id: ID!
  name: String!
  hobbies: [String!]!      # текстийн массив
  posts: [Post!]!          # Post төрлийн массив (үүрлэсэн)
}

type Post {
  id: ID!
  title: String!
  author: User!            # эргэж User руу (хамаарал — Module 05-05)
}
```

- **`[String!]`** — текстийн массив.
- **`[Post!]!`** — Post-уудын массив (хамаарал).

> 🔑 `User.posts` ба `Post.author` нь хоорондоо холбогдож, **граф** (graph) үүсгэнэ. "GraphQL" нэр эндээс — өгөгдөл хоорондоо холбоотой граф. Client энэ графаар нэг query-д гүн орж болно (Module 13-01-ийн user→posts→title).

---

## 5. Query type — унших үйлдлүүд

**`Query`** бол тусгай төрөл — client ямар **унших** үйлдэл хийж болохыг тодорхойлно (REST-ийн GET шиг):

```graphql
type Query {
  users: [User!]!              # бүх хэрэглэгч
  user(id: ID!): User          # нэг хэрэглэгч (аргументтай)
  posts: [Post!]!
  post(id: ID!): Post
}
```

- `users: [User!]!` — бүх хэрэглэгчийн массив буцаана.
- `user(id: ID!): User` — `id` аргумент авч, нэг User буцаана.

Client query:
```graphql
query {
  users {           # Query.users-ийг дуудна
    name
    email
  }
}
```

---

## 6. Mutation type — өөрчлөх үйлдлүүд

**`Mutation`** бол өгөгдөл **өөрчлөх** үйлдлүүд (REST-ийн POST/PUT/DELETE шиг):

```graphql
type Mutation {
  createUser(name: String!, email: String!): User!
  updateUser(id: ID!, name: String): User!
  deleteUser(id: ID!): Boolean!
}
```

Client mutation:
```graphql
mutation {
  createUser(name: "Bat", email: "bat@mail.com") {
    id          # үүссэн хэрэглэгчийн буцаах талбарууд
    name
  }
}
```

> 🔑 **Query** = унших (GET), **Mutation** = өөрчлөх (POST/PUT/DELETE). Хоёулаа буцаах өгөгдлийн хэлбэрийг client зааж өгнө (`{ id, name }`).

---

## 7. Input type — нийлмэл аргумент

Олон аргументтай mutation-д `input` төрөл ашиглах нь цэвэрхэн:

```graphql
input CreateUserInput {
  name: String!
  email: String!
  age: Int
}

type Mutation {
  createUser(input: CreateUserInput!): User!
}
```

Client:
```graphql
mutation {
  createUser(input: { name: "Bat", email: "bat@mail.com", age: 25 }) {
    id
    name
  }
}
```

> `input` нь олон талбарыг нэг объект болгож, цэвэрхэн дамжуулна (Module 04-06-ийн validation schema-тай төстэй санаа).

---

## 8. Бүрэн schema жишээ — блог

```graphql
type User {
  id: ID!
  name: String!
  email: String!
  posts: [Post!]!
}

type Post {
  id: ID!
  title: String!
  content: String!
  published: Boolean!
  author: User!
}

input CreatePostInput {
  title: String!
  content: String!
}

type Query {
  users: [User!]!
  user(id: ID!): User
  posts: [Post!]!
  post(id: ID!): Post
}

type Mutation {
  createPost(input: CreatePostInput!): Post!
  deletePost(id: ID!): Boolean!
}
```

Энэ schema нь API-ийн **бүх боломжийг** тодорхойлж байна. Дараагийн хичээлд (Apollo Server) үүнийг бодит сервер болгоно.

> 💡 Schema нь өөрөө **баримт** болдог — GraphQL хэрэгсэл (GraphiQL, Apollo Studio) нь schema-аас автоматаар интерактив баримт үүсгэдэг. Module 04-09-ийн REST баримтжуулалт энд автомат.

---

## 📝 Дүгнэлт

- **Schema** — GraphQL API-ийн typed гэрээ (SDL хэлээр). Module 09 TS, Module 05 Mongoose schema-тай төстэй.
- **`type`** — объектын бүтэц. **`!`** = заавал (null биш).
- **Scalar:** `String`, `Int`, `Float`, `Boolean`, `ID`.
- **List** `[Type!]!`, **үүрлэсэн** төрөл → граф (хамаарал).
- **`Query`** — унших үйлдлүүд (GET). **`Mutation`** — өөрчлөх (POST/PUT/DELETE).
- **`input`** — нийлмэл аргументыг нэг объект болгох.
- Client буцаах талбаруудыг өөрөө зааж өгнө.

---

## ✅ Дасгал

1. `Book` type зарла: id, title, author, year, available талбартай (`!` зөв тавь).
2. `Author` type нэмж, `Book.author` ба `Author.books` хамаарал үүсгэ.
3. `Query` type бич: бүх ном, нэг ном (id-аар), бүх зохиогч.
4. `Mutation` type бич: createBook, updateBook, deleteBook.
5. `CreateBookInput` input type зарлаж, createBook-д ашигла.
6. Client query бич: бүх номын зөвхөн title ба зохиогчийн нэрийг авах.

---

➡️ Дараагийн хичээл: [`03-apollo-server.md`](./03-apollo-server.md)
