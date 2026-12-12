# ARCH · Хичээлүүд

Хувийн номын сангаас зохиомол жижиг үйлчилгээнд шилжих2workload-аар architecture-ийн шийдвэрийг requirement,data,failure,evidence,cost-той холбоно.

[Төлөвлөгөө](PLAN.md) · [Эхүүд](SOURCES.md) · [Суултууд](SESSIONS.md) · [Шалгуур](CHECKPOINT.md) · [Бэлтгэлийн хил](BUILD_STATUS.md) · [Нийт сан](../../README.md)

10 бүтэн нэгжийн тайлбар, багшийн жишээ, шийдээгүй ажил бэлтгэгдсэн. Өмнөх PLAN-ийн хамралтыг хадгалсан; бүх runtime лабораторийг ажилласан гэж үзэхгүй. Доорх дарааллаар нэг гол ажлаа сонго.

[Багшийн лаборатори: эх код, команд, хүлээх/бодит гаралт](examples/README.md). Бодит шалгалтын хүрээ ба хийгдээгүй native/live ажлыг [BUILD_STATUS](BUILD_STATUS.md)-оос ялгаж унш.

| Нэгж | Агуулга | Төлөвлөсөн өөрийн бүтээл |
| --- | --- | --- |
| [ARCH-01](lessons/ARCH-01.md) | Хэрэгцээ, boundary, quality attributes | Functional/nonfunctional шаардлага, scope, assumption, acceptance |
| [ARCH-02](lessons/ARCH-02.md) | Ачаалал, latency, capacity | Хоёр зохиомол workload, хэмжих төлөвлөгөө, тооцооны хязгаар |
| [ARCH-03](lessons/ARCH-03.md) | Энгийн architecture ба interface | Context/component/data-flow зураг, API гэрээ, ADR |
| [ARCH-04](lessons/ARCH-04.md) | Data model, transaction, consistency | Schema/constraint, transaction boundary, permission matrix |
| [ARCH-05](lessons/ARCH-05.md) | Cache, queue, async workflow | Cache invalidation/TTL эсвэл queue retry-ийн нэг сонголт ба тест |
| [ARCH-06](lessons/ARCH-06.md) | Replication, partitioning, scaling | Нэг scale хувилбарын нөхцөл, consistency/failure trade-off |
| [ARCH-07](lessons/ARCH-07.md) | Reliability, recovery, observability | Хэмжүүр/alert, restore rehearsal-ийн төлөвлөгөө, failure matrix |
| [ARCH-08](lessons/ARCH-08.md) | Security, privacy, accessibility, cost | Threat/permission/өгөгдөл хадгалах дүрэм, keyboard урсгал, зардлын хувьсагч |
| [ARCH-09](lessons/ARCH-09.md) | Prototype ба хэмжилт | Команд, хэмжилт, environment, ажигласан ба туршаагүй хүрээ |
| [ARCH-10](lessons/ARCH-10.md) | Architecture review ба шинэ нөхцөл | Зураг, ADR, нотолгоо, шинэчилсэн шийдвэр, дараах давтлага |
