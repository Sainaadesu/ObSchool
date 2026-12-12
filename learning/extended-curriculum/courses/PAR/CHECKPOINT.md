# PAR · Нотолгоо ба төгсөх шалгуур

[Курс](README.md) · [Нэгдсэн үнэлгээ](../../ASSESSMENT.md) · [Суулт](SESSIONS.md)

Дөрвөн хэмжээс тус бүр 0–2; ≥7/8, арга хэрэглэх/өөр нөхцөлд шилжүүлэх тус бүр 2. Хүснэгтийн зайлшгүй нөхцөлийг тоон дунджаар нөхөхгүй. Багшийн жишээ ба AI код нь суралцагчийн бие даасан бүтээл биш.

| Нэгж | Зайлшгүй шалгах зүйл | Хадгалах бүтээл |
| --- | --- | --- |
| [PAR-01](lessons/PAR-01.md) | зөв baseline, input/output contract, DAG, units бүхий work/span, concurrency/parallel ба boundary ялгаа ил | Зөв serial програм, input/output contract, хэмжих boundary |
| [PAR-02](lessons/PAR-02.md) | partition conservation, no duplication, empty identity, weighted merge ба ordering/precision нөхцөл тодорхой | Partition/merge загвар, хоосон ба тэгш бус хэсгийн тест |
| [PAR-03](lessons/PAR-03.md) | main guard/top-level worker, bounded pool, actual exception propagation, cleanup/rerun, result ordering ил | Тогтсон worker-той CPU lab, error/shutdown/resource handling |
| [PAR-04](lessons/PAR-04.md) | бодит interleaving counterexample, critical section scope, зассан trace, lock/deadlock ба external-effect limits | Race-ийн эсрэг жишээ, lock эсвэл тусдаа үр дүн нийлүүлэх засвар |
| [PAR-05](lessons/PAR-05.md) | chunk sweep raw data, ижил baseline/input, end-to-end boundary, skew/serialization/locality таамаглалыг хэмжилтээс ялгасан | Chunk-size sweep, throughput/latency/overhead тайлан |
| [PAR-06](lessons/PAR-06.md) | Amdahl variables/units/assumptions,1/2 worker repeat evidence, baseline equality, raw timing ба honest non-speedup report | 1/2/боломжтой worker-ийн давтагдсан benchmark, зөв baseline ба хязгаар |
| [PAR-07](lessons/PAR-07.md) | host/device timeline, SIMT/thread/block/grid, bounds/branching, transfer-inclusive comparison, optional runtime boundary | GPU-д тохирох/тохирохгүй кейсийн үндэслэл; төхөөрөмж байвал optional run-ийг тусад нь тэмдэглэх |
| [PAR-08](lessons/PAR-08.md) | serial/parallel equality,2 partition strategies, empty/uneven/failure/cleanup, repeated raw benchmark, new condition ба coverage/runtime scope | Correctness+performance report, шинэ нөхцөлийн засвар, хожмын давтлага |

## Нэгдсэн бүтээл

Сүүлийн [PAR-08](lessons/PAR-08.md)-ийн өөрчилсөн кейсийг өмнөх нэгжүүдийн өөрийн artifact-тай холбо. Шинэ нөхцөлд хүчинтэй хэвээр ба хүчингүй болсон таамаглалаа нэрлэ. Үр дүнг тайлбар, эсрэг кейс, эх ба бодит ажиллуулалтын хилтэй хамгаал. Capstone сайн байсан нь харуулаагүй өмнөх бүх чадварыг автоматаар батлахгүй.

## Ажиллуулалтын хил

2026-11-13-нд бодит ProcessPoolExecutor-ийн 2 worker integration, serial equality, empty/uneven partition, worker TypeError ба shutdown-ийн дараах дахин run шалгав. Serial/1/2 worker, chunk 8/32 гэсэн 15 cold benchmark run бүгд oracle-тай таарсан. Энэ нь нэг Windows CPU-ийн synthetic workload; GPU/kernel, hardware counter, бодит shared-state race stress, бүх төхөөрөмжийн scalability шалгаагүй.

Executable source нэмсэн бол тухайн өөрийн source-ийн coverage ≥80%, зайлшгүй зөв/буруу оролт, integrity, failure кейстэй байна. Model checking, trace болон coverage нь өөр өөр нотолгоо. Бодит command/version/input/output үгүй бол runtime шалгуур хүлээгдэнэ; материал бэлэн байдлыг суралцагчийн тэнцсэн төлөв болгохгүй.
