# M10 CHECKPOINT — Өөрийн P2-ийн найдвартай байдлыг нотлох

**Хүрээ:** M10-01–06. Урьдчилсан нөхцөл нь M09-ийн authentication/authorization/CSRF/session gate. Энэ нь хичээл уншсан эсэхийг шалгах асуулт биш: өөрийн код, тест, алдааны онош, өөр нөхцөлд хэрэглэх чадварыг тус тус нотолно. M10-ийн заасан mini-example-ийн green report-ийг өөрийн P2-ийн баталгаа болгон өгөхгүй.

Шалгалтад албан ёсны reference, өөрийн тэмдэглэл, debugger ашиглаж болно. AI-аас бэлэн implementation/test solution авсан, autocomplete-оор шийдлийн гол хэсгийг хийлгэсэн бол `assisted` гэж тэмдэглэнэ. Тайлбар уншсан болон тест ажиллуулсан төдийд `independent`/`retained` болохгүй. Үнэлэгч таны оролдлогоос өмнө бүтэн шийдлийг өгөхгүй; шаардлагатай hint-ийн хэмжээ бүртгэлтэй байна.

## 1. Шалгах зүйлээ requirement-тэй холбо

Өөрийн P2-д requirement→эвдэрвэл гарах эрсдэл→кейc→тестийн түвшин→нотолгоо гэсэн хүснэгт гарга. Нэг жишээ нь «B хэрэглэгч A-ийн task title-ийг өөрчилж болохгүй»; энэ нь button нуусан эсэхээс илүү HTTP/SQL-ийн эрхийн regression шаарддаг. Хүснэгтийн бүх мөрд зөвхөн E2E эсвэл зөвхөн unit гэж тавихгүй, сонголтоо өгөгдөл/заагтай нь тайлбарла.

Хүснэгтэд form-ийн empty/invalid/loading/error/retry, server schema, owner/session/CSRF, хадгалалт ба rollback, гол UI урсгал, keyboard/focus, нэг хэмжсэн bottleneck ба freshness орно. Case бүрт expected-ээ хэрэгжүүлэлтийн algorithm хуулж тооцоолохгүй. Өөрийн сонгосон бага өгөгдлөөс зөв үр дүнг гаргаж тайлбарла. Mock ашигласан хэсэг бүрийн орлуулсан зааг ба шалгаагүй behavior-ийг нэрлэ.

## 2. Шинэ өөрчлөлтийг test-ээр эхлүүл

**Бие даасан шинэ requirement:** task-ийн `done` төлөвийг солих үед хайлт/шүүлтийн үр дүн ба server-ийн хадгалсан төлөв нийцдэг байг. Хадгалах явцад хэрэглэгч хурдан хоёр удаа ажиллуулсан ч хүсээгүй давхар өөрчлөлт үүсэхгүй; хүсэлт унавал өмнөх зөв өгөгдөл алдагдахгүй, retry боломжтой. Энэ нь заасан M10 adapter-ийн title edit-ийг нэр сольж хуулсан ажил биш.

Шийдлийн UI/архитектурын сонголт таных. Нэг task-аар эхлээд input→request→response→харагдах үр дүнг мөрдөж, requirement-ээ хоёрдмол утгагүй болго. Дараа test-ийн functional RED-ийг үзүүл: missing dependency, syntax, port error биш, шинэ зан төлөв дутуугаас унасан байх ёстой. Минимум хэрэгжүүлэлтээр GREEN болгож, refactor дараа ижил тестүүд тэнцсэнийг хадгал. Бүх source-ийг шинээр бичих шаардлагагүй; өөрийн P2-ийн бодит feature-д нэм.

Acceptance cases: false→true ба true→false; pending давхар үйлдэл; server400/401/403/500-ийн хамаарах кейс; network error/retry; хиймэл хоцорсон хуучин response шинэ төлөвийг дарж болохгүй нөхцөл; done filter-д өөрчлөгдсөн task-ийн зөв байрлал. Concurrency-ийн ямар бодлого сонгосноо тайлбарла; «сүүлд ирсэн response үргэлж зөв» гэж таахгүй. Expected behavior-ээ үнэлэгчтэй тогтоож болно, кодын шийдлийг урьдчилж авахгүй.

## 3. Түвшин бүрд бодит нотолгоо гарга

| Нотолгоо | Зайлшгүй ажиглах зүйл |
|---|---|
| Unit/function | Зөв/буруу/заагийн input; эх object/array өөрчлөгдөөгүй; deterministic clock хэрэгтэй бол inject хийсэн |
| Component | Label/role-оор хэрэглэгчийн үйлдэл; pending/success/error/retry; хуучин async үр дүн; mock-ийн тодорхой хүрээ |
| API + жинхэнэ DB | Тусгаарласан target/role/ownership баталгаа; valid бичилт/дахин read; invalid хүсэлтэд өгөгдөл хэвээр; session ба A/B permission |
| Browser E2E | Register/login→create→өөрийн шинэ өөрчлөлт→search/filter→refresh→logout; тусдаа B context, foreign id-д эрхгүй |
| Keyboard/focus | Mouse-гүй гол form/edit үйлдэл; focus-ийн ашигтай байрлал ба харагдах indicator; error/success тайлбар |
| Performance/freshness | Ижил input/output бүхий before/after хэмжилт; өгөгдлийн хэмжээ/орчин/setup; cache/index бол update/expiry/invalidation |
| CI/review | Clean install, lint/typecheck, test/coverage, build, E2E; failing step/artifact-ийн онош; current commit-ийн нотолгоо |

DB тест бүр өөрийн fake хэрэглэгч/өгөгдөлтэй байна. Production URL/хэрэглэгчийн мэдээлэл хэрэглэхгүй. Тестийн дараа бүх shared DB-г truncate/drop хийхгүй. Target-ийг андуурахаас хамгаалсан config ба холбогдсон DB identity-г харуул. Cleanup амжилттай run болон assertion fail-ийн үед хэрхэн дуудагдахыг тайлбарла. Process kill-ээс үлдэж болох өгөгдлийн хязгаарыг мөн хэл.

Ижил suite-ийг хоёр удаа, боломжтой өөр дарааллаар ажиллуул. Аль seed/command хэрэглэснээ хадгал; энэ нь бүх зэрэгцээ interleaving шалгасан гэсэн үг биш. Default happy path pass мөртлөө дангаараа run хийхэд fail бол shared fixture/cookie/cache/clock-ийн хамаарлыг ол. Хугацааг сохроор нэмэх эсвэл failing test-ээ skip болгоод requirement хангагдсан гэж тооцохгүй.

## 4. Coverage-ийн хувийг хүрээтэй нь өг

Өөрийн **ажиллах source**-д statements, branches, functions, lines тус бүр дор хаяж80%. Include/exclude жагсаалт, provider, numerator/denominator-оо report-оос харуул. Generated output/dependency/config-ийг тайлбартай салгаж болно; permission/transaction/error code зэрэг хэцүү өөрийн function-ээ тооноос нууж болохгүй.

Өндөр хувьтай ч шалгагдаагүй requirement-ийг нэгээр нэрлэ. Жишээ нь бүх мөр ажилласан мөртлөө B-ийн owner update буруу зөвшөөрөгдөх боломжийг assertion асуугаагүй байж болно. Тиймээс 80% нь доод босго; security/data integrity-ийн унасан кейсийг хувь эсвэл нийт оноогоор нөхөхгүй. M10 mini-source-ийн100% нь таны app/source/DB/security-ийн хувь биш.

## 5. Уналт, хэмжилт, CI-ийн хязгаар

Нэг бодит failure-аа expected/actual/action/network/DB state-тай нь тайлбарла. Playwright trace эсвэл API log-оос шалтгааныг баримтаар гарга; нууц утга дамжуулахгүй. Тестийн expected буруу байсан бол түүнийг product bug гэж нэрлэхгүй. Implementation буруу бол expected-ийг буруу behavior-д тааруулж ногоон болгохгүй.

Performance-д «хурдан» гэдгийн оронд сонгосон нэг үйлдэл, эхлэх/дуусах зааг, corpus/query хэмжээ, давталт, environment ба зөв үр дүнг өг. Browser request ба өөр run-ийн SQL execution-ийг нэг latency задаргаа мэт нийлүүлэхгүй. Cache хэрэггүй бол хэмжилт/шаардлагаас шалтгаанаа хэл; нэмсэн бол freshness ба user/permission scope-ийг нотол. Зөвхөн ганц хугацаанд тулгуурлаж production target зохиохгүй.

CI workflow идэвхтэй бол одоогийн commit-ийн run/link/status/log/artifact-ийг өг. Локалд л шалгасан бол «local pass; live CI pending» гэж тэмдэглэ. YAML parse pass, workflow файл байгаа, хуучин commit-ийн ногоон check нь current liveCI биш. Нийтэд ажиллуулах эцсийн graduation gate-д current commit-ийн шаардлагатай CI ногоон байх нөхцөл хэвээр үлдэнэ; энэ checkpoint түүнийг автоматаар биелүүлсэн гэж бүртгэхгүй.

## 6. Үнэлгээ, нөхөх маршрут

| Чадвар |0 оноо |1 оноо |2 оноо |
|---|---|---|---|
| Тайлбар | Scope/expected-ээ хэлж чадахгүй | Хэсэгчлэн зөв, заагийг hint-ээр олдог | Requirement→эрсдэл→түвшин→нотолгоог өөрийн үгээр холбоно |
| Хэрэгжүүлэлт | Бодит app-ийн шинэ requirement ажиллахгүй | Гол зам тусламжтай, кейс дутуу | Шинэ behavior ба шаардлагатай valid/invalid/async case бие даан тэнцэнэ |
| Алдаа засалт | Green болгохын тулд test-ээ нуусан | Шалтгааныг hint-ээр олсон | Evidence-ээс isolation/test/product алдааг ялгаж regression-ээр зассан |
| Шилжүүлэлт | Worked example-ийг хуулсан | Өөр нөхцөлд их тусламжтай | Шинэ done/filter requirement ба өөр fixture-д зарчмаа бие даан хэрэглэсэн |

Нийт дор хаяж7/8, хэрэгжүүлэлт2 ба шилжүүлэлт2 зайлшгүй. Security/data integrity-ийн үндсэн кейс унавал нийлбэрээр нөхөхгүй. Нотолгоо хараагүй бол оноо зохиохгүй. Үнэлэгч шийдлийг өгсөн хэсэг `assisted`; өөр шинэ requirement-ээр дахин шалгана.

Scope/coverage будилбал M10-01; async/DOM/mock бол M10-02; target/cleanup/owner бол M10-03 ба M09; locator/trace/session бол M10-04; focus/performance/freshness бол M10-05; clean install/CI/artifact бол M10-06 руу буц. Дахин шалгахдаа өмнөх test-ийн нэрийг л солихгүй, өөр input/requirement өг.

Хадгалах checkpoint: ID; repo/commit; хийсэн шинэ behavior; тусламжийн хэмжээ; commands/actual results; coverage scope; security/DB/browser/keyboard/performance нотолгоо; liveCI status; үлдсэн gap; дахин бие даан шалгах хугацаа; дараагийн ID. Өөрийнхөө батлагдсан төлөвийг л PROGRESS-д оруул. Материал зохиосон нь суралцагчийн энэ шалгалтыг давсан гэсэн үг биш. Тэнцвэл [M11-01](../M11/M11-01.md).

Энэ шалгалт [FULLSTACK_PLAN-ийн үнэлгээ](../../../FULLSTACK_PLAN.md), [AI_TUTOR_GUIDE](../../../AI_TUTOR_GUIDE.md) болон M10-ийн зургаан хичээлийн official эхэд тулгуурлав. Шинэ requirement, rubric-ийн хэрэглэх нөхцөл, өгөгдөл нь уг курсын үнэлгээний зохиомж; нэмэлт технологи шаардахгүй.
