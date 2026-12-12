# COMP · Багшийн жижиг хэл ба native лаборатори

Энэ хавтас багшийн өөр жишээ. Суралцагчийн бие даасан SUB/negation/nested-scope ажлын шийдэл биш. [Курс](../README.md) · [COMP-09](../lessons/COMP-09.md).

## Ажиллах Python pipeline

Working directory: энэ `examples` хавтас. Python 3.14.3, нэмэлт package шаардлагагүй.

```powershell
C:\Python314\python.exe -X utf8 -m unittest -v test_mini_language.py
C:\Python314\python.exe -X utf8 -c "from mini_language import *; t=parse('rate*days+1'); e={'rate':5,'days':4}; print(t); print(generate(t)); print(evaluate(t,e)); print(execute(generate(t),e))"
```

Бодит interpreter ба VM үр дүн тус бүр **21**. `mini_language.py`-г `lex → Parser.atom/term/expression → evaluate → generate → execute → fold` дарааллаар унш. AST Node нь immutable; parser-ийн token cursor болон lexer-ийн локал list нь ажил гүйцэтгэх дотоод төлөв. Оролтын environment өөрчлөгдөхгүй.

1. `lex` нь ASCII нэр, бүхэл тоо,+,*,хаалт,`#` тайлбарыг танина. Мөр/багана 1-ээс,Python str codepoint-оор тоолно;tab/CR нь нэг багана,LF шинэ мөр. Энэ нь бүх editor-ийн visual-column дүрэм биш.
2. `term` дотор *-г,`expression` дотор +-г нэгтгэн precedence тогтооно. `parse` эцэст EOF шаардана.
3. `evaluate` нэрийн утгыг environment-оос олно;bool-ийг Number гэж зөвшөөрөхгүй. Энэ мини жишээнд unknown-name/type нь runtime онош;source-span-тай static analyzer-ийг COMP-04-ийн өөрийн ажилд бүтээнэ.
4. `generate` postorder stack IR гаргана;`execute` underflow/unknown opcode/final-stack хэмжээ шалгана. Энэ IR LLVM IR биш.
5. `fold` constant дэдмодыг шинэ AST болгоно. Input AST/env хэвээр үлдэнэ. Function/if/scope нь дараагийн сургалтын өргөтгөл;энэ жижиг arithmetic implementation-д байгаа мэт тайлагнахгүй.

## Native C → IR → object → executable

Файлууд: [addfee.c](addfee.c),[main.c](main.c),гараар бичсэн [addfee.ll](addfee.ll). Бүхэл тооны domain:0≤n≤1000;C signed-overflow ба arbitrary-i32 IR-ийн өөр semantics-ийг энэ хүрээнээс гадна батлахгүй.

2026-11-12-нд `Get-Command clang,clang-cl,llc,llvm-config,cl,gcc` native compiler олдоогүй. Доорх нь суусан toolchain-тай үед гүйцэтгэх **бүрэн concrete protocol**;энэ машинд native run хийгдээгүй. Global install даалгавар биш. Windows SDK/linker/runtime шаардлагыг сонгосон compiler-ийн заавраар нөхнө.

```powershell
clang --version
clang -dumpmachine
clang -std=c17 -S -emit-llvm -O0 addfee.c -o generated.ll
clang -std=c17 -c addfee.c -o addfee.obj
clang -std=c17 main.c addfee.obj -o addfee.exe
.\addfee.exe
$LASTEXITCODE
```

Хүлээх stdout `9`,exit0. `generated.ll` нь actual compiler үүсгэсэн IR;багшийн `addfee.ll`-тэй byte-identical байх шаардлагагүй. Гараар бичсэн IR-ийн тусдаа зам:

```powershell
clang -c addfee.ll -o addfee-ir.obj
clang main.c addfee-ir.obj -o addfee-ir.exe
.\addfee-ir.exe
```

Хүлээх stdout9,exit0. Target/version/command/stdout/stderr/exit/source+outputSHA256-ийг өөрийн report-д хадгал. `Get-FileHash -Algorithm SHA256` read-only хэрэглэж болно.

## Алдааны шатыг ялгах

[main_missing.c](main_missing.c) нь зориуд тодорхойлоогүй external symbol дуудна:

```powershell
clang main_missing.c -o missing.exe
```

Хүлээх нь link-stage nonzero exit ба `missing_fee` unresolved-symbol онош;яг wording linker-ээс хамаарна. Энэ command-ийг local run хийгээгүй. Нэг object-ийн machine target өөр байвал link-stage machine-mismatch гарч болно;өөр architecture cross-compile хийхэд SDK/target backend дутсан бол тэр нь earlier toolchain failure тул machine-mismatch test pass гэж тооцохгүй. Source syntax алдаа,LLVM verifier алдаа,link failure,runtime failure-ийг өөр мөрөөр тэмдэглэ.

Албан эх2026-11-12:[Clang command guide](https://clang.llvm.org/docs/CommandGuide/clang.html),Description ба Stage Selection Options;[LLVM8](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl08.html),target/object/linking. Command flags-ийг эхээр тулгасан;native compatibility бол actual run-ийн дараа л батлагдана.
