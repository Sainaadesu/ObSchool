# REV — Програм, файл, протоколын дотоод ажиллагааг шинжлэх

[Нэгдсэн зам](../../README.md) · [Эхүүд](SOURCES.md) · [Үнэлгээ](../../ASSESSMENT.md)

Төлөвлөгөө · 2026-11-11. **8 нэгж, 32–48 цаг.** Цаг нь зохиогчийн баримжаа. Энэ удаа binary fixture, disassembly, dynamic debug эсвэл parser ажиллуулаагүй.

## Эхлэх объект ба судлах хүрээ

Өөрөө бүтээсэн жижиг програм нэр ба тоог binary файлд хадгалдаг байг. Файл доторх байтыг хараад аль нь урт, аль нь UTF-8 текст, аль нь тоо болохыг таамаглаж, өөр оролтоор дахин хадгалаад таамаглалаа шалгана. Дараа нь тэр програмын жижиг function-ийн compiled хэлбэрийг source-той тулгана. Баримттай таамаглах, батлах, няцаах үйл явцыг эхэлж байгуулна.

Зорилго: file layout, executable header, symbol/function, control flow, хязгаарласан local protocol-ийг шинжилж, үндэслэл ба тодорхойгүй байдлаа бичдэг болох. Source-ийг яг эхээр нь сэргээсэн мэт эсвэл decompiler output-ийг баттай утга мэт үзэхгүй.

Сургалт өөрийн бүтээсэн fixture, өөрийн compiled програм, эсвэл шинжлэх тодорхой эрхтэй материал дээр явагдана. Бодит хэрэглэгчийн данс, нууц мэдээлэл, бусдын хамгаалалт тойрох ажил оруулахгүй; энэ хязгаар нь lab-ийн агуулга сонгох дүрэм.

## Суурь ба зорилтот нөхөлт

- [C01](../../../lessons/C01/C01-03.md): файл/зам, өөрчлөлт ба backup/hash; эх хувийг хамгаалж ажиллах.
- [C02](../../../lessons/C02/C02-02.md): byte/text ялгаа, file I/O, integer bounds, exception, parser-ийн тест.
- [C04](../../../lessons/C04/C04-01.md): memory/process, permission; файлын offset ба process address өөр гэдгийг тайлбарлах.
- Binary/hex, endian, signedness, integer width-ийг жижиг 4–8 байт дээр нөхнө. Нэр цээжлүүлэхгүй: ижил байтыг хоёр тайлбараар уншаад үр дүнг харуулна.
- Native хэсэгт pointer, struct, function call, stack/register-ийн хязгаарласан C/assembly нөхөлт хэрэгтэй. Үүнийг урьдчилан батлагдсан гэж үзэхгүй; нэмэлт хугацааг тусад нь тооцно.

## Заах арга ба баримтжуулалт

Таамаглал → түүнийг ялгах өөрчилсөн оролт → байтын өөрчлөлт → тайлбар → parser/debug шалгалт гэсэн давталттай. Багш нэг өөр format дээр ажиллагааг үзүүлээд суралцагч өөр fixture-ийг шинжилнэ. Шууд format spec/бүтэн parser-ийн шийдлийг өгөхгүй.

Байтыг өөрчлөхөөс өмнө хуулбар ба hash хадгална. Static analysis-аас эхэлж, dynamic шалгалтыг зөвхөн өөрийн хяналттай fixture дээр хийнэ. Команд, input, tool/version, source availability, observation/inference-ийг тус тус ялгана.

## Нэгжүүд

| ID | Гол ойлголт | Заах үйлдэл | Өөрийн ажил ба нотолгоо | Цаг |
| --- | --- | --- | --- | --- |
| REV-01 | Bytes, encoding, offsets, hypothesis | Ижил текст/тооны өөр fixture-ийг hex view-д зэрэгцүүлнэ | Byte map, endian/encoding таамаглал, ялгах дараагийн туршилт | 4–6 |
| REV-02 | File layout ба parser | Length/type/payload-ийг 2–3 жижиг бичлэгт оноож, truncation үүсгэнэ | Хязгаар шалгадаг read-only parser, malformed/overflow/UTF-8 тест | 4–6 |
| REV-03 | Executable format, section, import/symbol | Өөрийн жижиг PE эсвэл нэг сонгосон format-ын header→section холбоосыг зурна | Header field map; file offset, RVA, VA-г жишээгээр ялгах | 4–6 |
| REV-04 | Instruction, register, stack, calling convention | Source-ийн жижиг арифметик function-ийг disassembly-ийн 5–15 instruction-той холбоно | Input→register/memory→return trace, architecture/ABI assumption | 4–6 |
| REV-05 | Control flow ба decompiler | If/loop/function call-ийг graph-аар харьцуулж, inferred type/name-ийн тодорхойгүйг тэмдэглэнэ | Function graph, source-той тулгасан таамаглал, буруу inference-ийн нэг кейс | 4–6 |
| REV-06 | Dynamic observation ба optimized code | Өөрийн binary-д breakpoint/input өөрчилж, debug/release build-ийг харьцуулна | Static таамаглалын runtime шалгалт, compiler optimization-ийн алдагдсан source detail | 4–6 |
| REV-07 | Local protocol ба differential analysis | Өөрийн зохиомол sender/receiver-ийн message байтыг хоёр input-аар харьцуулна | Framing/state-ийн жижиг spec, parser, invalid/truncated message-ийн тест | 4–6 |
| REV-08 | Шинжилгээний бүтээл ба хамгаалалт | Өмнөх artifact-ийг нэгтгээд format revision эсвэл stripped-symbol fixture өгнө | Баримттай тайлан, read-only tool, шинэ кейс, дараах давтлага | 4–6 |

8 × 4–6 = **32–48 цаг**. Уншлага, lab, feedback, хожмын богино давтлага багтсан. Toolchain/C-ийн өргөн нөхөлт, бүх executable format/architecture хамруулах нэмэлт ажил ороогүй.

## Гол бүтээл ба төгсөх шалгуур

Бүтээл: өөрийн жижиг format-ийн read-only inspector/parser ба өөрийн binary-ийн нэг function-ийн шинжилгээ. Нэгжүүдээр цугларсан ажлаа нэгтгэнэ. Бусдын хаалттай системийн тухай батлагдаагүй таамаглалыг үндсэн бүтээл болгохгүй.

- Fixture-ийн гарал, source байгаа эсэх, hash, toolchain/version, шинжилгээний scope тодорхой байна.
- Offset/length arithmetic, invalid encoding, truncated input-д parser аюулгүй татгалзана; эхийг өөрчлөхгүй.
- Function-ийн input/state/output-ийг source, static inference, dynamic observation гэсэн ялгаатай нотолгоотой тайлбарлана.
- Decompiler-ийн нэр/төрөл/структурыг таамаглал гэж ялгаж, баталсан/батлаагүй хэсгийг бичнэ.
- Format-ийн шинэ revision эсвэл өөр build-д өмнөх дүгнэлт хаана эвдэрснийг олж засна.
- 1–2 долоо хоногийн дараа шинэ жижиг byte map/control-flow case-ийг тэмдэглэлгүй тайлбарлана. Богино цаг REV-08-д багтсан; дараах ажил хийгдээгүй байхад retained гэж бичихгүй.

Өөрийн executable parser/fixture code coverage ≥80%-ийг хүрээтэй нь тайлагнана. Бүх file format-ийн зөв байдал эсвэл program runtime-ийн бүрэн баталгаа гэж үзэхгүй. Бодит native/UI үр дүн хэрэгтэй бол structural тестээс тусад нь шалгана.

## Гол эндүүрлийг засах нь

- Байтын давтагдсан хээ нь field гэдгийг ганцаараа нотлохгүй; таамаглалыг ялгах input хэрэгтэй.
- File offset, RVA, virtual address-ийг нэг тоо мэт хэрэглэхгүй.
- Decompiled C нь эх C кодын яг хувилбар биш; optimization/source metadata алдагдсан байж болно.
- Debug build-ийн ажиглалтыг release эсвэл өөр architecture-д автоматаар шилжүүлэхгүй.
- “Танигдсан header” нь үлдсэн file аюулгүй/зөв гэсэн баталгаа биш; бүх boundary-г шалгана.

## Дараагийн гүнзгийрэл

Өөрийн data file migration, interoperability, authorized legacy maintenance, илүү гүн ABI/optimization analysis-ийг нэг тодорхой хэрэгцээгээр сонгоно. [COMP](../COMP/PLAN.md)-ийн үүсгэсэн binary, [PLT](../PLT/PLAN.md)-ийн language semantics-тай холбож болно. Malware/хамгаалалт тойрох ажиллагаа энэ суурийн төлөвлөгөөний хэсэг биш.
