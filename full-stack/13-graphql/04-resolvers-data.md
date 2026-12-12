# 04 — Resolvers, DB холболт

> Массивыг бодит өгөгдлийн сангаар сольё. Resolver-ийг MongoDB/Mongoose (Module 05)-тэй холбож, үүрлэсэн (nested) өгөгдлийг хэрхэн авахыг гүн ойлгоно.

## 🎯 Зорилго

- Resolver-ийг DB-тэй холбох
- Үүрлэсэн (nested) resolver — хамаарал
- Context-ээр auth, DB дамжуулах
- Алдаа боловсруулалт

---

## 1. Resolver-ийг async болгох

Resolver нь зүгээр функц тул **async** болгож, DB query (Module 05) хийж болно:

```javascript
import User from "./models/user.model.js";  // Mongoose model (Module 05-04)

const resolvers = {
  Query: {
    users: async (_, { limit = 20 }, context) => {
      requireRole(context, "admin");
      const safeLimit = parseInput(z.number().int().min(1).max(50), limit);
      const rows = await User.find({ active: true })
        .select("_id name")
        .sort({ _id: 1 })
        .limit(safeLimit)
        .lean();
      return rows.map((row) => ({ id: row._id.toString(), name: row.name }));
    },
    user: async (parent, args, context) => {
      requireRole(context, "admin");
      const id = parseInput(ObjectIdSchema, args.id);
      const row = await User.findById(id).select("_id name").lean();
      return row ? { id: row._id.toString(), name: row.name } : null;
    },
  },
};
```

Schema-д `users(limit: Int = 20): [User!]!` гэж зарлана. List бүр pagination/max limit-тэй, private fields (`email`, password hash, role гэх мэт) query projection ба GraphQL type хоёуланд allowlist байна. `ID` scalar зөвхөн string хэлбэрийг батална; Mongo ObjectId format-ийг `ObjectIdSchema` runtime-д шалгана.

---

## 2. Mutation resolver + DB

```javascript
const resolvers = {
  Mutation: {
    createUser: async (parent, args, context) => {
      requireRole(context, "admin");
      const input = parseInput(CreateUserSchema, args);
      const user = await User.create({
        name: input.name,
        email: input.email,
      });
      return { id: user._id.toString(), name: user.name };
    },
    deleteUser: async (parent, args, context) => {
      requireRole(context, "admin");
      const id = parseInput(ObjectIdSchema, args.id);
      const result = await User.findByIdAndDelete(id);
      return !!result;  // Boolean буцаах (амжилттай эсэх)
    },
  },
};
```

> Эдгээр нь admin-only profile-management жишээ; бодит registration/password flow Module 07-ийн Argon2id cookie auth-ийг ашиглана. GraphQL schema shape шалгасан ч string length/email/ObjectId/unknown semantics болон authorization-ийг resolver/service runtime-д заавал шалгана.

---

## 3. Үүрлэсэн resolver — хамаарал (чухал)

Энэ бол GraphQL-ийн хүчтэй хэсэг. Module 13-02-ийн `User.posts` шиг **хамаарлыг** хэрхэн авах вэ?

Schema:
```graphql
type User {
  id: ID!
  name: String!
  posts(limit: Int = 20): [Post!]!     # хязгаартай хамаарал
}
type Post {
  id: ID!
  title: String!
  author: User!       # эргэж User руу
}
```

**Үүрлэсэн resolver** — `User.posts` талбарыг хэрхэн авахыг тусад нь зааж өгнө:

```javascript
const resolvers = {
  Query: {
    users: async (_, { limit = 20 }, context) => {
      requireRole(context, "admin");
      const safeLimit = parseInput(z.number().int().min(1).max(50), limit);
      const rows = await User.find({ active: true })
        .select("_id name")
        .sort({ _id: 1 })
        .limit(safeLimit)
        .lean();
      return rows.map((row) => ({ id: row._id.toString(), name: row.name }));
    },
  },
  // User төрлийн талбаруудын resolver
  User: {
    posts: async (parent, { limit = 20 }, context) => {
      requireUser(context);
      const safeLimit = parseInput(z.number().int().min(1).max(50), limit);
      // parent = тухайн User объект (Module 13-03-ийн parent аргумент)
      const rows = await Post.find({ author: parent.id })
        .select("_id title author")
        .sort({ _id: -1 })
        .limit(safeLimit)
        .lean();
      return rows.map((row) => ({
        id: row._id.toString(),
        title: row.title,
        author: row.author,
      }));
    },
  },
  // Post төрлийн талбаруудын resolver
  Post: {
    author: async (parent, _, context) => {
      requireUser(context);
      const row = await User.findById(parent.author).select("_id name").lean();
      return row ? { id: row._id.toString(), name: row.name } : null;
    },
  },
};
```

**Гол санаанууд:**
- `User.posts` resolver — `parent` нь тухайн User. Түүний `id`-аар нийтлэлүүдийг олно.
- `Post.author` resolver — `parent` нь Post. Түүний `author` id-аар хэрэглэгчийг олно.
- Эдгээр resolver нь **зөвхөн client тэр талбарыг асуувал** ажиллана!

```graphql
# Client энэ query хийвэл:
query {
  users {
    name
    posts { title }    # → User.posts resolver ажиллана
  }
}

# Энэ query хийвэл posts resolver ажиллахгүй (хэрэггүй):
query {
  users { name }
}
```

> 🔑 **Энэ бол GraphQL-ийн гол гоо сайхан:** client `posts` асуухгүй бол сервер тэр query-г хийхгүй (over-fetching байхгүй — Module 13-01). Resolver нь "хэрэгцээгээр" ажилладаг.

Lazy resolver security-г автоматаар өгөхгүй. Энд posts/author protected data гэж үзэж `context` policy шалгасан. Public blog бол тусдаа public DTO/schema гарга; parent object өмнөх resolver-оос ирсэн гээд nested field authorization-ийг алгасаж болохгүй.

---

## 4. Context — auth, DB дамжуулах

**Context** бол бүх resolver хуваалцах өгөгдөл (Module 13-03-ийн 3 дахь аргумент). Auth (Module 07)-д чухал:

```javascript
import jwt from "jsonwebtoken";
import { parse } from "cookie";
import User from "./models/user.model.js";
import { createLoaders } from "./loaders.js";

export async function buildContext(req) {
  let user = null;
  const token = req.cookies?.access_token
    ?? parse(req.headers.cookie ?? "").access_token;

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ["HS256"],
        issuer: process.env.JWT_ISSUER,
        audience: process.env.JWT_AUDIENCE,
      });
      if (typeof decoded !== "string" && typeof decoded.sub === "string") {
        const currentUser = await User.findOne({ _id: decoded.sub, active: true })
          .select("_id name role")
          .lean();
        if (currentUser) {
          user = {
            id: currentUser._id.toString(),
            name: currentUser.name,
            role: currentUser.role,
          };
        }
      }
    } catch {
      user = null;
    }
  }

  // Request бүрд шинэ loader/cache: хэрэглэгч хооронд data leak/stale cache үүсгэхгүй.
  return { user, loaders: createLoaders() };
}
```

Resolver-д ашиглах:
```javascript
const resolvers = {
  Query: {
    me: async (parent, args, context) => {
      const user = requireUser(context);
      const row = await User.findById(user.id).select("_id name").lean();
      return row ? { id: row._id.toString(), name: row.name } : null;
    },
  },
  Mutation: {
    createPost: async (parent, args, context) => {
      const user = requireUser(context);
      const input = parseInput(CreatePostSchema, args.input);
      return await Post.create({
        title: input.title,
        content: input.content,
        author: user.id,
      });
    },
  },
};
```

`requireUser` нь `GraphQLError`-ийг stable code-той шиднэ; GraphQL input type зөв shape өгсөн ч length/format/authorization-ийг runtime schema ба service шалгана:

```javascript
import { GraphQLError } from "graphql";
import { z } from "zod";

const CreatePostSchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.string().trim().min(1).max(10_000),
}).strict();

const CreateUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254).transform((value) => value.toLowerCase()),
}).strict();

const ObjectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "ID буруу");

export function parseInput(schema, value) {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new GraphQLError("Оролтын утга буруу", {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }
  return result.data;
}

export function requireUser(context) {
  if (!context.user) {
    throw new GraphQLError("Нэвтрэх шаардлагатай", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  }
  return context.user;
}

export function requireRole(context, role) {
  const user = requireUser(context);
  if (user.role !== role) {
    throw new GraphQLError("Энэ үйлдлийн эрх байхгүй", {
      extensions: { code: "FORBIDDEN" },
    });
  }
  return user;
}
```

> 🔑 `context.user` нь raw JWT payload биш, DB-ээс уншсан current safe user. Protected resolver бүр `requireUser` эсвэл төв authorization policy ашиглана. Resource update/delete-д `{ _id, author: user.id }` owner-scoped query хийж, байхгүй/бусдынхыг ижил `NOT_FOUND` болго.

---

## 5. Алдаа боловсруулалт

Resolver-д `throw` хийвэл GraphQL хариунд `errors` талбар болж ирнэ:

```javascript
const resolvers = {
  Query: {
    user: async (parent, args, context) => {
      requireRole(context, "admin");
      const idResult = ObjectIdSchema.safeParse(args.id);
      if (!idResult.success) {
        throw new GraphQLError("ID буруу", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }
      const user = await User.findById(idResult.data).select("_id name").lean();
      if (!user) {
        throw new GraphQLError("Хэрэглэгч олдсонгүй", {
          extensions: { code: "NOT_FOUND" },
        });
      }
      return { id: user._id.toString(), name: user.name };
    },
  },
};
```

Хариу:
```json
{
  "data": { "user": null },
  "errors": [{ "message": "Хэрэглэгч олдсонгүй" }]
}
```

> GraphQL execution-ийн хэсэгчилсэн алдаа ихэвчлэн HTTP 200 + `errors`/partial `data` хэлбэртэй; parse, validation, transport алдаа өөр HTTP status авч болно. Client зөвхөн status биш response-ийн `errors`-ийг шалгана. Expected алдаанд stable `extensions.code` хэрэглэж, internal DB/stack detail-ийг mask хийн server-side request id-тай log үлдээ.

---

## 6. Нэгтгэсэн resolver core — блог GraphQL API

```javascript
import { ApolloServer } from "@apollo/server";
import mongoose from "mongoose";
import { z } from "zod";
import User from "./models/user.model.js";
import Post from "./models/post.model.js";
import { parseInput, requireRole, requireUser } from "./context.js";

const typeDefs = `#graphql
  type User { id: ID! name: String! posts(limit: Int = 20): [Post!]! }
  type Post { id: ID! title: String! author: User! }
  type Query { users(limit: Int = 20): [User!]! post(id: ID!): Post }
  type Mutation { createPost(title: String!): Post! }
`;

const resolvers = {
  Query: {
    users: async (_, { limit }, context) => {
      requireRole(context, "admin");
      const safeLimit = parseInput(z.number().int().min(1).max(50), limit);
      const rows = await User.find({ active: true }).select("_id name").limit(safeLimit).lean();
      return rows.map((row) => ({ id: row._id.toString(), name: row.name }));
    },
    post: async (_, { id }, context) => {
      requireUser(context);
      const safeId = parseInput(z.string().regex(/^[0-9a-fA-F]{24}$/), id);
      const row = await Post.findById(safeId).select("_id title author").lean();
      return row ? { id: row._id.toString(), title: row.title, author: row.author } : null;
    },
  },
  Mutation: {
    createPost: async (_, { title }, context) => {
      const user = requireUser(context);
      const parsedTitle = parseInput(z.string().trim().min(1).max(200), title);
      const post = await Post.create({ title: parsedTitle, author: user.id });
      return { id: post._id.toString(), title: post.title, author: post.author };
    },
  },
  User: {
    posts: async (parent, { limit = 20 }, context) => {
      requireUser(context);
      const safeLimit = parseInput(z.number().int().min(1).max(50), limit);
      const rows = await Post.find({ author: parent.id })
        .select("_id title author")
        .sort({ _id: -1 })
        .limit(safeLimit)
        .lean();
      return rows.map((row) => ({ id: row._id.toString(), title: row.title, author: row.author }));
    },
  },
  Post: {
    author: (parent, _, context) => {
      requireUser(context);
      return context.loaders.userById.load(parent.author.toString());
    },
  },
};

const env = z.object({ MONGODB_URI: z.string().min(1) }).parse(process.env);
await mongoose.connect(env.MONGODB_URI);
const server = new ApolloServer({ typeDefs, resolvers });
// Module 13-03-ийн exact CORS + Origin/CSRF middleware + expressMiddleware-д
// энэ server болон request бүрийн buildContext(req)-ийг холбоно.
```

> Энэ нэгтгэсэн core-д `users` admin-only, `post`, `User.posts`, `Post.author`, `createPost` authenticated гэж зориуд тогтоосон. Public blog хэрэгтэй бол public schema/DTO-г тусад нь тодорхойл; nested resolver-ийг санамсаргүй public болгож болохгүй. `parseInput` нь Zod detail-ийг client рүү задруулахгүй stable `BAD_USER_INPUT` болгоно. Module 05 (Mongoose), 07 (auth), 02 (async) бүгд GraphQL resolver-д нэгдэж байна.

---

## 📝 Дүгнэлт

- Resolver-ийг **async** болгож DB query (Module 05) хийнэ. `User.find()`, `User.create()`.
- Resolver controller-той төстэй ч `res.json` биш, өгөгдлийг **return**.
- **Үүрлэсэн resolver** (`User.posts`, `Post.author`) — `parent`-ээр хамаарал авна. **Зөвхөн client асуувал** ажиллана (over-fetching байхгүй).
- **Context** — request бүрийн current user + request-scoped DataLoader. Raw token payload-г resolver-д тараахгүй.
- Resolver бүрт auth шалга (GraphQL-д тусдаа protected route биш).
- Алдаа: `throw` → хариуны `errors` талбар (HTTP status биш).

---

## ✅ Дасгал

1. Module 13-03-ийн серверийн resolver-уудыг Mongoose (Module 05)-ээр async болго.
2. `User` ба `Post` model үүсгэж, query-г DB-ээс ав.
3. Үүрлэсэн resolver (`User.posts`, `Post.author`) хэрэгжүүл.
4. Client query-д `posts` асууж/асуухгүй үед resolver ажиллах/ажиллахгүйг console.log-оор шалга.
5. Context-д JWT auth нэмж, `me` query ба protected mutation хий.
6. Олдоогүй өгөгдөлд `throw` хийж, хариуны `errors`-ийг ажиглаа.

---

➡️ Дараагийн хичээл: [`05-apollo-client-react.md`](./05-apollo-client-react.md)
