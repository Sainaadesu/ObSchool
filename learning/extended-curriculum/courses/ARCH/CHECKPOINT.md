# ARCH · Нотолгоо ба төгсөх шалгуур

[Курс](README.md) · [Нэгдсэн үнэлгээ](../../ASSESSMENT.md) · [Суулт](SESSIONS.md)

Дөрвөн хэмжээс тус бүр 0–2; ≥7/8, арга хэрэглэх/өөр нөхцөлд шилжүүлэх тус бүр 2. Хүснэгтийн зайлшгүй нөхцөлийг тоон дунджаар нөхөхгүй. Багшийн жишээ ба AI код нь суралцагчийн бие даасан бүтээл биш.

| Нэгж | Зайлшгүй шалгах зүйл | Хадгалах бүтээл |
| --- | --- | --- |
| [ARCH-01](lessons/ARCH-01.md) | user/data boundary,functional/quality,assumptions,measurable acceptance ба out-of-scope ил | Functional/nonfunctional шаардлага, scope, assumption, acceptance |
| [ARCH-02](lessons/ARCH-02.md) | 2workload,units,average vs percentile,storage overhead,stable-boundary assumptions ба measurement plan ил | Хоёр зохиомол workload, хэмжих төлөвлөгөө, тооцооны хязгаар |
| [ARCH-03](lessons/ARCH-03.md) | component responsibilities,trust/data boundary,API success/error/permission,idempotency,ADR options/consequences/revisit trigger | Context/component/data-flow зураг, API гэрээ, ADR |
| [ARCH-04](lessons/ARCH-04.md) | schema/key/constraint,invariant,concurrency contract,transaction boundary,request-level negative permission cases | Schema/constraint, transaction boundary, permission matrix |
| [ARCH-05](lessons/ARCH-05.md) | нэг хэрэгцээнд тулгасан сонголт,TTL/stale эсвэл retry/dedup,key ownership,negative cases,crash gap ил | Cache invalidation/TTL эсвэл queue retry-ийн нэг сонголт ба тест |
| [ARCH-06](lessons/ARCH-06.md) | bottleneck evidence/assumption,replication/partition ялгаа,hot key,consistency/failure cost,measurement/rollback plan | Нэг scale хувилбарын нөхцөл, consistency/failure trade-off |
| [ARCH-07](lessons/ARCH-07.md) | SLI numerator/denominator/window,SLO/alert,response correctness,RPO/RTO,isolated restore plan ба actual/pending ялгаа | Хэмжүүр/alert, restore rehearsal-ийн төлөвлөгөө, failure matrix |
| [ARCH-08](lessons/ARCH-08.md) | threat/data boundary,request permission,privacy lifecycle,keyboard+label/error path,cost variables ба mandatory gates ил | Threat/permission/өгөгдөл хадгалах дүрэм, keyboard урсгал, зардлын хувьсагч |
| [ARCH-09](lessons/ARCH-09.md) | falsifiable hypothesis,executable boundary,negative/control cases,actual commands/raw data эсвэл pending,predict/observe distinction | Команд, хэмжилт, environment, ажигласан ба туршаагүй хүрээ |
| [ARCH-10](lessons/ARCH-10.md) | coherent dossier,requirement/evidence mapping,new assumption decision,mandatory gates,actual/pending boundary ба later recall ил | Зураг, ADR, нотолгоо, шинэчилсэн шийдвэр, дараах давтлага |

## Нэгдсэн бүтээл

Сүүлийн [ARCH-10](lessons/ARCH-10.md)-ийн өөрчилсөн кейсийг өмнөх нэгжүүдийн өөрийн artifact-тай холбо. Шинэ нөхцөлд хүчинтэй хэвээр ба хүчингүй болсон таамаглалаа нэрлэ. Үр дүнг тайлбар, эсрэг кейс, эх ба бодит ажиллуулалтын хилтэй хамгаал. Capstone сайн байсан нь харуулаагүй өмнөх бүх чадварыг автоматаар батлахгүй.

## Ажиллуулалтын хил

2026-11-13-нд synthetic scoped-cache prototype-ийн request бүрийн эрх шалгалт, cross-user deny, revoked/deleted source deny, TTL expiry ба input хадгалах тестийг бодитоор ажиллуулав. Capacity formula-ийн арифметик шалгасан; real HTTP/DB load, latency SLO, cloud, replica, backup/restore, keyboard/WCAG conformance, production permission audit хийгдээгүй.

Executable source нэмсэн бол тухайн өөрийн source-ийн coverage ≥80%, зайлшгүй зөв/буруу оролт, integrity, failure кейстэй байна. Model checking, trace болон coverage нь өөр өөр нотолгоо. Бодит command/version/input/output үгүй бол runtime шалгуур хүлээгдэнэ; материал бэлэн байдлыг суралцагчийн тэнцсэн төлөв болгохгүй.
