# REV · Хичээлүүд

Өөрийн жижиг файл/протокол болон source мэдэгдэх arithmetic function-ийг шинжлэх зам. Observation,inference,source confirmation,runtime evidence-ийг тусад нь хадгална.

[Төлөвлөгөө](PLAN.md) · [Эхүүд](SOURCES.md) · [Суултууд](SESSIONS.md) · [Шалгуур](CHECKPOINT.md) · [Бэлтгэлийн хил](BUILD_STATUS.md) · [Нийт сан](../../README.md)

8 бүтэн нэгжийн тайлбар, багшийн жишээ, шийдээгүй ажил бэлтгэгдсэн. Өмнөх PLAN-ийн хамралтыг хадгалсан; бүх runtime лабораторийг ажилласан гэж үзэхгүй. Доорх дарааллаар нэг гол ажлаа сонго.

[Багшийн лаборатори: эх код, команд, хүлээх/бодит гаралт](examples/README.md). Бодит шалгалтын хүрээ ба хийгдээгүй native/live ажлыг [BUILD_STATUS](BUILD_STATUS.md)-оос ялгаж унш.

| Нэгж | Агуулга | Төлөвлөсөн өөрийн бүтээл |
| --- | --- | --- |
| [REV-01](lessons/REV-01.md) | Bytes, encoding, offsets, hypothesis | Byte map, endian/encoding таамаглал, ялгах дараагийн туршилт |
| [REV-02](lessons/REV-02.md) | File layout ба parser | Хязгаар шалгадаг read-only parser, malformed/overflow/UTF-8 тест |
| [REV-03](lessons/REV-03.md) | Executable format, section, import/symbol | Header field map; file offset, RVA, VA-г жишээгээр ялгах |
| [REV-04](lessons/REV-04.md) | Instruction, register, stack, calling convention | Input→register/memory→return trace, architecture/ABI assumption |
| [REV-05](lessons/REV-05.md) | Control flow ба decompiler | Function graph, source-той тулгасан таамаглал, буруу inference-ийн нэг кейс |
| [REV-06](lessons/REV-06.md) | Dynamic observation ба optimized code | Static таамаглалын runtime шалгалт, compiler optimization-ийн алдагдсан source detail |
| [REV-07](lessons/REV-07.md) | Local protocol ба differential analysis | Framing/state-ийн жижиг spec, parser, invalid/truncated message-ийн тест |
| [REV-08](lessons/REV-08.md) | Шинжилгээний бүтээл ба хамгаалалт | Баримттай тайлан, read-only tool, шинэ кейс, дараах давтлага |
