# COMP — эх сурвалжийн бүртгэл

[Төлөвлөгөө](PLAN.md) · [Нэгдсэн зам](../../README.md)

Нээж шалгасан: **2026-11-11**. Доорх нь төлөвлөгөөний хамрах хүрээний эх; код ажиллуулсан, бүх номыг бүрэн судалсан нотолгоо биш. Заах бүрд тухайн бүлэг ба суусан хувилбарыг дахин тулгана.

| Эх, яг хэсэг | Ашиглах нэгж ба зориулалт | Энэ удаагийн шалгалт, хязгаар |
| --- | --- | --- |
| [LLVM: 1. Kaleidoscope Introduction and the Lexer](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl01.html), 1.1–1.2 | COMP-01–02: toy language ба тэмдэгт→токен урсгал | Вебээр нээгдсэн; өөрийн тооцооны дүрмээр тайлбарлах хүрээг сонгов. C++ жишээг ажиллуулаагүй. |
| [LLVM: 3. Code generation to LLVM IR](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl03.html), 3.1–3.4; [8. Compiling to Object Code](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl08.html), 8.2–8.6 | COMP-06–09: AST→IR→object, target ба linking-ийн зааг | Хоёр бүлгийг нээж, хувилбартайгаа тааруулах шаардлагыг тулгасан. Энэ нь Windows toolchain суусан/ажилласан баталгаа биш. |
| [Stanford CS143](https://web.stanford.edu/class/cs143/), Lectures 3–17-ийн нэр ба дараалал | COMP-03–08 ба optional advanced: parsing, semantic analysis, runtime, optimization | Албан ёсны индекс нээгдсэн. Бүх slide/PDF ба assignment-ийг нээж ажиллуулаагүй; бүтэн CS143-ийг 40–60 цагт багтаасан гэж үзэхгүй. |

Эхийн жишээг бүхлээр орчуулахгүй. `price/count/fee`-тэй тогтвортой зохиомол кейс, шат бүрийн тусдаа artifact, invalid input, Монгол текстийн байрлалтай алдааг хослуулсан нь энэ сургалтын өөрийн төлөвлөлт. Тест/benchmark/native output одоогоор бэлтгэгдээгүй.

Нэмэлтээр оролдоод ашиглаагүй эх: `https://craftinginterpreters.com/contents.html` — энэ удаа fetch 400 болсон. Түүнийг нээж шалгасан эсвэл агуулгыг нь тулгасан гэж бүртгээгүй.
