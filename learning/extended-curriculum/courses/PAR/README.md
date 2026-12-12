# PAR · Хичээлүүд

Үг/давтамжийн жижиг тооцоог эхлээд зөв serial хувилбараар тогтоож, partition/merge, process pool, race ба хэмжилтийг судална.

[Төлөвлөгөө](PLAN.md) · [Эхүүд](SOURCES.md) · [Суултууд](SESSIONS.md) · [Шалгуур](CHECKPOINT.md) · [Бэлтгэлийн хил](BUILD_STATUS.md) · [Нийт сан](../../README.md)

8 бүтэн нэгжийн тайлбар, багшийн жишээ, шийдээгүй ажил бэлтгэгдсэн. Өмнөх PLAN-ийн хамралтыг хадгалсан; бүх runtime лабораторийг ажилласан гэж үзэхгүй. Доорх дарааллаар нэг гол ажлаа сонго.

[Багшийн лаборатори: эх код, команд, хүлээх/бодит гаралт](examples/README.md). Бодит шалгалтын хүрээ ба хийгдээгүй native/live ажлыг [BUILD_STATUS](BUILD_STATUS.md)-оос ялгаж унш.

| Нэгж | Агуулга | Төлөвлөсөн өөрийн бүтээл |
| --- | --- | --- |
| [PAR-01](lessons/PAR-01.md) | Serial baseline, work ба span | Зөв serial програм, input/output contract, хэмжих boundary |
| [PAR-02](lessons/PAR-02.md) | Data/task parallelism | Partition/merge загвар, хоосон ба тэгш бус хэсгийн тест |
| [PAR-03](lessons/PAR-03.md) | Processes, threads, task scheduling | Тогтсон worker-той CPU lab, error/shutdown/resource handling |
| [PAR-04](lessons/PAR-04.md) | Race, lock, immutable/result merge | Race-ийн эсрэг жишээ, lock эсвэл тусдаа үр дүн нийлүүлэх засвар |
| [PAR-05](lessons/PAR-05.md) | Locality, memory bandwidth, granularity | Chunk-size sweep, throughput/latency/overhead тайлан |
| [PAR-06](lessons/PAR-06.md) | Scalability, Amdahl, measurement | 1/2/боломжтой worker-ийн давтагдсан benchmark, зөв baseline ба хязгаар |
| [PAR-07](lessons/PAR-07.md) | GPU model, SIMT, transfer ба branching | GPU-д тохирох/тохирохгүй кейсийн үндэслэл; төхөөрөмж байвал optional run-ийг тусад нь тэмдэглэх |
| [PAR-08](lessons/PAR-08.md) | Тооцооны бүтээл ба хамгаалалт | Correctness+performance report, шинэ нөхцөлийн засвар, хожмын давтлага |
