# PLT · Хичээлүүд

Нэг жижиг хэлний утга, нэрийн орчин, төрлийн дүрэм яагаад өөр үр дүн үүсгэдгийг судална. Parser бүтээхээс илүү дүрэм ба хэрэгжүүлэлтийн холбоонд төвлөрнө.

[Төлөвлөгөө](PLAN.md) · [Эхүүд](SOURCES.md) · [Суултууд](SESSIONS.md) · [Шалгуур](CHECKPOINT.md) · [Бэлтгэлийн хил](BUILD_STATUS.md) · [Нийт сан](../../README.md)

8 бүтэн нэгжийн тайлбар, багшийн жишээ, шийдээгүй ажил бэлтгэгдсэн. Өмнөх PLAN-ийн хамралтыг хадгалсан; бүх runtime лабораторийг ажилласан гэж үзэхгүй. Доорх дарааллаар нэг гол ажлаа сонго.

[Багшийн лаборатори: эх код, команд, хүлээх/бодит гаралт](examples/README.md). Бодит шалгалтын хүрээ ба хийгдээгүй native/live ажлыг [BUILD_STATUS](BUILD_STATUS.md)-оос ялгаж унш.

| Нэгж | Агуулга | Төлөвлөсөн өөрийн бүтээл |
| --- | --- | --- |
| [PLT-01](lessons/PLT-01.md) | Syntax ба semantics | Жижиг хэлний syntax ба evaluation дүрмийг энгийн үгээр бичих |
| [PLT-02](lessons/PLT-02.md) | Evaluation, substitution | Төгсөх/алдах/үргэлжлэх гурван trace; strategy солих үр дагавар |
| [PLT-03](lessons/PLT-03.md) | Scope, environment, closure | Shadowing, lexical/dynamic scope-ийн ялгааг шинэ кейсээр харуулах |
| [PLT-04](lessons/PLT-04.md) | Static ба dynamic type checks | Тоо/boolean/нөхцөлтэй жижиг хэлний type checker ба тайлбартай татгалзалт |
| [PLT-05](lessons/PLT-05.md) | Type inference, polymorphism-ийн эхлэл | Нэг function-ийн төрлийг inference хийх; үл нийцэх constraints-ийг тайлбарлах |
| [PLT-06](lessons/PLT-06.md) | State, effects, paradigm | Mutation/exception-ийн ажиглагдах нөлөө ба interface-ийн дүрэм |
| [PLT-07](lessons/PLT-07.md) | Type soundness ба нотолгооны эхлэл | Жижиг дүрмийн progress/preservation санааны нөхцөл, эсрэг жишээ; бүрэн proof гэж нэрлэхгүй |
| [PLT-08](lessons/PLT-08.md) | Хэлний жижиг туршилт ба хамгаалалт | Хэлний гэрээ, програмын багц, өөрчилсөн дүрмийн тайлбар, дараах сэргээн саналт |
