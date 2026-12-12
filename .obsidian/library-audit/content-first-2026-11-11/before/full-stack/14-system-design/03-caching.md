# 03 — Caching (Redis, CDN), хурд

> Хамгийн хурдан query бол **огт хийдэггүй** query. Caching нь өгөгдлийг хурдан хүртээмжтэй газар хадгалж, систем хурдасгана. System design-ийн хамгийн хүчтэй хэрэгслүүдийн нэг.

## 🎯 Зорилго

- Caching гэж юу вэ, яагаад хурдасгадаг
- Redis (in-memory cache)
- CDN
- Cache-ийн асуудлууд (invalidation)

---

## 1. Caching гэж юу вэ?

**Cache** бол байнга хэрэглэдэг өгөгдлийг **хурдан хүртээмжтэй** газар (ихэвчлэн санах ойд) түр хадгалах. Дараа хэрэгтэй болоход удаан эх сурвалж (DB)-аас биш, cache-ээс хурдан авна.

```
Cache-гүй:  Хүсэлт → DB/network/query path
Cache-тэй:  Хүсэлт → Cache hit; miss бол DB path
```

Энд cache hit хурдан **байж болно** гэсэн дарааллыг харуулсан; тогтмол 1мс/50мс биш. p50/p95/p99, hit ratio, serialization/network cost-оо хэмж.

> 🔑 Cache ихэвчлэн өгөгдөлдөө ойр, precomputed, хурдан store ашигладаг тул удаан query/network ажлыг тойрч чадна. “Хэд дахин” гэдэг нь workload-оос хамаарна — hit ratio болон p95/p99 latency-г хэмж.

> 📚 **Зүйрлэл:** Номын санд ном бүрийг агуулахаас авах удаан. Байнга хэрэглэдэг номыг ширээн дээрээ (cache) тавьвал шууд авна. Cache = "ширээн дээрх номнууд".

---

## 2. Яагаад caching хүчтэй вэ?

Олон аппын зарим access pattern **read-heavy** байдаг. Жишээ: нэг хүн пост бичиж, олон хүн уншиж болно; харин telemetry/ingestion систем write-heavy байж болно.

- Уншилт бүрд DB query хийвэл DB ачаалагдана.
- Cache-д нэг удаа хадгалаад, мянган уншилтыг cache-ээс өгвөл DB чөлөөтэй.

> Caching нь тохирох read-heavy access pattern-д DB ачаалал, latency-г багасгаж **болно**. Үр дүнг hit ratio, p95/p99, freshness error, DB load ба cache cost-оор батална.

---

## 3. Redis — in-memory cache

**Redis** бол санах ойд (RAM) өгөгдөл хадгалдаг, маш хурдан key-value store. Caching-д хамгийн түгээмэл.

```javascript
import { z } from "zod";

const ObjectIdSchema = z.string().regex(/^[0-9a-f]{24}$/i);
const ReadUserSchema = z.object({
  tenantId: ObjectIdSchema,
  actorId: ObjectIdSchema,
  userId: ObjectIdSchema,
}).strict();

const CachedUserSchema = z.object({
  _id: z.string(),
  name: z.string(),
  avatarUrl: z.string().url().nullable(),
  updatedAt: z.string().datetime(),
}).strict();

async function getUser(rawContext) {
  const { tenantId, actorId, userId } = ReadUserSchema.parse(rawContext);
  await assertCanReadUser({ tenantId, actorId, userId }); // cache-аас ӨМНӨ
  const key = `tenant:${tenantId}:user:${userId}`;

  try {
    const cached = await redis.get(key);
    if (cached) return CachedUserSchema.parse(JSON.parse(cached));
  } catch (error) {
    logger.warn({ event: "user_cache_read_failed" }); // ID/token/data бүү log хий
    // Corrupt/unavailable cache → DB fallback. Cache-ийг source of truth бүү болго.
  }

  const user = await User.findOne({ _id: userId, tenantId })
    .select("_id name avatarUrl updatedAt")
    .lean();
  if (!user) return null;

  const safeUser = CachedUserSchema.parse({
    ...user,
    _id: String(user._id),
    updatedAt: user.updatedAt.toISOString(),
  });

  try {
    await redis.set(key, JSON.stringify(safeUser), { EX: 300 });
  } catch {
    logger.warn({ event: "user_cache_write_failed" });
  }
  return safeUser;
}
```

**Гол санаанууд:**
- **Cache hit** — өгөгдөл cache-д байсан (хурдан).
- **Cache miss** — байхгүй, DB-ээс авч cache-д хадгална.
- **`EX: 300`** — TTL (Time To Live), 5 минутын дараа cache entry устана (доор); утгыг freshness/SLO-оор сонго.

> Redis нь cache-аас гадна session, rate limit, Socket.IO adapter зэрэгт ашиглагдаж болно. Гэхдээ Redis Pub/Sub нь durable queue биш; queue хэрэгцээнд delivery/ack/persistence шаардлагаа тусад нь шалга (Module 14-05).

---

## 4. Cache стратегиуд

### Cache-aside (хамгийн түгээмэл)
Дээрх жишээ: апп cache-ээс хайж, байхгүй бол DB-ээс аваад cache-д хадгална. Энгийн, уян хатан.

### Write-through
Бичих бүрд DB **ба** cache-д бичнэ. Энэ нь freshness window-г багасгаж болох ч dual-write partial failure/race үүснэ; transaction/event/version strategy-гүйгээр cache “үргэлж шинэ” биш.

### Write-back
Эхлээд cache-д, дараа нь DB-д (хойшлуулж). Хурдан, гэхдээ эрсдэлтэй (cache унавал алдагдана).

> Эхэндээ **cache-aside** ойлгоход хангалттай — хамгийн түгээмэл хэв маяг.

---

## 5. Cache invalidation — хамгийн хэцүү асуудал

> 💬 Алдартай хошигнол: "Компьютерийн шинжлэх ухаанд хоёр хэцүү зүйл бий — cache invalidation ба нэр өгөх."

**Асуудал:** Cache-д хуучин (stale) өгөгдөл үлдвэл хэрэглэгч буруу мэдээлэл харна.

```
1. user:1-ийг cache-д хадгалав (name: "Bat")
2. Хэрэглэгч нэрээ "Bataa" болгож өөрчлөв (DB шинэчлэгдэв)
3. Cache хэвээр "Bat" → хэрэглэгч хуучин нэр харна! 🔥
```

**Шийдлүүд:**
- **TTL (хугацаа)** — cache тодорхой хугацааны дараа автоматаар устана (`EX`). Энгийн, гэхдээ тэр хугацаанд хуучин.
- **Write-ийн үед invalidate** — өгөгдөл өөрчлөгдөхөд cache-ийг устгах/шинэчлэх:
  ```javascript
  const UpdateUserSchema = z.object({
    name: z.string().trim().min(2).max(100).optional(),
    avatarUrl: z.string().url().nullable().optional(),
  }).strict();

  async function updateUser({ tenantId, actorId, userId, data }) {
    const ids = ReadUserSchema.parse({ tenantId, actorId, userId });
    await assertCanUpdateUser(ids);
    const safeUpdate = UpdateUserSchema.parse(data);

    const updated = await User.findOneAndUpdate(
      { _id: ids.userId, tenantId: ids.tenantId },
      { $set: safeUpdate },
      { new: true, runValidators: true }
    );
    if (!updated) throw new NotFoundError("User not found");

    try {
      await redis.del(`tenant:${ids.tenantId}:user:${ids.userId}`);
    } catch {
      logger.error({ event: "user_cache_invalidation_failed" });
      // DB commit-ийг буцааж чадахгүй: bounded TTL/version/event repair хэрэгтэй.
    }
    return toSafeUserDto(updated);
  }
  ```

DB write амжилттай болсны дараа `redis.del` fail бол хуучин cache TTL дуустал үлдэж болно. Мөн concurrent miss хуучин утгыг invalidation-ийн дараа дахин set хийх race бий. Freshness нь чухал бол богино bounded TTL, versioned key (`updatedAt`/version), transaction outbox + invalidation event, эсвэл write-through-ийн failure contract ашигла; cache invalidation алдаанд alert/repair ажиллуул.

> 🔑 **Trade-off (Module 14-01):** богино TTL = шинэ өгөгдөл, гэхдээ cache бага үр дүнтэй (олон miss). Урт TTL = хурдан, гэхдээ хуучин өгөгдөл. Нөхцлөөс хамаарч сонгоно (жнь: үнийн мэдээлэл богино TTL, профайлын зураг урт TTL).

### Cache-д аюулгүй өгөгдөл хадгалах

- Authorization-аа **cache hit-ийн өмнө** шалга; cache нь access-control boundary биш.
- Multi-tenant системд key-д tenant/user scope оруул (`tenant:${tenantId}:user:${id}`), эс тэгвээс өөр tenant-ийн өгөгдөл алдагдаж болно.
- Password hash, token, session secret, бүтэн private record-ийг cache-д бүү хуул; зөвхөн хэрэгтэй safe DTO/field-ээ богино TTL-тэй хадгал.
- Cache key-д raw URL/query/user input шууд бүү ашигла; normalize хийж хэмжээ/тэмдэгтийн хязгаар тавь.
- Олноор зэрэг miss үүсэх **cache stampede**-д request coalescing/single-flight, jitter-тэй TTL, stale-while-revalidate зэрэг хамгаалалт үнэл.
- Redis/network унавал ямар query-г DB рүү fallback хийх, аль хүсэлтэд load shedding/503 өгөхийг тогтоож, cache-гүй замаа load test хий.

---

## 6. CDN — Content Delivery Network

**CDN** бол дэлхий даяар тархсан серверүүдийн сүлжээ — статик файл (зураг, видео, CSS, JS)-ийг **хэрэглэгчид ойр** серверээс хүргэнэ.

```
CDN-гүй: Хэрэглэгч → алсын origin
CDN hit: Хэрэглэгч → ойрын edge; miss/revalidation бол origin руу
```

Latency нь route, ISP, protocol, edge location, cache status, payload-аас хамаарна. CDN нь private/dynamic response-ийг key/header/cookie policy-гүй cache хийвэл data leak үүсгэж болно; `Cache-Control`, `Vary`, signed URL/cookie, purge ба tenant key-г review хийнэ.

**CDN юунд тохирох вэ:**
- 🖼️ Зураг, видео, файл.
- 📄 Статик frontend (Module 10-07-ийн Vercel дотроо CDN ашигладаг!).
- 🌍 Дэлхийн хэрэглэгчид.

> CDN нь "статик контентын cache, газарзүйн хувьд тараасан". Module 14-01-ийн "тив хоорондын latency"-г багасгана. Жишээ: Cloudflare, AWS CloudFront. Vercel/Netlify дотроо CDN-тэй.

---

## 7. Caching-ийн давхаргууд (нэгтгэл)

Бодит систем олон түвшинд cache хийдэг:

```
Browser cache (хэрэглэгчийн төхөөрөмж)
   ↓
CDN (статик файл, газарзүйн)
   ↓
Load balancer / API cache
   ↓
Application cache (Redis — өгөгдөл)
   ↓
Database cache (DB дотоод)
```

> Түвшин бүр ачааллыг доош нь багасгана. Хэрэглэгчид ойр cache (browser, CDN) хамгийн хурдан.

---

## 📝 Дүгнэлт

- **Cache** — байнга хэрэглэх өгөгдлийг хурдан газар (санах ой) түр хадгалах. Хамгийн хурдан query бол хийдэггүй query.
- Read-heavy access pattern-д үр дүнтэй байж болно — hit ratio, freshness, DB ачааллаар батална.
- **Redis** — in-memory key-value cache. **Cache hit** (байсан) vs **miss** (DB-ээс авч хадгалах).
- Стратеги: **cache-aside** (түгээмэл), write-through, write-back.
- **Cache invalidation** — хуучин (stale) өгөгдлийн асуудал. Шийдэл: **TTL** (хугацаа) эсвэл write-ийн үед **invalidate**. Trade-off.
- Cache нь authorization-ийг орлохгүй: tenant-scoped key, safe DTO, secret хориг, stampede/failure policy зайлшгүй төлөвлө.
- **CDN** — статик файлыг хэрэглэгчид ойр серверээс (газарзүйн cache). Зураг, frontend.
- Бодит систем олон давхарга cache хийдэг.

---

## ✅ Дасгал

1. Cache hit ба cache miss гэж юу вэ? Cache-aside урсгалыг тайлбарла.
2. Redis-ээр `getUser` функц бич (cache-aside, TTL-тэй).
3. Cache invalidation асуудлыг жишээгээр тайлбарла. 2 шийдэл хэл.
4. TTL богино vs урт — ямар trade-off вэ?
5. CDN юунд тохирох вэ? Module 14-01-ийн ямар latency-г багасгадаг вэ?
6. Бод: чиний апп-ийн аль өгөгдлийг cache хийвэл хамгийн их үр дүнтэй вэ (read-heavy)?
7. Multi-tenant private profile cache-д key, field allowlist, authorization-аа хэрхэн хийхийг зур.

---

➡️ Дараагийн хичээл: [`04-database-scaling.md`](./04-database-scaling.md)
