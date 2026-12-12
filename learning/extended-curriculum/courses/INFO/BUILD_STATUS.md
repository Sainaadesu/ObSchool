# INFO · Материалын бэлтгэл

Эх бэлтгэсэн: **2026-11-12**. Хоёр дахь тусдаа редакц/педагогикийн аудит ба бодит fixture шалгалт: **2026-11-13**. **8/8 бүтэн нэгж**, SESSIONS, CHECKPOINT, manifest ба багшийн лаборатори README бэлэн. Материалын төлөв `verified_with_limits`; суралцагчийн эзэмшлийн төлөв биш.

Аудитаар бодит объект → үйлдэл → нэр/тэмдэг, prerequisite, worked example, эсрэг кейс, шийдээгүй өөрчилсөн ажил, үнэлгээний уялдааг тулгав. Эх нээсэн анхны 2026-11-12 огноог хичээлд хадгалсан; дараагийн шалгалтыг түүгээр буцааж огноолоогүй.

2026-11-13-нд finite probability normalization, entropy, H(X|Y), MI, prefix code round-trip ба invalid/truncated stream, deterministic parity/majority fixture-ийн тестийг бодитоор ажиллуулав. Huffman модын гар тооцоо, coding/capacity theorem-ийн тайлбар нь тусдаа; real channel, asymptotic proof эсвэл cryptographic integrity шалгаагүй.

[Багшийн лаборатори](examples/README.md) · [Команд, raw log, coverage ба review-ийн нэгдсэн нотолгоо](../../research-notes/finish-cs-verification.md). Python-ийн өөрийн executable source найман файлд line coverage тус бүр ≥80%; tests ба script runner-ийг denominator-т оруулаагүй. Spawned child доторх coverage автоматаар цугласан гэж үзээгүй. FORM-ийн TLA+ model checking нь Python coverage биш.

Бэлтгэл нь суралцагчийн бие даасан ажил биш. Root PROGRESS болон хувийн READING-д бичилт хийгээгүй. Өмнөх PLAN/SOURCES-ийг түүхэн төлөвлөгөөний эх хэвээр хадгалсан; одоогийн бэлэн байдал ба runtime хүрээг энэ файл, хичээлүүд, дээрх evidence report-оос уншина.
