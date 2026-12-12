# 07 — Prisma 7-оор Node.js-ээс PostgreSQL-тэй ажиллах

> Prisma нь schema-д тулгуурласан query client, migration хэрэгсэл өгнө. Энэ хичээл **Node.js 24 LTS + ESM + Prisma 7 + PostgreSQL** дээр нэг эхнээсээ ажиллах урсгал ашиглана.

## 🎯 Зорилго

- ORM/query client юу хялбарчилж, юуг орлохгүйг ойлгох
- Prisma 7-ийн `prisma.config.ts`, `prisma-client` generator-ийг тохируулах
- PostgreSQL driver adapter-аар нэг Prisma Client instance үүсгэх
- JavaScript-ээр CRUD, relation, pagination, transaction ажиллуулах
- Migration-ийг development ба deployment-д ялгаж хэрэглэх
- Raw SQL болон алдааны аюулгүй хил хязгаарыг мэдэх

> **Хувилбарын тэмдэглэл (2026-08-01):** Энэ файл Prisma 7-ийн workflow-оор шинэчлэгдсэн. Prisma 6-ийн `prisma-client-js`, schema доторх `url = env(...)`, adapter-гүй `new PrismaClient()` жишээг энд бүү холь.

---

## 1. ORM/query client юу хийдэг вэ?

SQL-ийг Node-оос parameterized query-ээр шууд бичиж болно:

```javascript
const result = await pool.query(
  "SELECT * FROM users WHERE age > $1",
  [18]
);
```

Prisma Client-аар ижил санааг schema-д тохирсон method-оор илэрхийлнэ:

```javascript
const users = await prisma.user.findMany({
  where: { age: { gt: 18 } },
});
```

Prisma-ийн давуу тал:

- Schema-аас model бүрийн query API үүсгэнэ.
- TypeScript-д compile-time type ба autocomplete маш сайн; JavaScript-д editor autocomplete ашигтай ч TypeScript-ийн compile-time баталгаа бүрэн байхгүй.
- Ердийн query API нь утгуудыг parameterize хийнэ.
- Migration түүхээр DB schema-гийн өөрчлөлтийг хянана.

Хязгаар:

- ORM нь SQL, index, transaction, constraint, query plan-ын мэдлэгийг орлохгүй.
- Input validation болон authorization-ийг автоматаар хийхгүй.
- Generated query-г хэмжиж, шаардлагатай үед SQL/DB design-аа сайжруулна.
- Unsafe raw API хэрэглэвэл SQL injection эрсдэл буцаж ирнэ.

---

## 2. Төсөл бэлдэх

Шинэ хавтас дотроо:

```bash
npm init -y
npm pkg set type=module
npm pkg set scripts.db:generate="prisma generate"
npm pkg set scripts.db:migrate="prisma migrate dev"
npm install @prisma/client @prisma/adapter-pg pg
npm install --save-dev prisma dotenv
npx prisma init --datasource-provider postgresql
```

Үндсэн бүтэц:

```text
prisma-demo/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── generated/prisma/   ← prisma generate үүсгэнэ
│   ├── db.js
│   └── demo.js
├── .env
├── prisma.config.ts
└── package.json
```

`.gitignore`:

```gitignore
node_modules
.env
src/generated/prisma
```

`.env`:

```dotenv
DATABASE_URL="postgresql://app_user:YOUR_PASSWORD@localhost:5432/blog_app"
```

- `.env`-ийг Git-д commit хийхгүй; `.env.example`-д secret-гүй түлхүүрийн нэр үлдээж болно.
- Managed PostgreSQL хэрэглэвэл provider-ийн TLS/pooled/direct connection зааврыг дага.
- Password дахь URI special character-уудыг percent-encode хийнэ.

---

## 3. `prisma.config.ts` — CLI connection config

Prisma 7-д datasource URL-г `schema.prisma` дотор бус config файлд байрлуулна:

```typescript
// prisma.config.ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
```

Энэ `.ts` файл нь Prisma CLI-ийн config. Доорх application code-оо JavaScript-аар бичсээр байна.

---

## 4. Prisma schema ба generated output

`prisma/schema.prisma`:

```prisma
generator client {
  provider            = "prisma-client"
  output              = "../src/generated/prisma"
  moduleFormat        = "esm"
  generatedFileExtension = "ts"
  importFileExtension = "ts"
}

datasource db {
  provider = "postgresql"
}

model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  age       Int?
  posts     Post[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Post {
  id        Int      @id @default(autoincrement())
  title     String
  content   String?
  published Boolean  @default(false)
  author    User     @relation(fields: [authorId], references: [id], onDelete: Cascade)
  authorId  Int
  createdAt DateTime @default(now())

  @@index([authorId])
}
```

Гол санаа:

- `provider = "prisma-client"` — Prisma 7-ийн generator; хуучин `prisma-client-js` биш.
- `output` заавал; generated source хаана үүсэхийг ил тод заана.
- Datasource-ийн `url` config файлд байгаа тул schema-д давтахгүй.
- `@unique` нь PostgreSQL unique constraint/index; duplicate write алдаа өгнө.
- `authorId` foreign key-д query/JOIN-д хэрэгтэй index-ийг `@@index`-ээр зориуд нэмсэн.

`prisma-client` нь TypeScript source үүсгэдэг. Node.js 24 нь erasable TypeScript syntax-ийг шууд strip хийж чаддаг тул JavaScript entrypoint-оос `.ts` client import хийж болно. App-ийн өөрийн код доор `.js` хэвээр.

---

## 5. Migration ба client generate

Local development DB дээр:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

Prisma 7-д client generation-ийг тусдаа, ил тод ажиллуул. Schema өөрчлөх бүрд migration-аа үүсгээд `prisma generate` дахин ажиллуул.

Deployment/CI-д өмнө нь commit хийсэн migration-уудыг:

```bash
npx prisma migrate deploy
npx prisma generate
```

> `migrate dev` нь development-only: shadow database ашиглаж migration үүсгэж/reset санал болгож болно. Production database дээр migration зохиохдоо бүү ажиллуул; review хийсэн migration-даа `migrate deploy` хэрэглэ.

---

## 6. PostgreSQL adapter + нэг Prisma Client

`src/db.js`:

```javascript
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.ts";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL тохируулаагүй байна");
}

const adapter = new PrismaPg({ connectionString });

// Энэ module нэг удаа үнэлэгдэнэ: request бүрд new PrismaClient() хийхгүй.
export const prisma = new PrismaClient({ adapter });
```

Prisma 7-д direct PostgreSQL connection-д driver adapter заавал өгнө. `new PrismaClient()`-ийг route бүрд үүсгэвэл олон pool нээж connection limit-д хүрч болно; нэг process-д нэг shared instance хэрэглэ.

`src/demo.js`-ийг `.env`-тэй ажиллуулах:

```bash
node --env-file=.env src/demo.js
```

---

## 7. JavaScript CRUD

`src/demo.js`:

```javascript
import { prisma } from "./db.js";

async function main() {
  // CREATE: зөвшөөрсөн талбаруудаа л data-д өгнө.
  const created = await prisma.user.create({
    data: {
      name: "Bat",
      email: "bat@example.com",
      age: 25,
      posts: {
        create: { title: "Эхний нийтлэл", content: "Сайн уу" },
      },
    },
    include: { posts: true },
  });

  // READ
  const adults = await prisma.user.findMany({
    where: { age: { gte: 18 } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: { id: true, name: true, email: true, createdAt: true },
  });

  const oneUser = await prisma.user.findUnique({
    where: { id: created.id },
    include: { posts: true },
  });

  // UPDATE
  const updated = await prisma.user.update({
    where: { id: created.id },
    data: { age: 26 },
  });

  console.log({ adults, oneUser, updated });

  // DELETE — байхгүй id бол Prisma алдаа шиднэ.
  await prisma.user.delete({ where: { id: created.id } });
}

try {
  await main();
} catch (error) {
  console.error("DB үйлдэл амжилтгүй:", error.message);
  process.exitCode = 1;
} finally {
  // Энэ бол нэг удаагийн demo script. HTTP route бүрийн дараа disconnect хийхгүй.
  await prisma.$disconnect();
}
```

> API boundary дээр Zod зэрэг runtime validation хийж байж `data` үүсгэ. Prisma schema/type нь client-ээс ирсэн raw JSON-г зөвшөөрөх authorization эсвэл business validation биш.

---

## 8. Хязгаартай pagination

Query утгыг validation хийсэн гэж үзээд:

```javascript
const page = 2;
const limit = 20;

if (!Number.isInteger(page) || page < 1 ||
    !Number.isInteger(limit) || limit < 1 || limit > 100) {
  throw new Error("page/limit буруу байна");
}

const users = await prisma.user.findMany({
  orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  skip: (page - 1) * limit,
  take: limit,
});
```

Тогтвортой pagination-д deterministic `orderBy` хэрэглэ. Маш гүн page-д offset удааширч болох тул бодит том dataset-д Prisma-ийн cursor pagination-ийг судал.

---

## 9. Transaction

Хамааралтай олон write бүгд амжилттай эсвэл бүгд rollback болох ёстой бол `$transaction` хэрэглэнэ:

```javascript
const [post, user] = await prisma.$transaction([
  prisma.post.update({
    where: { id: 10 },
    data: { published: true },
  }),
  prisma.user.update({
    where: { id: 1 },
    data: { name: "Bat-Erdene" },
  }),
]);
```

Энэ нь хоёр өөр write үнэхээр нэг business operation үед л зөв. External API/email-ийг DB transaction дотор удаан хүлээлгэхгүй; transaction-аа богино байлга.

---

## 10. Raw SQL-ийн аюулгүй хил

Tagged template хэлбэрийн `$queryRaw` нь **утгуудыг** parameterize хийнэ:

```javascript
const minimumAge = 18;
const rows = await prisma.$queryRaw`
  SELECT id, name, email
  FROM "User"
  WHERE age >= ${minimumAge}
`;
```

- Client input-ийг string concatenation-аар SQL болгохгүй.
- `$queryRawUnsafe`/`$executeRawUnsafe`-д итгэлгүй input дамжуулахгүй.
- Table/column/sort direction зэрэг identifier-ийг value parameter-аар орлуулж болдоггүй; урьдчилан тогтоосон allowlist ашигла.

Иймээс “ORM байхад injection боломжгүй” гэж хэлэхгүй. Ердийн query API болон зөв tagged raw query аюулгүй default өгдөг ч unsafe escape hatch-ийг буруу хэрэглэж болно.

---

## 11. Алдаа ба lifecycle

API-д DB error бүрийг 500 болгохоос өмнө ангил:

- Unique constraint зөрчил → ихэвчлэн `409 Conflict`.
- Буруу input/runtime validation → `400` эсвэл `422`.
- Олдохгүй resource → contract-аасаа хамаарч `404`.
- Үл мэдэгдэх internal error → server log-д detail, client-д generic 500.

Long-running Express server-д request бүрд `$disconnect()` хийхгүй. Server shutdown үед шинэ request авахыг зогсоож, inflight request-ээ дуусгаад `prisma.$disconnect()` хийнэ. Serverless орчинд provider-ийн pooling/adapter зааврыг тусад нь дага.

---

## 12. Prisma Studio

```bash
npx prisma studio
```

Development DB-ийн өгөгдлийг харах/засах browser UI нээнэ. Production access, secret, sensitive row дээр least privilege баримтал.

---

## 📝 Дүгнэлт

- Prisma 7: `prisma-client` generator + required `output` + `prisma.config.ts` datasource.
- PostgreSQL-д `@prisma/adapter-pg` өгч `new PrismaClient({ adapter })` үүсгэнэ.
- Нэг process-д shared client module хэрэглэ; request бүрд шинэ client/pool бүү үүсгэ.
- Local schema өөрчлөлтөд `migrate dev`; deployment-д commit хийсэн migration-тай `migrate deploy`; дараа нь `prisma generate`.
- JavaScript app runtime validation/authorization-аа өөрөө хийнэ; Prisma type safety хамгийн хүчтэй нь TypeScript-д.
- Query API, tagged `$queryRaw` values-ийг parameterize хийнэ; unsafe raw SQL болон dynamic identifiers-д allowlist хэрэгтэй.

Албан ёсны лавлагаа: [Prisma 7 upgrade guide](https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7), [Prisma Client setup](https://www.prisma.io/docs/orm/prisma-client/setup-and-configuration/introduction), [PostgreSQL connector](https://www.prisma.io/docs/orm/overview/databases/postgresql).

---

## ✅ Дасгал

1. Дээрх setup-аар Prisma 7 төсөл үүсгэж, `prisma validate`, `migrate dev`, `prisma generate` гурвыг алдаагүй ажиллуул.
2. `User`, `Post` model-оор nested create хийгээд relation-тай нь унш.
3. `page=0`, `limit=1000`-г татгалздаг validation бичээд зөв утгаар pagination query ажиллуул.
4. Ижил email хоёр удаа үүсгэж алдааг ажигла; API байсан бол яагаад 409 болгохоо тайлбарла.
5. `$transaction` дотор хоёр write хийж, хоёр дахь нь алдаа гарвал эхнийх rollback болсныг шалга.
6. `$queryRaw` tagged template-д value дамжуул; user input-ээр table/column нэр шууд үүсгэж болохгүйг тайлбарла.

---

➡️ Дараагийн хичээл: [`08-sql-vs-nosql.md`](./08-sql-vs-nosql.md)
