# COMP-09 · Object, linker, native executable

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **IR, object, linker, executable, process-ийн үүргийг ялгаж native шалгалтын команд/гаралтыг баримтжуулна**. Сууриа шалгах жижиг ажил: файл дискт байх ба процесс санах ойд ажиллах хоёр төлөвийг ялга. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

IR файлд function-ийн заавар байлаа ч OS шууд тэр файлыг ажиллуулахгүй. Target нь CPU/OS/ABI-ийн сонголт. Backend нь IR-ийг тухайн target-ийн машин код ба relocation мэдээлэлтэй object файл болгоно. Object дотор бусад файлд байгаа function-ий хаяг хараахан шийдэгдээгүй байж болно.

Linker нь object болон runtime/library хэсгүүдийг нэгтгэж symbol reference-үүдийг шийдэн executable үүсгэдэг. Loader executable-ийг процессын санах ойд байрлуулж entry point-оос ажиллуулна. Эдгээр шатны алдаа өөр: IR verification, code generation, unresolved symbol linking, runtime exception.

Windows дээр x64 object-ийг өөр ABI-тай library-тай хольж болохгүй. Target triple, data layout, compiler/linker major version, calling convention, runtime dependency-ийг нэг машинаар хязгаарлан бүртгэнэ. Суусан хэрэгсэл байхгүй үед далдуур том toolchain суулгах шаардлагагүй; гарын trace бэлэн, native acceptance тусдаа хүлээгдэнэ.

## Багшийн алхамчилсан жишээ

Багшийн native ажлын гэрээ: addfee(4)→9 гэсэн цэвэр integer function ба түүнийг дуудах main. Эхлээд reference interpreter-ийн9-ийг oracle болгон хадгална. Дараа target/version-оо хэвлэж, IR→object→executable гурван файлын зам/хэш, command, exit code, stdout-ийг тэмдэглэнэ. stdout9 гарсан нь энэ input/target-ийн харьцуулалт; бүх програм зөвийн proof биш.

Linker “undefined main” гэвэл parser-ээ өөрчлөх шаардлагагүй: OS entry-д хүрэх wrapper/entry contract дутуу. “wrong machine type” бол target холилдсон байж болно. Бодит stderr-ээс аль шат унасныг оношилж, эх тооцоогоо чимээгүй солихгүй.

Багшийн [addfee.c](../examples/addfee.c)-ийн бодит эх нь `int addfee(int n) { return n * 2 + 1; }`. [main.c](../examples/main.c) тусдаа файлд энэ function-ийг `extern` гэж зарлаад `addfee(4)`-ийг хэвлэдэг. `extern` нь биеийг энд давхар бичээгүй, өөр object-оос олно гэсэн холбоосын гэрээ. Лабораторийн domain нь 0≤n≤1000; signed overflow үүсэх хүрээг зөв гэсэн баталгаанд оруулахгүй.

Working directory нь `courses/COMP/examples`. Суусан Clang ба түүнд тохирох Windows SDK/linker/runtime байгаа үед дараах дарааллыг хэрэглэнэ:

```powershell
clang --version
clang -dumpmachine
clang -std=c17 -S -emit-llvm -O0 addfee.c -o generated.ll
clang -std=c17 -c addfee.c -o addfee.obj
clang -std=c17 main.c addfee.obj -o addfee.exe
.\addfee.exe
$LASTEXITCODE
```

`-S -emit-llvm` нь харах IR файл, `-c` нь link хийгээгүй object, сүүлийн Clang command нь main болон object-ийг холбосон executable гаргана. **Хүлээгдсэн** stdout нь `9`, exit code нь `0`; энэ машинд native command ажиллуулаагүй. Гараар бичсэн [addfee.ll](../examples/addfee.ll)-ийн тусдаа object зам, зориудын unresolved-symbol туршилт, SHA-256 ба stderr хадгалах алхам [lab README](../examples/README.md)-д бий. Энэ жижиг C/IR жишээ нь өөрийн lexer/parser-ийг native backend-тэй бүрэн холбосон гэсэн claim биш.

## Хязгаар ба түгээмэл алдаа

Энэ бэлтгэлд LLVM native toolchain суулгаж build/link ажиллуулаагүй. LLVM tutorial-ийн C++ API version өөрчлөгдөж болно; заах үед суусан version-той ижил баримт сонго. Object үүссэн нь linking эсвэл execution амжилтын баталгаа биш.

## Чиглүүлэгтэй дадлага

source→AST→IR→object→executable→process гэсэн зурагт файл/хэрэгсэл/алдааг тус бүр оноо. Native хэрэгсэл байвал version-ийг эхлээд шалгаад зөвхөн өөрийн жижиг эхийг isolated хавтаст турш.

**Hint 1:** Object файл main-ийн бүх dependency-г заавал агуулдаггүй.

**Hint 2:** Бодит output үгүй үед хүссэн output-ийг “хүлээгдсэн” гэж шошгол.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Нэг undefined external function ба нэг target mismatch гэсэн хоёр зориудын failure plan боловсруул. Боломжтой toolchain-д ажиллуулаад stderr/шат/засварыг баримтжуул; боломжгүй бол командын төсөл, дутуу орчныг ил хадгал.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/COMP/COMP-09/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **target/version, IR/object/link/runtime зааг, бодит command/output эсвэл native acceptance pending төлөв зөв ялгасан**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «object файл яагаад executable биш байж болох вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [LLVM Kaleidoscope 8](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl08.html) — 8.2 Choosing a target; 8.3 Emitting Object Code; 8.4 Putting It All Together. 2026-11-12-нд нээж шалгасан хүрээ: target/object/linking-ийн явц; native toolchain-ийг энэ бэлтгэлээр суулгаж ажиллуулаагүй.
- [Clang command guide](https://clang.llvm.org/docs/CommandGuide/clang.html) — Description; Stage Selection Options; `-S`, `-c`, `-emit-llvm`. 2026-11-13-нд дахин нээж дээрх командуудын шат/flag-ийг тулгав. Энэ нь локал native run биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд багшийн mini_language.py-ийн lexer → parser → interpreter → stack IR/VM → constant folding зам, буруу syntax/name/type/AST/IR болон input хадгалах тестийг бодитоор ажиллуулав. Энэ нь COMP-01–06,08-ийн хязгаарласан арифметик жишээ; source-span static checker, branch/function/native backend-ийг бүрэн хэрэгжүүлээгүй. C/LLVM IR/main эх ба команд бэлэн, native compile/link/runtime acceptance хүлээгдэнэ.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [COMP-10](COMP-10.md).
