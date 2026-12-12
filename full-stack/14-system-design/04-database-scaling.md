# 04 — Database scaling (replication, sharding)

> Сервер scale хийсэн ч ихэнхдээ **database** нь bottleneck (саад) болдог. Энэ хичээлд DB-ийг хэрхэн масштаблахыг үзнэ — system design-ийн хамгийн чухал хэсгүүдийн нэг.

## 🎯 Зорилго

- DB яагаад bottleneck болдог
- Replication (хувилах)
- Sharding (хуваах)
- CAP теорем

---

## 1. Асуудал — DB bottleneck

Module 14-02-д серверийг horizontal scale хийсэн. Гэхдээ бүх сервер **нэг DB** руу хандвал:

```
[Сервер 1, 2, 3, ... 10] → [1 Database] 🔥
                            (бүх ачаалал энд төвлөрнө)
```

DB нь:
- Олон уншилт/бичилтэд удаашрана.
- Нэг машины хязгаарт хүрнэ.
- Унавал бүх систем унана (нэг цэгийн эвдрэл).

Шийдэл: DB-ийг масштаблах. Хоёр гол арга: **replication** ба **sharding**.

---

## 2. Replication — хувилах (read scaling)

**Replication** нь DB-ийн **хуулбар** үүсгэх. Нэг үндсэн (primary/master) + олон хуулбар (replica/slave):

```
              ┌─ [Replica 1] (унших)
[Primary] ────┼─ [Replica 2] (унших)
(бичих)       └─ [Replica 3] (унших)
   │
   └─ өөрчлөлтийг replica-уудад хуулна
```

**Хэрхэн ажилладаг вэ?**
- **Бичих (write)** → зөвхөн **primary** руу.
- **Унших (read)** → олон **replica**-аас (ачаалал хуваагдана).
- Primary өөрчлөлтийг replica-уудад хуулна; sync/async/quorum тохиргооноос latency, lag, data-loss risk хамаарна.

**Давуу тал:**
- 📖 **Read scaling** — replica-safe query-г олон replica-д тарааж болно; read-after-write/freshness шаардлагад lag policy хэрэгтэй.
- 🛡️ **Failover боломж** — health/quorum/leader-election зөв тохируулбал replica-г primary болгож болно.

**Сул тал:**
- ⏱️ **Replication lag** — replica primary-аас бага зэрэг хоцорч магадгүй (хуучин өгөгдөл харж болзошгүй).
- ✍️ Бичилтийг scale хийдэггүй (бүгд primary руу).
- 🔁 **Failover trade-off** — async replica хамгийн сүүлийн write-гүй байж болно; split-brain/fencing, RPO/RTO-г төлөвлөнө.

> 🔑 Replication нь replica lag зөвшөөрөх read-heavy access pattern-д тустай. Transaction/current-state query-г primary/quorum руу route хийх шаардлага гарч болно; connection, failover, cost, RPO/RTO-г хэмжиж сонго.

---

## 3. Sharding — хуваах (write scaling)

**Sharding** нь өгөгдлийг **хэсэг болгон хувааж**, өөр өөр DB (shard)-д хадгалах. Replication нь хуулбар үүсгэдэг бол, sharding нь **хуваадаг**.

```
Хэрэглэгч A-M → [Shard 1] (DB 1)
Хэрэглэгч N-Z → [Shard 2] (DB 2)
```

**Хэрхэн хуваах вэ (shard key):**
- **Range-based** — A-M, N-Z (нэрээр).
- **Hash-based** — userId-ийн hash-аар (жигд тараана).
- **Geographic** — бүс нутгаар (Ази, Европ).

**Давуу тал:**
- ✍️ **Write scaling** — бичилт олон shard-д хуваагдана.
- 💾 **Том өгөгдөл** — нэг машинд багтахгүй өгөгдлийг хуваана.

**Сул тал:**
- 🔧 **Маш нийлмэл** — аль shard-д өгөгдөл байгааг мэдэх ёстой.
- 🔗 **JOIN хэцүү** — shard хооронд холбоо (Module 06-04-ийн JOIN) төвөгтэй.
- ⚖️ **Тэнцвэр** — нэг shard хэт ачаалагдвал (hotspot).

> ⚠️ Sharding бол **хамгийн нийлмэл** шийдэл. Зөвхөн үнэхээр асар том өгөгдөл (нэг машинд багтахгүй) үед хийдэг. Эхэндээ replication + caching-ээр аль болох тэвчинэ. "Sharding бол сүүлчийн шийдэл."

---

## 4. SQL vs NoSQL масштабын хувьд (Module 06-08 сэргээлт)

Module 06-08-ийн SQL vs NoSQL энд дахин хамаатай:

- **PostgreSQL зэрэг SQL** — replication, partitioning, distributed extension/service ашиглан scale хийж болно; cross-shard JOIN/transaction нийлмэл.
- **MongoDB зэрэг document DB** — built-in sharding workflow өгч болно; shard key, hotspot, cross-shard operation, transaction trade-off хэвээр.

> “NoSQL = scale, SQL = transaction” гэж хоёр туйл болгохгүй. Access pattern, consistency/transaction boundary, query/analytics, team operations, managed service-ийн чадвар, хэмжилтээр сонго. Орчин үеийн хоёр талын системүүд аль аль нь replication/sharding/transaction-ийн тодорхой хувилбар дэмждэг.

---

## 5. CAP теорем — тархмал системийн суурь

Тархмал DB-д **CAP теорем** чухал. “Гурваас дурын хоёрыг сонго” гэсэн энгийн зураг нь төөрөгдүүлдэг. **Network partition бодитоор үргэлжилж байх үед** consistency ба availability хоёрыг зэрэг баталгаажуулж болохгүй:

- **C — Consistency (linearizability)** — амжилттай read нь нэг логик хуулбар шиг хамгийн сүүлийн амжилттай write-ийг харна, эсвэл operation fail болно.
- **A — Availability (CAP утгаар)** — non-failing node-д ирсэн хүсэлт бүр эцэст нь non-error хариу авна; хариу хуучин байж болно. Энэ нь “99.99% uptime” metric-тэй адил биш.
- **P — Partition** — node хооронд message алдагдах/хэт удах үед системийн хэсгүүд сална. Энэ бол сонгож асаадаг feature биш, даван туулах failure condition.

```
        C
       / \
      /   \
     A ─── P
```

> 🔑 Partition үед **operation бүрээр** сонголт гарна:
> - Consistency-г хадгалбал quorum хүрэхгүй тал write/read-ээс татгалзаж болно.
> - Availability-г хадгалбал салсан талууд хариулж, зөрчлийг дараа reconcile хийнэ.
> Partition байхгүй энгийн үед систем consistency ба availability хоёуланг өгч болно; latency/consistency trade-off үргэлжилдгийг PACELC санаа нэмж тайлбарладаг.

**Жишээ trade-off:**
- 🏦 Мөнгө шилжүүлэх/суудал захиалах write → давхар зарцуулалт/давхар booking-оос сэргийлж partition үед fail/queue хийх нь ихэвчлэн зөв.
- 👍 Like count/feed ranking → түр хуучин/зөрүүтэй харагдаад reconcile болохыг бүтээгдэхүүн зөвшөөрч болно.

Нэг “банк” систем дотор ч баланс харуулах, transfer commit хийх хоёр operation өөр policy-той байж болно. CAP нь ACID-тай ижил ойлголт биш.

---

## 6. Eventual consistency

**Eventual consistency** гэдэг нь шинэ write хийхээ больсон нөхцөлд replicas эцэстээ нэг утгад converge болох model. Хэдий хугацаанд, conflict-ийг яаж шийдэхийг дан нэр нь хэлэхгүй.

```
Хэрэглэгч пост like дарав
→ Нэг node шууд шинэчлэгдэв
→ Бусад node хэдэн миллисекундын дараа шинэчлэгдэнэ
→ Эцэстээ бүгд ижил (eventual)
```

> Read-your-writes, monotonic reads, causal consistency зэрэг session guarantee хэрэгтэй эсэхээ тусад нь тогтоо. Жишээ нь user өөрийн шинэ постоо шууд харах боловч бусдын feed хэдэн секунд хоцорч болно.

---

## 7. DB scaling-ийн зам (нэгтгэл)

```
1. SLO + metric + slow query/profile хэмжих
2. Query/index/schema/connection pool болон vertical resource-оо оновчлох
3. Access pattern-аас хамаарч cache эсвэл read replica турших
4. Capacity/availability шаардвал partitioning/sharding/managed distributed DB үнэлэх
5. Load/failover/restore test-ээр батлах
```

> 🔑 Нэг universal дараалал байхгүй: stale data зөвшөөрөхгүй query-д cache буруу, HA шаардлагад replica cache-аас өмнө хэрэгтэй байж болно. Хамгийн бага нийлмэл шийдлийг хэмжсэн bottleneck ба SLO-д тааруул; sharding-ийг migration/resharding/backup cost-той нь үнэл.

---

## 📝 Дүгнэлт

- Сервер scale хийсэн ч **DB** нь ихэвчлэн bottleneck.
- **Replication** — DB хуулбар (primary бичих, replica унших). **Read scaling**, найдвар. Сул: replication lag, бичилт scale хийдэггүй.
- **Sharding** — өгөгдлийг хувааж олон DB-д (shard key). **Write scaling**, том өгөгдөл. Сул: маш нийлмэл, JOIN хэцүү. Сүүлчийн шийдэл.
- SQL/NoSQL хоёул distributed feature-тэй; data/access/transaction/operations trade-off-оор сонго.
- **CAP:** partition үед linearizable consistency ба CAP availability хоёрыг зэрэг баталгаажуулж болохгүй; operation бүрийн failure policy-г тодорхойл.
- **Eventual consistency** — шинэ write зогсоход converge; convergence хугацаа/session guarantee/conflict policy-г тусад нь тогтоо.
- Дараалал биш decision loop: хэмж → хамгийн бага өөрчлөлт → load/failover/restore test.

---

## ✅ Дасгал

1. Replication ба sharding-ийн ялгааг тайлбарла (хувилах vs хуваах).
2. Replication яагаад read-heavy системд тохирох вэ? Replication lag гэж юу вэ?
3. Sharding яагаад нийлмэл вэ? Shard key гэж юу вэ?
4. CAP теоремыг тайлбарла. Яагаад тархмалд P зайлшгүй вэ?
5. Partition үед банкны transfer, feed like count, нислэгийн seat booking operation тус бүр fail хийх үү эсвэл stale/reconcile хариу өгөх үү — үндэслэ.
6. Cache-before-replica гэсэн universal дараалал яагаад байхгүйг SLO/access pattern-ийн хоёр жишээгээр тайлбарла.

---

➡️ Дараагийн хичээл: [`05-async-queues.md`](./05-async-queues.md)
