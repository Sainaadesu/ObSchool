# REV — эх сурвалжийн бүртгэл

[Төлөвлөгөө](PLAN.md) · [Нэгдсэн зам](../../README.md)

Нээж шалгасан: **2026-11-11**. Файл шинжилж, Ghidra ажиллуулж, native output батлаагүй; зөвхөн төлөвлөгөөний эх сонгосон.

| Эх, яг хэсэг | Нэгж ба зориулалт | Шалгасан хүрээ ба хязгаар |
| --- | --- | --- |
| [Ghidra: Introduction to Ghidra, Student Guide](https://ghidra.re/ghidra_docs/GhidraClass/Beginner/Introduction_to_Ghidra_Student_Guide.html), Course Objectives; Listing; Decompiler; Symbol Table; Function Graph | REV-03–06: static analysis interface, byte/instruction/function-ийг холбох | Албан ёсны student guide нээгдсэн, Listing-ийн address/bytes/mnemonics/operands хэсгийг мөн нээж шалгав. Суулгах шаардлагын хуучин текстийг шууд одоогийн хувилбарын баталгаа болгохгүй. |
| [Microsoft: PE Format](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format), General Concepts, Overview, File Headers, MS-DOS Stub, Signature, COFF File Header | REV-01–03: file offset/RVA/VA, header/section layout | Баримтын үндсэн текст нээгдсэн; overview ба header талбарыг харав. Microsoft өөрөө complete specification-ийн хязгаарыг дурдсан; нэг parser-аар бүх executable format батлагдахгүй. |

Жишээг эхээс бүхлээр хуулбарлахгүй: жижиг length/type/payload fixture, өөрийн compiled arithmetic function, local message format-ийг сургалтдаа зохионо. Source, permission, byte observation, disassembly inference, бодит runtime үр дүнг тусдаа тэмдэглэнэ. Дараагийн AI яг ашиглах Ghidra/toolchain хувилбар, executable architecture/ABI, field-ийн boundary-г эхтэй дахин тулгах ёстой.
