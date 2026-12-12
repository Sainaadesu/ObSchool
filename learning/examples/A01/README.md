# A01 — Нэг суудал, давталт, query/cache-ийн ойлголтын симуляц

[booking.py](booking.py) нь deterministic Python state model; thread-safe service эсвэл PostgreSQL app биш.
`State` ба `reserve` нь оролтын state-ийг өөрчлөхгүй шинэ record буцаана.
Key/payload conflict, same-key receipt, sold-out behavior-ийг нэг event-ийн жижиг хүрээнд үзүүлнэ.
Бодит системд tenant/event/operation/user scope ба payload hash хэрэгтэй.

Хичээл: [A01-01](../../lessons/A01/A01-01.md), [A01-02](../../lessons/A01/A01-02.md), [A01-03](../../lessons/A01/A01-03.md).
Repo root-оос:

```powershell
& C:\Python314\python.exe -X utf8 learning/examples/A01/booking.py
& C:\Python314\python.exe -X utf8 -m unittest discover -s learning/examples/A01 -p 'test_*.py'
& C:\Python314\python.exe -X utf8 -m cProfile -s cumulative learning/examples/A01/booking.py
```

2026-11-06, Python 3.14.3: гурван command ажилласан; 7 тест OK.
Буруу interleaving `(remaining=0, confirmations=2)`; sequential retry нэг суудлыг дахин багасгаагүй.
Fraction/bool суудлын тоо, хоосон/төрөл буруу user/key-г validation хориглосон.
Profile хүснэгтэд энэ жижиг demo-ийн startup/import cost их; production bottleneck тогтоогоогүй.

Summary equality=True; хэвлэсэн row visits 2000→120 нь sort-ийн **дараах** scan/group/lookup-ийн хязгаарласан тоолол.
Sorted/groupby-ийн sort cost, memory, бүх function overhead ороогүй.
Тиймээс 16.7× бодит хурд эсвэл нийт O(n+q) гэж дүгнэхгүй.
`cache_key` нь tenant/version/query-ийн tuple л үүсгэнэ; real cache хадгалалт/invalidation байхгүй.
Cache correctness, stale response, ACL revoke, service unavailable нь суралцагчийн бодит сорилд үлдэнэ.

Бодит A01 gate: тусдаа PostgreSQL connection-оор зэрэг хүсэлт, атомик update/lock/isolation, commit/response failure retry.
Дараа нь before/after query/load хэмжилт, tenant/freshness cache cases, хоёр дизайны tradeoff.
Энэ demo-ийн тестүүд тэдгээр runtime requirement-ийг орлохгүй.
Өөрийн source coverage ≥80% ба mandatory concurrency/permission/data-integrity кейсийг тусад нь батал.
[BUILD_STATUS](../../BUILD_STATUS.md)-д орчны бодит хүрээ/хэмжилтийг тулга.

## A01-04 — бодит хоёр PostgreSQL connection

[Хичээл](../../lessons/A01/A01-04.md) · [Тусгаарласан ажиллах гүүр](quality-bridge/README.md). Зориудын oversell, атомик receipt, rollback/replay/conflict, бүх transaction retry; learner project-ийн бэлэн шийдэл биш.
