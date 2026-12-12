# 06 — Subscriptions, N+1, DataLoader, REST vs GraphQL

> GraphQL-ийн дэвшилтэт сэдвүүд ба бодит ертөнцийн шийдвэр. Real-time subscriptions, гүйцэтгэлийн N+1 асуудал, эцэст нь "хэзээ GraphQL, хэзээ REST" гэдгийг тодорхой болгоно.

## 🎯 Зорилго

- GraphQL subscriptions (real-time)
- N+1 асуудал ба DataLoader
- GraphQL-ийн сул талууд
- REST vs GraphQL эцсийн шийдвэр

---

## 1. Subscriptions — real-time GraphQL

**Нэмэлт тайлбар — нэг өрөөний шинэ мессеж.** Client өрөөний нэрийг нэг удаа унших `query` илгээж болно. Харин хуудас нээлттэй байх хугацаанд шинэ мессеж бүрийг үргэлжлүүлэн авах хэрэгцээ өөр: шинэ event бүрд өгөгдлийн дараагийн үр дүн ирнэ. Үүнийг GraphQL-д **subscription operation**-оор илэрхийлдэг. Доорх schema нь «аль өрөөний ямар талбар ирэх вэ?» гэсэн гэрээг өгнө:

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

`messageAdded` нь өгөгдлийн operation; тэр үр дүнг client-д хүргэх холболтын аргыг **transport** гэдэг. GraphQL өөрөө subscription-ийг WebSocket-оор заавал хүргэ гэж тогтоодоггүй. WebSocket эсвэл Server-Sent Events (SSE) ашигладаг implementation байж болно. Schema бичсэн төдийд network stream үүсэхгүй; server/client хоёр ижил transport protocol дэмжиж, event source, auth, reconnect/history дүрмээ тохируулах хэрэгтэй. [GraphQL — Subscriptions: transport protocols](https://graphql.org/learn/subscriptions/) — 2026-11-12-нд нээв.

| Operation | Юу хүсэж байна вэ? | Энэ хичээлд ялгах transport-ийн хүрээ |
|---|---|---|
| `query` | Тухайн уншилтын үр дүн | HTTP POST; сервер дэмжвэл HTTP GET |
| `mutation` | Өгөгдөл өөрчлөх үйлдэл | GraphQL over HTTP-д POST; GET-ээр mutation хийхгүй |
| `subscription` | Event-ийн үр дүнгийн урсгал | Implementation-аас хамаарсан WebSocket/SSE зэрэг; GraphQL хэл дангаараа сонгохгүй |

HTTP талын хүсэлт/хариуны зөвлөмжийг [Serving over HTTP — Methods](https://graphql.org/learn/serving-over-http/#methods)-ээс 2026-11-12-нд шалгав. GraphQL хэлний specification ба GraphQL-over-HTTP-ийн хөгжүүлж буй draft зөвлөмжийг ижил стандарт мэт нэрлэхгүй.

WebSocket сонгосон бол `graphql-ws` зэрэг тохирох server/client хэрэгтэй; энэ нь Module 12-ийн Socket.IO client-тэй шууд сольж залгах ижил protocol биш. SSE сонгосон бол түүний тохирох client/server хэрэгтэй. Аль ч замд subscribe эхлэхийн room эрх, stream нээлттэй байх үеийн token expiry/revocation, event бүрийн tenant scope-г шалгана. Client-ийн `room` аргумент нь эрхийн баталгаа биш.

**Хэзээ subscription, хэзээ Module 12-ийн Socket.IO?**
- GraphQL аль хэдийн ашиглаж байгаа, real-time нэмэх → subscription.
- Зөвхөн real-time, GraphQL-гүй → Socket.IO (Module 12) энгийн.

> Subscription нь transport/event source/recovery-ийн нэмэлт ажилтай. Суулгасан GraphQL query/mutation API байгаа нь subscription runtime бас бэлэн гэсэн үг биш. Real-time-ийн бодит хэрэгцээ ба хоёр талын protocol нийцлийг үндэслэн сонго.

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

**Өөр ажилласан жишээ:** нийтэд нээлттэй номын каталогоос `book-7`-ийн нэрийг дахин дахин уншиж байна. Манай зохиомол сервер query-ийн HTTP GET-ийг дэмждэг гэж эхлээд тогтооё. Тэгвэл GraphQL document ба variables-ийг URL-ийн query-д кодолж болно; `POST` нь GraphQL-ийн ганц боломж биш.

```javascript
const endpoint = new URL("https://catalog.example/graphql");
const document = "query BookTitle($id: ID!) { book(id: $id) { id title } }";
endpoint.searchParams.set("query", document);
endpoint.searchParams.set("variables", JSON.stringify({ id: "book-7" }));
console.log(endpoint.searchParams.get("query") === document); // true
console.log(JSON.parse(endpoint.searchParams.get("variables")).id); // book-7
```

Энэ код нь URL бүтээх/буцааж унших жишээ; `.example` домэйнд жинхэнэ GraphQL request явуулахгүй. Ижил URL-д ижил нийтэд нээлттэй үр дүн өгдөг, сервер нь зөв cache policy явуулдаг бол HTTP/shared CDN cache ашиглах боломжтой. Урт query URL-ийн хязгаарт хүрвэл серверт хадгалсан document-ийн богино таних ID-г явуулах persisted document арга хэрэглэж болно. Энэ нь operation-ийг таних арга; хэрэглэгчийн permission эсвэл автоматаар аюулгүй cache үүсгэх механизм биш. [GraphQL — Choosing an HTTP method](https://graphql.org/learn/serving-over-http/#choosing-an-http-method) — 2026-11-12-нд нээв.

Одоо ижил query-д «энэ хэрэглэгч номыг зээлсэн үү?» гэсэн хувийн талбар нэмсэн гэж төсөөлье. Ижил URL боловч А,Б хоёрт өөр хариу гарна. Тийм хариуг public cache-д зөвхөн URL-аар хадгалбал А-гийн мэдээлэл Б-д очих эрсдэлтэй. Authenticated хариуны cache policy-г тусад нь тогтоож, shared cache-д зөвшөөрөхгүй `private` эсвэл хадгалахгүй `no-store` зэрэг тохирох бодлого хэрэглэнэ; CDN-ийн бодит config-ийг бас тулгана. [MDN — HTTP caching: private/shared caches](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching) — 2026-11-12-нд нээж шалгав.

Apollo Client-ийн application cache бол HTTP/CDN cache-ээс өөр давхарга. Mutation амжилттай болсон нь өмнөх бүх cache-ийг автоматаар шинээр зөв болгохгүй: client update/refetch, server/cache invalidation эсвэл freshness хугацааны гэрээг тус тус шийднэ. Энд «GraphQL cache боломжгүй» гэж биш, **ямар өгөгдлийг хэнтэй, хэдий хүртэл хуваалцаж болох вэ?** гэж асууна.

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

> Module 04-ийн REST ба Module 13-ийн GraphQL ажлыг өөрийн код/тайлбар/шинэ кейсээр баталбал хоёр сонголтын ялгаагаа нотолж чадна. Module 06-08-ийн SQL/NoSQL сонголттой адил, хэрэгцээ ба зардлын үндэслэлээ харуул; хоёр тайлбар уншсан төдийд хоёуланг эзэмшсэн гэж тэмдэглэхгүй.

---

## 📝 Дүгнэлт

- **Subscription** нь event-ийн үр дүнгийн operation; transport нь implementation-аас хамаарч WebSocket/SSE зэрэг байж болно. Хоёр талын protocol, auth, recovery шаардлага тусдаа.
- **N+1 асуудал** — үүрлэсэн resolver олон тусдаа DB query (1 + N) → удаашрал.
- **DataLoader** — request-scoped cache + order-preserving batch; N+1-ийг query-count test-ээр багасгана.
- Хамгаалалт: depth + complexity + width/body/page limit, per-user cost rate, timeout, persisted operations, auth/CSRF.
- Query-д сервер дэмжвэл HTTP GET/cache боломжтой; mutation-г GET хийхгүй. Public/private response ба HTTP/CDN/Apollo cache-ийн ялгааг бодно.
- GraphQL-ийн ажиллагааны зардалд cache policy, файл upload, query-ийн хортой нийлмэл байдал орно.
- **Шийдвэр:** GraphQL (олон client, нийлмэл өгөгдөл, том баг); REST (энгийн CRUD, caching, файл, жижиг).
- Хоёуланг мэдэж, ажилд тохирохыг сонго.

---

## ✅ Дасгал

1. N+1 асуудлыг өөрийн үгээр тайлбарла. Яагаад 101 query болохыг бод.
2. Request-scoped `DataLoader`-аар `Post.author`-ийг batch болго; хоёр request-ийн cache тусдаа, query count буурсныг test-ээр батал.
3. Subscription operation ба transport-ийг ялгаж тайлбарла. SSE серверийг Socket.IO client-аар шууд хэрэглэж болно гэж үзвэл ямар нийцлийн шалгалт дутуу вэ?
4. Дараах апп-уудад REST/GraphQL аль нь тохирохыг үндэслэ:
   - Дотоод хэрэгслийн энгийн CRUD
   - GitHub шиг олон төрлийн өгөгдөлтэй платформ
   - Зөвхөн mobile апп-тай нийгмийн сүлжээ
5. GraphQL-ийн 3 сул талыг хэл.
6. Бод: чиний capstone (Module 11) төсөлд REST/GraphQL аль нь тохирох байсан бэ, яагаад?
7. **Бие даасан өөрчилсөн кейс:** нийтэд нээлттэй эвентийн нэр/огноо, зөвхөн нэвтэрсэн хүний тасалбар, шинэ мэдэгдлийн stream гэсэн гурван хэрэгцээ бий. Server нь query GET/POST ба subscription SSE дэмждэг; одоогийн client зөвхөн query POST дэмждэг. Operation/transport, client-д хэрэгтэй өөрчлөлт, public/shared cache-д аль response-ийг яагаад зөвшөөрөх эсэх, mutation-ийн дараах freshness дүрмээ нэг хүснэгтэд гарга. «GraphQL тул POST/WS заавал», «URL ижил тул бүх хэрэглэгчийн cache ижил» гэж дүгнээгүй байх нь шалгуур. Хүснэгтийн шийдлийг энд өгөөгүй.

Бэлтгэлийн шалгалт, 2026-11-12: Node v24.13.1 дээр URL document/variables round-trip болон өөр `id`-тай URL тусдаа болохыг assertions-аар шалгасан. Энэ нь GraphQL schema/resolver execution, SSE/WS client, бодит HTTP/CDN cache эсвэл auth policy-г runtime-аар баталсан шалгалт биш. Тэдгээрийг сонгосон implementation дээр тусад нь нотолно.

---

## 🎉 Модуль 13 дууслаа!

Өөрийн код, тайлбар, шинэ кейсээр нотлох чадварууд:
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
