# PAR — Зэрэгцээ тооцоолол

[Нэгдсэн зам](../../README.md) · [Эхүүд](SOURCES.md) · [Үнэлгээ](../../ASSESSMENT.md)

Төлөвлөгөө · 2026-11-11. **8 нэгж, 32–48 цаг.** Энэ цаг нь зохиогчийн баримжаа. Одоогоор benchmark, GPU run, суралцагчийн гүйцэтгэл байхгүй.

## Нэг бодлого, хоёр гүйцэтгэл

Номын сангийн зохиомол 100 мянган бичлэгийн үгийг тоолъё. Эхлээд нэг worker бүх мөрийг боловсруулна. Дараа нь дөрвөн хэсэгт хуваагаад эцэст нь нийлүүлнэ. Хуваах, зөөх, хүлээх, нийлүүлэхэд бас хугацаа орно. Энэ хугацааг тооцож үзсэний дараа parallel speedup гэсэн нэрийг өгнө.

Төгсөхөд ажлыг задлах, shared-state алдааг илрүүлэх, үр дүнг serial baseline-тай тулгах, өөрийн машин дээр давтагдах performance тайлан гаргах чадвартай болно. GPU-ийн execution/data-transfer model-ийг ойлгох суурь орно; бодит GPU байхгүй бол GPU performance-ийн баталгаа шаардахгүй.

## Суурь ба орчны нөхөлт

- [C02](../../../lessons/C02/C02-03.md): функц, өгөгдөл, тест, алдаа; ижил оролтод ижил гаралттай serial хувилбар бүтээх.
- [C03](../../../lessons/C03/C03-02.md): complexity, list/map, reduction-ийн эхлэл.
- [C04](../../../lessons/C04/C04-01.md): process/thread, санах ой, I/O, blocking. CPU-bound ба I/O-bound ялгааг жижиг хугацааны зурагт тайлбарлана.
- Нэг ба олон worker-ийн хугацааны харьцаа, дундаж/тархалт, хувь. Amdahl-ийн формулын өмнө 10 алхмын хэд нь зэрэг болохгүйг гараар тоолуулна.
- Суурь lab CPU дээр байна. Python process pool ашиглаж эхэлж болно; C/OpenMP/CUDA сонговол memory layout, build/runtime-ийн нэмэлт нөхөлтийг тусад нь төсөвлөнө. GPU худалдаж авах, төлбөртэй instance нээх шаардлагагүй.

## Заах арга

Хурднаас өмнө зөв байдлыг тогтооно. Багш нэг reduction-ийг гараар үзүүлж, суралцагч өөр өгөгдөл дээр partition/merge дүрэм гаргана. Ганц run-ий хугацааг “сайжирсан” гэж үзэхгүй: ижил оролт, environment, warm-up, давталт, workers, хэмжсэн хэсгийг тайлагнана.

Shared-state bug-ийг deterministic interleaving хүснэгтээр эхэлж тайлбарлана. Санамсаргүйгээр нэг ч алдаа гараагүй run нь race-free proof биш. Зөвхөн tool суулгах, CPU/GPU нэр цээжлэх хичээл болохгүй.

## Нэгжүүд

| ID | Ойлголт | Заах үйлдэл | Өөрийн ажил ба нотолгоо | Цаг |
| --- | --- | --- | --- | --- |
| PAR-01 | Serial baseline, work ба span | Нэг ажлын dependency-тай алхмуудыг карт болгон байрлуулна | Зөв serial програм, input/output contract, хэмжих boundary | 4–6 |
| PAR-02 | Data/task parallelism | Нэг өгөгдлийг хэсэглэх ба өөр өөр ажил өгөх хоёр загварыг харьцуулна | Partition/merge загвар, хоосон ба тэгш бус хэсгийн тест | 4–6 |
| PAR-03 | Processes, threads, task scheduling | Worker үүсэх, өгөгдөл дамжих, үр дүн ирэх урсгалыг зурна | Тогтсон worker-той CPU lab, error/shutdown/resource handling | 4–6 |
| PAR-04 | Race, lock, immutable/result merge | Алхам хоорондын shared counter update-ийг гараар interleave хийнэ | Race-ийн эсрэг жишээ, lock эсвэл тусдаа үр дүн нийлүүлэх засвар | 4–6 |
| PAR-05 | Locality, memory bandwidth, granularity | Жижиг/том chunk ба serialization cost-ийг тусад нь хэмжих төлөвлөгөө гаргана | Chunk-size sweep, throughput/latency/overhead тайлан | 4–6 |
| PAR-06 | Scalability, Amdahl, measurement | Зэрэг болохгүй хэсгийг хугацааны туузанд тэмдэглээд worker нэмэх таамаглал гаргана | 1/2/боломжтой worker-ийн давтагдсан benchmark, зөв baseline ба хязгаар | 4–6 |
| PAR-07 | GPU model, SIMT, transfer ба branching | Ижил тооцооны CPU/GPU timeline, host/device санах ойг зурна | GPU-д тохирох/тохирохгүй кейсийн үндэслэл; төхөөрөмж байвал optional run-ийг тусад нь тэмдэглэх | 4–6 |
| PAR-08 | Тооцооны бүтээл ба хамгаалалт | Өмнөх pipeline-ийг нэгтгэж input size/partition/precision-ийг өөрчилнө | Correctness+performance report, шинэ нөхцөлийн засвар, хожмын давтлага | 4–6 |

Нийт **8 × 4–6 = 32–48 цаг**. Нэгжүүдийн код эцсийн бүтээлд хуримтлагдана; унших, feedback, богино хожмын давтлага энэ цагт орсон. Нэг суулт 30–60 минут байж болно.

## Гол бүтээл ба тэнцэх нөхцөл

Бүтээл: үг/давтамжийн тооцоо эсвэл ижил хязгаартай numeric reduction. Өөрийн serial baseline, хоёр partition strategy, өөр worker count-ийн туршилттай байна. Авсан source/library-ийн хувь нэмрийг ялгана.

- Serial ба parallel үр дүн тэнцүү; floating-point бол tolerance ба нийлүүлэх дарааллын нөлөөг тайлбарласан байна.
- Empty, uneven partition, worker failure, resource cleanup-ийн кейстэй байна.
- Benchmark нь оролт, машин, runtime/version, workers, давталт, хэмжсэн хугацааны boundary-г хадгална.
- Хурдассангүй гэдэг үр дүнг зөвшөөрнө; өгөгдөл зөөх/serial fraction/тооцооны хэмжээний шалтгаанаар тайлбарлана.
- Өөр хэмжээ/partition-ийн шинэ кейс дээр зөв байдал ба хугацааны таамаглалаа шалгана.
- 1–2 долоо хоногийн дараа шинэ race trace ба GPU transfer-ийн кейсийг тэмдэглэлгүй шинжилнэ; богино ажлын цаг PAR-08-д багтсан.

Өөрийн executable source coverage ≥80%-ийг хэмжсэн хүрээтэй нь тайлагнана. Энэ хувь race-free, deadlock-free эсвэл scalability proof биш.

## Зайлшгүй ялгах зүйл

- Concurrency нь олон ажлын ахиц давхцах тухай; бодит parallel execution ба async I/O-г түүнтэй адилтгахгүй.
- Thread нэмэхэд бүх runtime/ажил CPU дээр автоматаар хурдасдаггүй. CPython-ийн build, extension, interpreter-ийн сонголтыг бодит орчинд шалгана.
- GPU kernel-ийн хугацааг data transfer/initialization-гүй хэмжсэн бол end-to-end гэж нэрлэхгүй.
- Нэг машины хурдны үр дүнг бүх төхөөрөмжид ерөнхийлөхгүй.
- SIMD/SIMT, lock, distributed messaging-ийн төстэй нэрсийг ижил механизм гэж үзэхгүй.

## Дараагийн сонголт

GPU kernel implementation, vectorization, cache coherence, distributed parallel jobs-ийг шаардлагатай C/C++/linear algebra/hardware нөхөлттэй тусдаа төлөвлөнө. [DIST](../DIST/PLAN.md) олон процесс/сүлжээний failure model-д, [ARCH](../ARCH/PLAN.md) bottleneck-ийн системийн шийдвэрт холбогдоно.
