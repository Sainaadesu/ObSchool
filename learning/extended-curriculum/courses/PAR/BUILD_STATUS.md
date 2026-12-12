# PAR · Материалын бэлтгэл

Эх бэлтгэсэн: **2026-11-12**. Хоёр дахь тусдаа редакц/педагогикийн аудит ба бодит fixture шалгалт: **2026-11-13**. **8/8 бүтэн нэгж**, SESSIONS, CHECKPOINT, manifest ба багшийн лаборатори README бэлэн. Материалын төлөв `verified_with_limits`; суралцагчийн эзэмшлийн төлөв биш.

Аудитаар бодит объект → үйлдэл → нэр/тэмдэг, prerequisite, worked example, эсрэг кейс, шийдээгүй өөрчилсөн ажил, үнэлгээний уялдааг тулгав. Эх нээсэн анхны 2026-11-12 огноог хичээлд хадгалсан; дараагийн шалгалтыг түүгээр буцааж огноолоогүй.

2026-11-13-нд бодит ProcessPoolExecutor-ийн 2 worker integration, serial equality, empty/uneven partition, worker TypeError ба shutdown-ийн дараах дахин run шалгав. Serial/1/2 worker, chunk 8/32 гэсэн 15 cold benchmark run бүгд oracle-тай таарсан. Энэ нь нэг Windows CPU-ийн synthetic workload; GPU/kernel, hardware counter, бодит shared-state race stress, бүх төхөөрөмжийн scalability шалгаагүй.

[Багшийн лаборатори](examples/README.md) · [Команд, raw log, coverage ба review-ийн нэгдсэн нотолгоо](../../research-notes/finish-cs-verification.md). Python-ийн өөрийн executable source найман файлд line coverage тус бүр ≥80%; tests ба script runner-ийг denominator-т оруулаагүй. Spawned child доторх coverage автоматаар цугласан гэж үзээгүй. FORM-ийн TLA+ model checking нь Python coverage биш.

Бэлтгэл нь суралцагчийн бие даасан ажил биш. Root PROGRESS болон хувийн READING-д бичилт хийгээгүй. Өмнөх PLAN/SOURCES-ийг түүхэн төлөвлөгөөний эх хэвээр хадгалсан; одоогийн бэлэн байдал ба runtime хүрээг энэ файл, хичээлүүд, дээрх evidence report-оос уншина.
