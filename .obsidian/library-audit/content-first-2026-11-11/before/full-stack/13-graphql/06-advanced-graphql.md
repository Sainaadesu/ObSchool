# 06 — Subscriptions, N+1, DataLoader, REST vs GraphQL

> GraphQL-ийн дэвшилтэт сэдвүүд ба бодит ертөнцийн шийдвэр. Real-time subscriptions, гүйцэтгэлийн N+1 асуудал, эцэст нь "хэзээ GraphQL, хэзээ REST" гэдгийг тодорхой болгоно.

## 🎯 Зорилго

- GraphQL subscriptions (real-time)
- N+1 асуудал ба DataLoader
- GraphQL-ийн сул талууд
- REST vs GraphQL эцсийн шийдвэр

---

## 1. Subscriptions — real-time GraphQL

Query (унших), Mutation (өөрчлөх)-ээс гадна GraphQL-д **Subscription** бий — сервер client руу **real-time** өгөгдөл түлхэх (Module 12-ийн WebSocket дээр суурилдаг).

```graphql
type Subscription {
  messageAdded(room: ID!): Message!
}
```

Client:
```graphql
subscription {
  messageAdded(room: "general") {
    text
    sender
  }
}
```

> 🔑 Subscription transport-ийг schema дангаараа үүсгэхгүй: `graphql-ws` server/client, publish/subscribe source, reconnect/history strategy хэрэгтэй. Handshake Origin + HttpOnly cookie JWT-г Module 12 шиг шалгаж, subscribe эхлэхэд room authorization, token expiry/revocation, event бүрийн tenant scope-г хэрэгжүүл; client-ийн `room` аргументэд шууд итгэхгүй.

**Хэзээ subscription, хэзээ Module 12-ийн raw Socket.IO?**
- GraphQL аль хэдийн ашиглаж байгаа, real-time нэмэх → subscription.
- Зөвхөн real-time, GraphQL-гүй → Socket.IO (Module 12) энгийн.

> Subscription нь нэмэлт тохиргоо (WebSocket server, `graphql-ws`) шаардана. Эхэндээ query/mutation-д төвлөр, real-time хэрэгтэй бол нэм.

---

## 2. N+1 асуудал — гүйцэтгэлийн занга

Module 13-04-ийн үүрлэсэн resolver-д нуугдсан асуудал бий. Дараах query:

```graphql
query {
  posts {           # 1 query: бүх нийтлэл
    title
    author {        # нийтлэл БҮРД author resolver ажиллана
      name
    }
  }
}
```

Хэрэв 100 нийтлэл байвал:
- **1** query — бүх нийтлэл.
- **+100** query — нийтлэл бүрийн зохиогч (`Post.author` resolver 100 удаа).
- = **101 DB query!** 🔥

Энэ бол **N+1 асуудал** (1 + N query). Олон нийтлэлтэй бол сервер маш удаашрана.

```javascript
// Энэ resolver нийтлэл бүрд тусдаа DB query хийнэ:
Post: {
  author: async (parent) => await User.findById(parent.author),  // N удаа!
}
```

---

## 3. Шийдэл — DataLoader

**DataLoader** нь олон жижиг query-г **нэг batch** болгон нэгтгэж, N+1-ийг багасгана. Loader-ийг global singleton болговол cache нь request/user хооронд алдагдаж, authorization data leak ба stale data үүсгэнэ — **request бүрд шинээр** үүсгэнэ:

```bash
npm install dataloader
```

```javascript
import DataLoader from "dataloader";
import User from "./models/user.model.js";

export function createLoaders() {
  const userById = new DataLoader(async (userIds) => {
    const ids = [...new Set(userIds.map(String))];
    const users = await User.find({ _id: { $in: ids }, active: true })
      .select("_id name")
      .lean();
    const byId = new Map(users.map((user) => [
      user._id.toString(),
      { id: user._id.toString(), name: user.name },
    ]));

    // DataLoader contract: input-тэй ижил урт, ижил дараалал.
    return userIds.map((id) =>
      byId.get(String(id)) ?? new Error("User олдсонгүй")
    );
  });

  return { userById };
}

// buildContext(req) дотор request бүрд:
const context = { user, loaders: createLoaders() };

// Resolver-д loader ашиглах
Post: {
  author: (parent, _, context) =>
    context.loaders.userById.load(parent.author.toString()),
}
```

**Хэрхэн ажилладаг вэ?**
- `userLoader.load(id)` олон удаа дуудагдана (нийтлэл бүрд).
- DataLoader ойролцоо хугацаанд ирсэн `load`-уудыг нэг batch dispatch-д цуглуулж, **нэг** DB query болгоно (`$in` — Module 05-03).
- = **1 + 1 = 2 query** (101-ийн оронд)!

> 🔑 Нэг request-ийн жишээнд N+1 нь 2 query болж болно, гэхдээ batch boundary/selection/DB strategy-аас бодит тоо хамаарна. Loader cache нь authorization scope-той байх ёстой; field/resource бүр өөр эрхтэй бол viewer-ийг loader closure/key-д тусгаж эсвэл тусдаа loader үүсгэ. Query-count integration test-ээр баталгаажуул.

---

## 4. GraphQL-ийн бусад анхаарах зүйлс

### Query нийлмэлжих (хамгаалалт)

Client query удирддаг тул, **хортой** хүн хэт гүн, хэт том query илгээж серверийг ачаалж болзошгүй:

```graphql
query {
  users { posts { author { posts { author { ... } } } } }  # хязгааргүй гүн!
}
```

**Хамгаалалт:**
- **Query depth limiting** — гүний хязгаар.
- **Query complexity analysis** — нийлмэл байдлын оноо.
- **Alias/root-field/batch/body limit** — өргөнийг ч хязгаарла.
- **Per-user cost rate limiting + resolver timeout/cancellation**.
- Production-д боломжтой бол **trusted/persisted operations** allowlist; introspection-ийг нуухыг ганц хамгаалалт гэж бүү үз.
- Cookie auth-д exact Origin + CSRF marker; resolver бүрд auth/owner/role policy.

Depth/complexity package суулгаснаар автоматаар хамгаалагдахгүй. Schema-даа тохирсон max утга тогтоож, их list field-д pagination/max page size оноо өгч, “өргөн боловч гүехэн” alias query болон nested list query-г negative test болго.

### Caching нийлмэл

REST-д HTTP caching (URL-аар) бэлэн. GraphQL-д нэг endpoint, POST тул HTTP cache хэцүү — application түвшинд (Apollo cache) хийнэ.

### File upload

GraphQL-д файл upload нэмэлт тохиргоо шаардана (REST-д энгийн).

---

## 5. REST vs GraphQL — эцсийн шийдвэр

Module 13-01-ийн харьцуулалтыг гүнзгийрүүлье. Бодит шийдвэрийн гарын авлага:

### GraphQL сонго хэрэв:
- 📱 **Олон төрлийн client** (вэб, iOS, Android) өөр өөр өгөгдөл хэрэгтэй.
- 🔗 **Нийлмэл, холбоотой** өгөгдөл (граф хэлбэр, гүн хамаарал).
- 🚀 **Frontend хурдан хувьсах** — backend өөрчлөхгүйгээр уян хатан.
- 👥 Том баг, олон команд (frontend бие даан).

### REST сонго хэрэв:
- 🎯 **Энгийн, тодорхой** CRUD (Module 04).
- 💾 **HTTP caching, CDN** чухал.
- 📁 **Файл upload**, энгийн дэд бүтэц.
- ⚡ **Хурдан эхлэх**, бага overhead.
- 🔰 Жижиг баг, жижиг апп.

> 🔑 **Бодит ертөнцийн үнэн:** Ихэнх жижиг/дунд апп-д **REST хангалттай** (Module 04). GraphQL нь нийлмэл, олон client, том системд жинхэнэ давуу талаа харуулна. "Trend учраас" биш, **бодит хэрэгцээ** байвал сонго.

---

## 6. Хоёуланг хослуулах

Зарим систем **хоёуланг** ашигладаг:
- REST — энгийн CRUD, файл, гуравдагч талын интеграц.
- GraphQL — нийлмэл frontend асуулга.

> Чи одоо **хоёуланг мэддэг** (Module 04 REST + Module 13 GraphQL). Энэ нь том давуу тал — ажилд тохирохыг ухамсартай сонгож чадна. Module 06-08-ийн "SQL vs NoSQL"-тэй ижил зарчим: "аль нь дээр" биш, "энэ ажилд аль нь тохирох".

---

## 📝 Дүгнэлт

- **Subscription** — GraphQL real-time (Module 12 WebSocket дээр). Чат, мэдэгдэлд.
- **N+1 асуудал** — үүрлэсэн resolver олон тусдаа DB query (1 + N) → удаашрал.
- **DataLoader** — request-scoped cache + order-preserving batch; N+1-ийг query-count test-ээр багасгана.
- Хамгаалалт: depth + complexity + width/body/page limit, per-user cost rate, timeout, persisted operations, auth/CSRF.
- GraphQL сул: caching нийлмэл, файл upload, query хортой нийлмэлжих.
- **Шийдвэр:** GraphQL (олон client, нийлмэл өгөгдөл, том баг); REST (энгийн CRUD, caching, файл, жижиг).
- Хоёуланг мэдэж, ажилд тохирохыг сонго.

---

## ✅ Дасгал

1. N+1 асуудлыг өөрийн үгээр тайлбарла. Яагаад 101 query болохыг бод.
2. Request-scoped `DataLoader`-аар `Post.author`-ийг batch болго; хоёр request-ийн cache тусдаа, query count буурсныг test-ээр батал.
3. Subscription гэж юу вэ, Module 12-ийн Socket.IO-той ямар холбоотойг тайлбарла.
4. Дараах апп-уудад REST/GraphQL аль нь тохирохыг үндэслэ:
   - Дотоод хэрэгслийн энгийн CRUD
   - GitHub шиг олон төрлийн өгөгдөлтэй платформ
   - Зөвхөн mobile апп-тай нийгмийн сүлжээ
5. GraphQL-ийн 3 сул талыг хэл.
6. Бод: чиний capstone (Module 11) төсөлд REST/GraphQL аль нь тохирох байсан бэ, яагаад?

---

## 🎉 Модуль 13 дууслаа!

Чи одоо:
- ✅ GraphQL ба REST-ийн ялгааг гүн ойлгосон
- ✅ Schema, type, query, mutation бичдэг
- ✅ Apollo Server-ээр GraphQL API бүтээдэг
- ✅ Resolver-ээр DB-тэй холбодог (үүрлэсэн, context, auth)
- ✅ Apollo Client-ээр React-д өгөгдөл татдаг
- ✅ N+1, DataLoader, subscriptions мэддэг
- ✅ REST vs GraphQL алийг хэзээ сонгохоо мэддэг

Энэ модуль REST ба GraphQL-ийн trade-off-ийг туршиж үзэх суурь өглөө. Production сонголтоо schema/query profile, security/operations cost, хэмжилтээр баталгаажуул.

---

➡️ Гол курс руу буцах: [`../README.md`](../README.md) | Дараагийн модуль: [`../14-system-design/README.md`](../14-system-design/README.md)
