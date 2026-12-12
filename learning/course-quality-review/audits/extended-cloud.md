# Extended ба cloud — цаг, хамралт, заах чанарын аудит

2026-11-12 · Эхний агуулгын уншлага 2026-11-11 · implementation-ээс өмнөх baseline.

## Дүгнэлт

**43 курсийг хамруулав: 34 PLAN/SOURCES, 288 төлөвлөсөн нэгж; cloud-ийн 9 модуль, 36 бодит хичээл. 10 цаг/7 хоног агуулга хассан шууд нотолгоо олдсонгүй.** Extended PLAN-ийн цаг нь estimate, нэгж олон суулттай; cloud-д ийм цагийн cap байгаагүй. 23 курс 8×2–3 цагийн нэг хэвийн загвартай байгаа нь анхаарах planning pattern боловч чанар муудсаны causal proof биш.

34 төлөвлөгөөний declared суурь/хэрэглээний outcome-ийг авч үзвэл заавал бүхнийг advanced degree болгон өргөжүүлэх үндэслэлгүй. 9-д нэмэлт scope шаардахгүй, 25-д доорх finite гүнзгийрэлийн санаа **optional development**. Эдгээр нь одоогийн intro-ийн required repair биш. Ахисан outcome-г шууд сонгосон үед нэрийн жагсаалтаар орлуулахгүй: prerequisite→бодит ажил→өөрчилсөн case→шалгууртай үе шат болгоно.

Cloud-00 нь legitimate intro. Cloud-01–08-д model/summary alignment, mechanism trace, runnable lifecycle, workload/cost calculation, failure/restore ба assessment-ийн **8 required repair** байна. Эдгээрийг 10 цаг үүсгэсэн гэж буруутгахгүй. Хамгийн түрүүнд PostgreSQL18 ба хуучин volume target-ийн зөрүүг засна.

## Шийдвэр гаргах дүрэм

Тайлбар, суурийн гүүр, дадлага, feedback, өөрчилсөн case ба зайлшгүй чанарын gate-ийг эхэлж тогтооно. 2–3/4–6 цагт хүрэхгүй бол нэгж/суулт/хугацааг сунгана. 500–800 үгийн essay эсвэл нэг жижиг fixture нь тухайн outcome-г нотлоход хүрэлцэх эсэхээр үнэлэгдэнэ; үгийн тоо/цаг дууссан нь pass биш. Optional сэдэв байгаагаас дангаар intro-г дутуу гэж үзэхгүй; required advanced хүсэлт байхад үүрд optional гэж хойшлуулахгүй.

LAW-ийн full-text/amendment/jurisdiction gate, PHYS/SLEEP/NEURO-ийн онош/эмчилгээний хил, AIWEB-ийн permission/integrity/a11y/restore gate-г хадгална. Төлөвлөгөө/материалын бэлэн байдлаас learner PROGRESS үүсгэхгүй.

## Курс тус бүрийн шийдвэр

### 06:SYS · Системийн сэтгэлгээ

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Stock-flow balance, feedback/delay, sensitivity ба шинэ системийн intervention санал.

Нотолгоо:

- [learning/extended-curriculum/courses/SYS/PLAN.md:37](../../../learning/extended-curriculum/courses/SYS/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/SYS/PLAN.md:1](../../../learning/extended-curriculum/courses/SYS/PLAN.md) — Stock-flow balance, feedback/delay, sensitivity ба шинэ системийн intervention санал.
- [learning/extended-curriculum/courses/SYS/SOURCES.md:3](../../../learning/extended-curriculum/courses/SYS/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Нэг discrete stock-flow model-ийг data calibration→held-out validation→гурван policy simulation→uncertainty/сөрөг нөлөөтэй dossier болгон гүнзгийрүүлэх; ODE бүхэлд нь шаардахгүй.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:DEC · Шийдвэр гаргалтын онол

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Utility/conditional probability/мэдээллийн үнэ цэнэ/threshold бүхий decision memo.

Нотолгоо:

- [learning/extended-curriculum/courses/DEC/PLAN.md:34](../../../learning/extended-curriculum/courses/DEC/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/DEC/PLAN.md:1](../../../learning/extended-curriculum/courses/DEC/PLAN.md) — Utility/conditional probability/мэдээллийн үнэ цэнэ/threshold бүхий decision memo.
- [learning/extended-curriculum/courses/DEC/SOURCES.md:3](../../../learning/extended-curriculum/courses/DEC/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Хоёр шатны decision tree, robust/minimax-regret scenario comparison, шинэ evidence-д шинэчилсэн journal ба post-decision review бүхий нэг compound case.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:GAME · Тоглоомын онол

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Best response/Nash, backward induction, mixed/repeated game ба шинэ payoff case.

Нотолгоо:

- [learning/extended-curriculum/courses/GAME/PLAN.md:34](../../../learning/extended-curriculum/courses/GAME/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/GAME/PLAN.md:1](../../../learning/extended-curriculum/courses/GAME/PLAN.md) — Best response/Nash, backward induction, mixed/repeated game ба шинэ payoff case.
- [learning/extended-curriculum/courses/GAME/SOURCES.md:3](../../../learning/extended-curriculum/courses/GAME/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Хоёр type-тай Bayesian game-ийн expected payoff/best response; нэг auction/resource-rule-ийн deviation/incentive; prior солигдоход шинэчилсэн strategic dossier.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:CAUS · Шалтгаант холбооны шинжилгээ

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Causal question/DAG/identification, standardization, нэг quasi-design-ийн нөхцөл, sensitivity protocol.

Нотолгоо:

- [learning/extended-curriculum/courses/CAUS/PLAN.md:24](../../../learning/extended-curriculum/courses/CAUS/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/CAUS/PLAN.md:1](../../../learning/extended-curriculum/courses/CAUS/PLAN.md) — Causal question/DAG/identification, standardization, нэг quasi-design-ийн нөхцөл, sensitivity protocol.
- [learning/extended-curriculum/courses/CAUS/SOURCES.md:3](../../../learning/extended-curriculum/courses/CAUS/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Яг хэрэгтэй statistics bridge→нэг observational estimator-ийн overlap/uncertainty diagnostics→DiD/RD/IV-ээс нэг бүрэн analysis→violation/sensitivity ба reproducible dossier; longitudinal бүх арга биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:PROB · Асуудал шийдвэрлэх арга зүй

Төлөв: `deliberate_scope` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `no_scope_expansion_required`.

Одоогийн finite outcome: Баримт/таамаглалаас ялгах туршилт, буцаах засвар, regression ба шинэ case.

Нотолгоо:

- [learning/extended-curriculum/courses/PROB/PLAN.md:30](../../../learning/extended-curriculum/courses/PROB/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/PROB/PLAN.md:1](../../../learning/extended-curriculum/courses/PROB/PLAN.md) — Баримт/таамаглалаас ялгах туршилт, буцаах засвар, regression ба шинэ case.
- [learning/extended-curriculum/courses/PROB/SOURCES.md:3](../../../learning/extended-curriculum/courses/PROB/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Нэмэлт scope шаардахгүй; шинэ case-д хэрэглэх нь энэ хүрээний finite төгсгөл.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:MENT · Сэтгэлгээний загваруудыг нөхцөлтэй хэрэглэх

Төлөв: `deliberate_scope` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `no_scope_expansion_required`.

Одоогийн finite outcome: Model/reality хил, first principles/inversion/second-order хэрэглэх, хоёр model зөрөхөд нотолгоогоор сонгох.

Нотолгоо:

- [learning/extended-curriculum/courses/MENT/PLAN.md:30](../../../learning/extended-curriculum/courses/MENT/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/MENT/PLAN.md:1](../../../learning/extended-curriculum/courses/MENT/PLAN.md) — Model/reality хил, first principles/inversion/second-order хэрэглэх, хоёр model зөрөхөд нотолгоогоор сонгох.
- [learning/extended-curriculum/courses/MENT/SOURCES.md:3](../../../learning/extended-curriculum/courses/MENT/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Нэмэлт scope шаардахгүй; шинэ case-д хэрэглэх нь энэ хүрээний finite төгсгөл.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:COMP · Хөрвүүлэгч бүтээх

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Toy spec→tokens→AST→semantics→IR→нэг target executable, invalid-input ба шинэ feature-ийн тест.

Нотолгоо:

- [learning/extended-curriculum/courses/COMP/PLAN.md:68](../../../learning/extended-curriculum/courses/COMP/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/COMP/PLAN.md:1](../../../learning/extended-curriculum/courses/COMP/PLAN.md) — Toy spec→tokens→AST→semantics→IR→нэг target executable, invalid-input ба шинэ feature-ийн тест.
- [learning/extended-curriculum/courses/COMP/SOURCES.md:3](../../../learning/extended-curriculum/courses/COMP/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. CFG/typed IR invariant→нэг data-flow analysis/optimization pass→side effect/overflow counterexample→debug/native trace ба release dossier; GC/бүх backend биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:PLT · Програмчлалын хэлний онол

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Interpreter/type checker, scope/closure/evaluation/type rule-ийн өөрчлөлтийг trace ба test-ээр хамгаалах.

Нотолгоо:

- [learning/extended-curriculum/courses/PLT/PLAN.md:64](../../../learning/extended-curriculum/courses/PLT/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/PLT/PLAN.md:1](../../../learning/extended-curriculum/courses/PLT/PLAN.md) — Interpreter/type checker, scope/closure/evaluation/type rule-ийн өөрчлөлтийг trace ба test-ээр хамгаалах.
- [learning/extended-curriculum/courses/PLT/SOURCES.md:3](../../../learning/extended-curriculum/courses/PLT/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Capture-avoiding substitution бүхий жижиг lambda calculus→typed arithmetic-ийн progress/preservation induction proof→нэг extension-ийн semantics/type/implementation dossier; dependent types бүхэлд нь биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:DIST · Тархмал систем

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Timeout/retry/duplicate/commit crash/restart/partition, consistency history ба bounded lab.

Нотолгоо:

- [learning/extended-curriculum/courses/DIST/PLAN.md:67](../../../learning/extended-curriculum/courses/DIST/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/DIST/PLAN.md:1](../../../learning/extended-curriculum/courses/DIST/PLAN.md) — Timeout/retry/duplicate/commit crash/restart/partition, consistency history ба bounded lab.
- [learning/extended-curriculum/courses/DIST/SOURCES.md:3](../../../learning/extended-curriculum/courses/DIST/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Гурван node durable replicated KV→leader/log/commit/restart/snapshot→client history-г sequential spec/linearizability checker-ээр тулгах→шинэ fault schedule-ийн dossier; Byzantine/multi-region degree биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:INFO · Мэдээллийн онол

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Discrete entropy/MI, prefix/Huffman round-trip, noise/error/overhead, шинэ distribution-ийн шинжилгээ.

Нотолгоо:

- [learning/extended-curriculum/courses/INFO/PLAN.md:64](../../../learning/extended-curriculum/courses/INFO/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/INFO/PLAN.md:1](../../../learning/extended-curriculum/courses/INFO/PLAN.md) — Discrete entropy/MI, prefix/Huffman round-trip, noise/error/overhead, шинэ distribution-ийн шинжилгээ.
- [learning/extended-curriculum/courses/INFO/SOURCES.md:3](../../../learning/extended-curriculum/courses/INFO/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Нэг coding bound derivation→binary channel capacity→нэг error-correcting code-ийн rate/error/overhead experiment→distortion/model mismatch dossier; continuous theory бүгд биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:PAR · Зэрэгцээ тооцоолол

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Serial baseline, partition/merge, process/thread/race/resource failure, давтагдах CPU benchmark.

Нотолгоо:

- [learning/extended-curriculum/courses/PAR/PLAN.md:65](../../../learning/extended-curriculum/courses/PAR/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/PAR/PLAN.md:1](../../../learning/extended-curriculum/courses/PAR/PLAN.md) — Serial baseline, partition/merge, process/thread/race/resource failure, давтагдах CPU benchmark.
- [learning/extended-curriculum/courses/PAR/SOURCES.md:3](../../../learning/extended-curriculum/courses/PAR/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. CPU layout/chunk/vectorization-ийн хоёр хувилбарын profile→shared-memory correctness/failure→end-to-end dossier. GPU сонгосон үед kernel/transfer бодит run шаардана; CPU advanced path өөрөө finite төгсгөлтэй.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:FORM · Формал арга ба зөв байдлын баталгаажуулалт

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Finite model/spec/invariant, safety/liveness/fairness, counterexample/fix, proof outline ба model/code gap.

Нотолгоо:

- [learning/extended-curriculum/courses/FORM/PLAN.md:65](../../../learning/extended-curriculum/courses/FORM/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/FORM/PLAN.md:1](../../../learning/extended-curriculum/courses/FORM/PLAN.md) — Finite model/spec/invariant, safety/liveness/fairness, counterexample/fix, proof outline ба model/code gap.
- [learning/extended-curriculum/courses/FORM/SOURCES.md:3](../../../learning/extended-curriculum/courses/FORM/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Нэг parameterized invariant-ийн бүрэн induction proof→нэг implementation abstraction/refinement obligation→checker/proof scope ба code boundary dossier; бүх proof assistant/separation logic биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:ARCH · Системийн архитектур ба дизайн

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Workload/data/permission/failure-тай ADR/dossier, нэг runtime таамаг шалгасан prototype.

Нотолгоо:

- [learning/extended-curriculum/courses/ARCH/PLAN.md:68](../../../learning/extended-curriculum/courses/ARCH/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/ARCH/PLAN.md:1](../../../learning/extended-curriculum/courses/ARCH/PLAN.md) — Workload/data/permission/failure-тай ADR/dossier, нэг runtime таамаг шалгасан prototype.
- [learning/extended-curriculum/courses/ARCH/SOURCES.md:3](../../../learning/extended-curriculum/courses/ARCH/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Нэг schema evolution/release rollback→load/SLI/SLO measurement→dependency failure/backup restore→шинэ workload-д ADR revision бүхий lifecycle dossier; multi-region заавал биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:REV · Програм, файл, протоколын дотоод ажиллагааг шинжлэх

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Authorized fixture read-only parser, own binary static/dynamic function trace, malformed input ба шинэ revision.

Нотолгоо:

- [learning/extended-curriculum/courses/REV/PLAN.md:67](../../../learning/extended-curriculum/courses/REV/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/REV/PLAN.md:1](../../../learning/extended-curriculum/courses/REV/PLAN.md) — Authorized fixture read-only parser, own binary static/dynamic function trace, malformed input ба шинэ revision.
- [learning/extended-curriculum/courses/REV/SOURCES.md:3](../../../learning/extended-curriculum/courses/REV/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Нэг versioned parser-ийн fuzz/property boundary→нэг ABI-ийн debug/release/stripped build comparison→шинэ source-гүй authorized fixture-ийн inspector/report; malware/бүх ISA биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:NEURO · Мэдрэл судлал — Neuroscience

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Эс→хэлхээ→зан үйлийн механизм, spike graph, method/measurement/causal limit бүхий sensory case.

Нотолгоо:

- [learning/extended-curriculum/courses/NEURO/PLAN.md:87](../../../learning/extended-curriculum/courses/NEURO/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/NEURO/PLAN.md:1](../../../learning/extended-curriculum/courses/NEURO/PLAN.md) — Эс→хэлхээ→зан үйлийн механизм, spike graph, method/measurement/causal limit бүхий sensory case.
- [learning/extended-curriculum/courses/NEURO/SOURCES.md:3](../../../learning/extended-curriculum/courses/NEURO/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Ион/цахилгааны targeted bridge→нэг membrane/spike model input/threshold/refractory analysis→нэг open primary figure-ийн competing mechanism→model/measurement dossier. Онош/эмчилгээ/хувийн туршилтгүй.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй. Механизмын сургалтыг онош/эмчилгээ/эмийн тун, нойр хасах эсвэл хүний эрсдэлтэй туршилт болгохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:SOCPSY · Нийгмийн сэтгэл судлал — Social Psychology

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Хоёр social mechanism, ялгах дизайн, replication/culture/consent хязгаартай case.

Нотолгоо:

- [learning/extended-curriculum/courses/SOCPSY/PLAN.md:87](../../../learning/extended-curriculum/courses/SOCPSY/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/SOCPSY/PLAN.md:1](../../../learning/extended-curriculum/courses/SOCPSY/PLAN.md) — Хоёр social mechanism, ялгах дизайн, replication/culture/consent хязгаартай case.
- [learning/extended-curriculum/courses/SOCPSY/SOURCES.md:3](../../../learning/extended-curriculum/courses/SOCPSY/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Нэг construct-ийн хоёр operational measure→open/synthetic original/replication effect/uncertainty→preregistered plan/deviation log→reproducible evidence synthesis; нууц туршилтгүй.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:BEHAV · Зан үйлийн эдийн засаг — Behavioral Economics

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Economic benchmark, хоёр behavioral hypothesis, information/cost/context, transparent intervention proposal.

Нотолгоо:

- [learning/extended-curriculum/courses/BEHAV/PLAN.md:87](../../../learning/extended-curriculum/courses/BEHAV/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/BEHAV/PLAN.md:1](../../../learning/extended-curriculum/courses/BEHAV/PLAN.md) — Economic benchmark, хоёр behavioral hypothesis, information/cost/context, transparent intervention proposal.
- [learning/extended-curriculum/courses/BEHAV/SOURCES.md:3](../../../learning/extended-curriculum/courses/BEHAV/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Нэг reference-dependent/time-discount model-ийн quantitative prediction→өрсөлдөх information/search-cost тайлбар→нэг intervention-ийн causal design/effect/autonomy-welfare memo.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:MIND · Оюун санааны философи — Philosophy of Mind

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Mind/body/consciousness-ийн хоёр байр суурь, strongest objection/reply ба шинэ case-ийн essay.

Нотолгоо:

- [learning/extended-curriculum/courses/MIND/PLAN.md:87](../../../learning/extended-curriculum/courses/MIND/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/MIND/PLAN.md:1](../../../learning/extended-curriculum/courses/MIND/PLAN.md) — Mind/body/consciousness-ийн хоёр байр суурь, strongest objection/reply ба шинэ case-ийн essay.
- [learning/extended-curriculum/courses/MIND/SOURCES.md:3](../../../learning/extended-curriculum/courses/MIND/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Нэг маргааны хоёр primary text-ийн premise/inference/objection/reply→эмпирик hypothesis/metaphysical commitment evidence map→шинэ case-д revision. Ухамсрыг шийдсэн амлалтгүй.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:LING · Хэл шинжлэл — Linguistics

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Авиа/морфем/бүтэц/утга/хэрэглээ, 10–15 жишээний дүрэм ба held-out counterexample.

Нотолгоо:

- [learning/extended-curriculum/courses/LING/PLAN.md:87](../../../learning/extended-curriculum/courses/LING/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/LING/PLAN.md:1](../../../learning/extended-curriculum/courses/LING/PLAN.md) — Авиа/морфем/бүтэц/утга/хэрэглээ, 10–15 жишээний дүрэм ба held-out counterexample.
- [learning/extended-curriculum/courses/LING/SOURCES.md:3](../../../learning/extended-curriculum/courses/LING/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Нэг үзэгдлийн хоёр түвшний өгөгдөл/gloss/competing grammar→licensed corpus эсвэл synthetic elicitation→held-out evidence→хязгаарласан grammatical sketch; бүх field linguistics биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:EPI · Танин мэдэхүйн философи — Epistemology

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Knowledge/belief/truth/justification, source/luck/skepticism ба мэдлэгийн аудит.

Нотолгоо:

- [learning/extended-curriculum/courses/EPI/PLAN.md:87](../../../learning/extended-curriculum/courses/EPI/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/EPI/PLAN.md:1](../../../learning/extended-curriculum/courses/EPI/PLAN.md) — Knowledge/belief/truth/justification, source/luck/skepticism ба мэдлэгийн аудит.
- [learning/extended-curriculum/courses/EPI/SOURCES.md:3](../../../learning/extended-curriculum/courses/EPI/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Нэг epistemic luck/skepticism асуудлын хоёр primary argument→peer disagreement/testimony case→strong objection ба evidence-д шинэчилсэн essay; formal epistemology бүгд биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:ETH · Ёс зүй — Ethics

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Facts/values/stakeholders, хоёр normative lens, rights/cost/objection ба review нөхцөлтэй memo.

Нотолгоо:

- [learning/extended-curriculum/courses/ETH/PLAN.md:87](../../../learning/extended-curriculum/courses/ETH/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/ETH/PLAN.md:1](../../../learning/extended-curriculum/courses/ETH/PLAN.md) — Facts/values/stakeholders, хоёр normative lens, rights/cost/objection ба review нөхцөлтэй memo.
- [learning/extended-curriculum/courses/ETH/SOURCES.md:3](../../../learning/extended-curriculum/courses/ETH/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Хоёр normative primary argument→нэг uncertainty/rights/distribution conflict→objection/reply/consistency revision бүхий ethics dossier; бүх metaethics биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:EXIST · Экзистенциализм — Existentialism

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Freedom/facticity/responsibility/meaning, primary excerpt, хоёр philosopher ба constraint солигдсон essay.

Нотолгоо:

- [learning/extended-curriculum/courses/EXIST/PLAN.md:87](../../../learning/extended-curriculum/courses/EXIST/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/EXIST/PLAN.md:1](../../../learning/extended-curriculum/courses/EXIST/PLAN.md) — Freedom/facticity/responsibility/meaning, primary excerpt, хоёр philosopher ба constraint солигдсон essay.
- [learning/extended-curriculum/courses/EXIST/SOURCES.md:3](../../../learning/extended-curriculum/courses/EXIST/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Sartre ба нэг өөр philosopher-ийн selected primary text→context/translation/argument map→social constraint өөрчлөгдөх case-ийн comparative essay; complete works/эмчилгээ биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:PHSCI · Шинжлэх ухааны философи — Philosophy of Science

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Theory/measurement/auxiliary assumptions/model/value, хоёр философийн байр суурьтай claim audit.

Нотолгоо:

- [learning/extended-curriculum/courses/PHSCI/PLAN.md:87](../../../learning/extended-curriculum/courses/PHSCI/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/PHSCI/PLAN.md:1](../../../learning/extended-curriculum/courses/PHSCI/PLAN.md) — Theory/measurement/auxiliary assumptions/model/value, хоёр философийн байр суурьтай claim audit.
- [learning/extended-curriculum/courses/PHSCI/SOURCES.md:3](../../../learning/extended-curriculum/courses/PHSCI/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Нэг scientific question-ийн хоёр primary argument→нэг empirical episode-ийн instrument/assumption map→шинэ anomaly-д revision/objection бүхий dossier; бүх philosophy/statistics биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:HSCI · Шинжлэх ухааны түүх — History of Science

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Нэг scientific change-ийн primary excerpt/academic interpretation, timeline ба presentism/provenance.

Нотолгоо:

- [learning/extended-curriculum/courses/HSCI/PLAN.md:87](../../../learning/extended-curriculum/courses/HSCI/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/HSCI/PLAN.md:1](../../../learning/extended-curriculum/courses/HSCI/PLAN.md) — Нэг scientific change-ийн primary excerpt/academic interpretation, timeline ба presentism/provenance.
- [learning/extended-curriculum/courses/HSCI/SOURCES.md:3](../../../learning/extended-curriculum/courses/HSCI/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Нэг өөрчлөлтийн хоёр нарийн historical case→primary document/instrument/institution/translation evidence→өрсөлдөх narrative→comparative history dossier; дэлхийн бүх science түүх биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:SOC · Социологи — Sociology

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Микро/институт/бүтцийн түвшин, хоёр social theory, data/culture inference хязгаартай case.

Нотолгоо:

- [learning/extended-curriculum/courses/SOC/PLAN.md:87](../../../learning/extended-curriculum/courses/SOC/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/SOC/PLAN.md:1](../../../learning/extended-curriculum/courses/SOC/PLAN.md) — Микро/институт/бүтцийн түвшин, хоёр social theory, data/culture inference хязгаартай case.
- [learning/extended-curriculum/courses/SOC/SOURCES.md:3](../../../learning/extended-curriculum/courses/SOC/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Нэг inequality/organization question-ийн хоёр primary theoretical argument→open aggregate table/нэргүй excerpt→түвшин/measurement/alternative explanation→comparative dossier; эмзэг data цуглуулахгүй.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:RES · Судалгааны арга зүй

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Нэг research question, search/design/measurement/ethics/protocol, synthetic analysis trail.

Нотолгоо:

- [learning/extended-curriculum/courses/RES/PLAN.md:65](../../../learning/extended-curriculum/courses/RES/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/RES/PLAN.md:1](../../../learning/extended-curriculum/courses/RES/PLAN.md) — Нэг research question, search/design/measurement/ethics/protocol, synthetic analysis trail.
- [learning/extended-curriculum/courses/RES/SOURCES.md:3](../../../learning/extended-curriculum/courses/RES/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Structured search/inclusion log→measurement pilot→урьдчилсан analysis plan→нэг гол quantitative/qualitative analysis→dictionary/deviation/peer critique/revision-тэй reproducible study; IRB/real recruitment үүрэггүй.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:NEG · Харилцаа ба хэлэлцээр

Төлөв: `no_time_cap_evidence` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `optional_development`.

Одоогийн finite outcome: Сонсох/interests/BATNA/багц санал/хил, role-play ба implementation criteria-тай тохиролцоо/татгалзал.

Нотолгоо:

- [learning/extended-curriculum/courses/NEG/PLAN.md:65](../../../learning/extended-curriculum/courses/NEG/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/NEG/PLAN.md:1](../../../learning/extended-curriculum/courses/NEG/PLAN.md) — Сонсох/interests/BATNA/багц санал/хил, role-play ба implementation criteria-тай тохиролцоо/татгалзал.
- [learning/extended-curriculum/courses/NEG/SOURCES.md:3](../../../learning/extended-curriculum/courses/NEG/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Зорилго гүнзгийрүүлэхээр сонгосон үед хэрэглэх optional finite зам:

1. Нэг multi-issue negotiation-ийн reservation/BATNA/bargaining-zone preparation→third-party эсвэл asymmetric-information twist→contingent package/debrief/replay; mediation licence/албадсан win биш.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Доорх finite 2 дахь шат нь optional development. Ахисан үр дүнг тусад нь сонгож шаардсан үед түүнийг бодит prerequisite/нэгж/арга/шалгууртай төлөвлөнө; одоогийн intro-ийн required repair гэж тооцохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:LAW · Монгол Улсын эрх зүйн суурь мэдлэг

Төлөв: `deliberate_scope` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `no_scope_expansion_required`.

Одоогийн finite outcome: Монгол хүчинтэй эх/огноо/харьяалал, гэрээний баримт/эрх/үүргийг ялгаж мэргэжилтэнд асуулт бэлтгэх.

Нотолгоо:

- [learning/extended-curriculum/courses/LAW/PLAN.md:30](../../../learning/extended-curriculum/courses/LAW/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/LAW/PLAN.md:1](../../../learning/extended-curriculum/courses/LAW/PLAN.md) — Монгол хүчинтэй эх/огноо/харьяалал, гэрээний баримт/эрх/үүргийг ялгаж мэргэжилтэнд асуулт бэлтгэх.
- [learning/extended-curriculum/courses/LAW/SOURCES.md:3](../../../learning/extended-curriculum/courses/LAW/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Нэмэлт scope шаардахгүй; шинэ case-д хэрэглэх нь энэ хүрээний finite төгсгөл. Бүтэн хүчинтэй эх/amendment/үйлчлэх өдөр нээгдээгүй source gate хэвээр; Legalinfo index-ийг заалтын баталгаа болгохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:ECON · Эдийн засгийн суурь ойлголт

Төлөв: `deliberate_scope` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `no_scope_expansion_required`.

Одоогийн finite outcome: Scarcity/supply-demand/cost/measurement/money/policy, nominal-real/distribution ба shock-той микро/макро тайлан.

Нотолгоо:

- [learning/extended-curriculum/courses/ECON/PLAN.md:35](../../../learning/extended-curriculum/courses/ECON/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/ECON/PLAN.md:1](../../../learning/extended-curriculum/courses/ECON/PLAN.md) — Scarcity/supply-demand/cost/measurement/money/policy, nominal-real/distribution ба shock-той микро/макро тайлан.
- [learning/extended-curriculum/courses/ECON/SOURCES.md:3](../../../learning/extended-curriculum/courses/ECON/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Нэмэлт scope шаардахгүй; шинэ case-д хэрэглэх нь энэ хүрээний finite төгсгөл.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:MEDIA · Хэвлэл мэдээлэл ба мэдээллийн суурь боловсрол

Төлөв: `deliberate_scope` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `no_scope_expansion_required`.

Одоогийн finite outcome: Claim/source/original context/image/chart/AI citation шалгалт, uncertainty ба шинэ evidence-д revision.

Нотолгоо:

- [learning/extended-curriculum/courses/MEDIA/PLAN.md:36](../../../learning/extended-curriculum/courses/MEDIA/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/MEDIA/PLAN.md:1](../../../learning/extended-curriculum/courses/MEDIA/PLAN.md) — Claim/source/original context/image/chart/AI citation шалгалт, uncertainty ба шинэ evidence-д revision.
- [learning/extended-curriculum/courses/MEDIA/SOURCES.md:3](../../../learning/extended-curriculum/courses/MEDIA/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Нэмэлт scope шаардахгүй; шинэ case-д хэрэглэх нь энэ хүрээний finite төгсгөл.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:PRIV · Дижитал нууцлал ба хувийн мэдээллийн хамгаалалт

Төлөв: `deliberate_scope` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `no_scope_expansion_required`.

Одоогийн finite outcome: Personal data/threat/account/device/sharing, mock backup/recovery ба шинэ loss/disclosure condition.

Нотолгоо:

- [learning/extended-curriculum/courses/PRIV/PLAN.md:51](../../../learning/extended-curriculum/courses/PRIV/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/PRIV/PLAN.md:1](../../../learning/extended-curriculum/courses/PRIV/PLAN.md) — Personal data/threat/account/device/sharing, mock backup/recovery ба шинэ loss/disclosure condition.
- [learning/extended-curriculum/courses/PRIV/SOURCES.md:3](../../../learning/extended-curriculum/courses/PRIV/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Нэмэлт scope шаардахгүй; шинэ case-д хэрэглэх нь энэ хүрээний finite төгсгөл.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:PHYS · Хүний физиологийн суурь

Төлөв: `deliberate_scope` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `no_scope_expansion_required`.

Одоогийн finite outcome: Эс–эд–эрхтэн, бодис/энерги/дохио/feedback, шинэ condition-д хоёр ба түүнээс олон системийн механизм.

Нотолгоо:

- [learning/extended-curriculum/courses/PHYS/PLAN.md:34](../../../learning/extended-curriculum/courses/PHYS/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/PHYS/PLAN.md:1](../../../learning/extended-curriculum/courses/PHYS/PLAN.md) — Эс–эд–эрхтэн, бодис/энерги/дохио/feedback, шинэ condition-д хоёр ба түүнээс олон системийн механизм.
- [learning/extended-curriculum/courses/PHYS/SOURCES.md:3](../../../learning/extended-curriculum/courses/PHYS/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Нэмэлт scope шаардахгүй; шинэ case-д хэрэглэх нь энэ хүрээний finite төгсгөл. Механизмын сургалтыг онош/эмчилгээ/эмийн тун, нойр хасах эсвэл хүний эрсдэлтэй туршилт болгохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:SLEEP · Нойрны шинжлэх ухааны суурь

Төлөв: `deliberate_scope` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `no_scope_expansion_required`.

Одоогийн finite outcome: Sleep pressure/circadian/stages, diary/wearable/lab хязгаар, шинэ graph/shift-work case.

Нотолгоо:

- [learning/extended-curriculum/courses/SLEEP/PLAN.md:36](../../../learning/extended-curriculum/courses/SLEEP/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/SLEEP/PLAN.md:1](../../../learning/extended-curriculum/courses/SLEEP/PLAN.md) — Sleep pressure/circadian/stages, diary/wearable/lab хязгаар, шинэ graph/shift-work case.
- [learning/extended-curriculum/courses/SLEEP/SOURCES.md:3](../../../learning/extended-curriculum/courses/SLEEP/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Нэмэлт scope шаардахгүй; шинэ case-д хэрэглэх нь энэ хүрээний finite төгсгөл. Механизмын сургалтыг онош/эмчилгээ/эмийн тун, нойр хасах эсвэл хүний эрсдэлтэй туршилт болгохгүй.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 06:AIWEB · AI-тай хамт чанартай веб программ бүтээх

Төлөв: `deliberate_scope` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `no_scope_expansion_required`.

Одоогийн finite outcome: Requirement→AI task/diff→full flow/tests→security/a11y→release→measured restore→changed requirement.

Нотолгоо:

- [learning/extended-curriculum/courses/AIWEB/PLAN.md:55](../../../learning/extended-curriculum/courses/AIWEB/PLAN.md) — Курсийн scope, capstone ба гүнзгийрэлийн хил.
- [learning/extended-curriculum/courses/AIWEB/PLAN.md:1](../../../learning/extended-curriculum/courses/AIWEB/PLAN.md) — Requirement→AI task/diff→full flow/tests→security/a11y→release→measured restore→changed requirement.
- [learning/extended-curriculum/courses/AIWEB/SOURCES.md:3](../../../learning/extended-curriculum/courses/AIWEB/SOURCES.md) — SOURCES бүртгэлийг бүтнээр уншсан; index/overview ба бүтэн эх/runtime-ийн нээлтийн хязгаарыг хадгалсан.

Одоогийн хязгаарласан суурь/хэрэглээний outcome-ийг advanced degree-тэй андуурахгүй. Бүтэн lesson бичигдээгүй тул тайлбар/дадлагыг 2–3 цагт багтаахын тулд хассан гэж батлахгүй. Нэмэлт scope шаардахгүй; шинэ case-д хэрэглэх нь энэ хүрээний finite төгсгөл. Permission/integrity/a11y/restore-ийн зайлшгүй шалгуурыг цаг дууссан эсвэл coverage өндөр гэдгээр тэнцүүлэхгүй; AI coding/review-ийн тусламжийг ялгана.

23 курс 8×2–3 цагтай нэг хэвийн estimate хэрэглэсэн. Энэ курсийн declared outcome-д чанар буурсныг дангаараа батлахгүй; prerequisite, worked example, практик, feedback/transfer-ийг гүйцээхэд хугацаа сунгана.

### 04:CLOUD-00 · Танилцуулга ба нөөц

Төлөв: `deliberate_scope` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `no_scope_expansion_required`.

Нотолгоо:

- [full-stack/virtual-systems-services/00-introduction/02-computing-resources.md:37](../../../full-stack/virtual-systems-services/00-introduction/02-computing-resources.md) — Resource allocation/vCPU caveat, 115–126 over-provisioning жишээ бий.
- [full-stack/virtual-systems-services/00-introduction/03-why-cloud.md:79](../../../full-stack/virtual-systems-services/00-introduction/03-why-cloud.md) — On-prem/cloud cost/control/security харьцуулалт.

Нэмэлт advanced scope шаардахгүй: ресурс/VM/cloud суурь→workload сонголт→өөр workload/эрсдэлд сонголтоо засах finite intro outcome.

Cloud цуглуулгад 10 цаг/7 хоног, 2–3 цаг/нэгж эсвэл нийт цагийн cap олдсонгүй. Олдворыг цагийн cap үүсгэсэн гэж тайлбарлахгүй.

### 04:CLOUD-01 · Виртуалчлалын үндэс ба lifecycle

Төлөв: `instructional_gap` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `required_to_close_observed_gap`.

Нотолгоо:

- [full-stack/virtual-systems-services/01-virtualization-basics/01-vm-and-hypervisor.md:73](../../../full-stack/virtual-systems-services/01-virtualization-basics/01-vm-and-hypervisor.md) — Isolation жагсаалт абсолют; 102-т аюултай sandbox host-д нөлөөлөхгүй гэж хэлсэн.
- [full-stack/virtual-systems-services/01-virtualization-basics/03-virtualization-types.md:118](../../../full-stack/virtual-systems-services/01-virtualization-basics/03-virtualization-types.md) — Summary full virtualization=binary translation/удаан; body26,89-т хосолж болдгийг хэлсэн.
- [full-stack/virtual-systems-services/01-virtualization-basics/04-vm-lifecycle.md:123](../../../full-stack/virtual-systems-services/01-virtualization-basics/04-vm-lifecycle.md) — Assessment нь нэр/зүйрлэл; reproducible lifecycle/restore task байхгүй.

Нөхөх required доголдол:

- Body–summary зөрөө core mental model-ийг эвдэнэ.
- Гүн lifecycle амлалтад snapshot/disk/memory/clone dependency-ийн ажиглах ажил дутуу.

Шаардлагатай finite нэмэлт:

1. Абсолют isolation/full-para hierarchy-г summary/self-check хүртэл нэг утгатай засах.
2. Өөрийн VM эсвэл ил шошготой fixture-д create→snapshot→өөрчлөлт→restore/clone dependency lab.
3. Шинэ failure нөхцөлд snapshot юуг сэргээх/сэргээхгүй lifecycle report.

Hypervisor/malware/production cluster бүтээх шаардлагагүй.

Cloud цуглуулгад 10 цаг/7 хоног, 2–3 цаг/нэгж эсвэл нийт цагийн cap олдсонгүй. Олдворыг цагийн cap үүсгэсэн гэж тайлбарлахгүй.

### 04:CLOUD-02 · CPU, санах ой, I/O, migration

Төлөв: `instructional_gap` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `required_to_close_observed_gap`.

Нотолгоо:

- [full-stack/virtual-systems-services/02-cpu-memory-io/02-memory-virtualization.md:33](../../../full-stack/virtual-systems-services/02-cpu-memory-io/02-memory-virtualization.md) — GVA→GPA→HPA схем; address/offset-ийн тоон worked trace алга.
- [full-stack/virtual-systems-services/02-cpu-memory-io/04-live-migration.md:42](../../../full-stack/virtual-systems-services/02-cpu-memory-io/04-live-migration.md) — Dirty/copy rate convergence дурдсан; тооцох өгөгдөл/transfer task байхгүй.
- [full-stack/virtual-systems-services/02-cpu-memory-io/README.md:7](../../../full-stack/virtual-systems-services/02-cpu-memory-io/README.md) — Жинхэнэ гүн mechanism ойлгуулах амлалт.

Нөхөх required доголдол:

- Qualitative схем/нэрийн self-check-ээс mechanism-ийг шинэ input/state/output-той шалгах ажилд хүрээгүй.

Шаардлагатай finite нэмэлт:

1. Хоёр page mapping/offset/permission бүхий normal/error translation worked trace ба өөр бодлого.
2. Instruction/device request-ийн normal/VM-exit/PV замын trace.
3. RAM/dirty rate/network rate-ийн хүснэгтээр convergence/pause/abort шийдвэр ба шинэ case-ийн dossier.

Kernel implementation/тусгай hardware шаардахгүй; нэрийн жагсаалтын оронд нэг бодож шалгах механизм.

Cloud цуглуулгад 10 цаг/7 хоног, 2–3 цаг/нэгж эсвэл нийт цагийн cap олдсонгүй. Олдворыг цагийн cap үүсгэсэн гэж тайлбарлахгүй.

### 04:CLOUD-03 · Docker ба Compose

Төлөв: `instructional_gap` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `required_to_close_observed_gap`.

Нотолгоо:

- [full-stack/virtual-systems-services/03-containers-docker/03-docker-basics.md:130](../../../full-stack/virtual-systems-services/03-containers-docker/03-docker-basics.md) — Одоогийн команд: docker run -d --name mydb --publish 127.0.0.1:5432:5432 --env-file .env.docker --mount type=volume,source=mydb-data,target=/var/lib/postgresql/data postgres:18
- [full-stack/virtual-systems-services/03-containers-docker/03-docker-basics.md:149](../../../full-stack/virtual-systems-services/03-containers-docker/03-docker-basics.md) — mydb2 мөн postgres:18 ба target=/var/lib/postgresql/data.
- [full-stack/virtual-systems-services/03-containers-docker/05-docker-compose.md:68](../../../full-stack/virtual-systems-services/03-containers-docker/05-docker-compose.md) — image: postgres:18; 76-д dbdata:/var/lib/postgresql/data.
- [https://hub.docker.com/_/postgres:220](https://hub.docker.com/_/postgres) — Nov11 ба Nov12 нээсэн PGDATA хэсэг: 18+ PGDATA=/var/lib/postgresql/18/docker, mount=/var/lib/postgresql.

Нөхөх required доголдол:

- HIGH: image version ба volume target зөрсөн; intended persistence тайлбарыг команд нотлохгүй.
- Record→recreate→fresh backup restore-ийн зайлшгүй lab/шалгуур алга; command харах нь data-integrity skill биш.

Шаардлагатай finite нэмэлт:

1. 18+ mount/PGDATA contract засаж хуучин volume-ийг устгах/чимээгүй migrate хийхгүй тайлбарлах.
2. Нэг тусгаар local project-д synthetic record, recreate persistence, custom-format backup, өөр volume дахь fresh restore лаб.
3. Өгөгдлийн агуулга/constraint/шинэ бичилт, mount inspection ба rollback boundary-тай acceptance.

Version drift ба practical verification-ийн олдвор; 10 цаг үүсгэсэн нотолгоо байхгүй.

Cloud цуглуулгад 10 цаг/7 хоног, 2–3 цаг/нэгж эсвэл нийт цагийн cap олдсонгүй. Олдворыг цагийн cap үүсгэсэн гэж тайлбарлахгүй.

### 04:CLOUD-04 · Kubernetes

Төлөв: `scope_gap` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `required_to_close_observed_gap`.

Нотолгоо:

- [full-stack/virtual-systems-services/README.md:25](../../../full-stack/virtual-systems-services/README.md) — Нийт outcome: Docker/Kubernetes ойлгож ашиглах.
- [full-stack/virtual-systems-services/04-orchestration-kubernetes/README.md:25](../../../full-stack/virtual-systems-services/04-orchestration-kubernetes/README.md) — Модуль concepts/architecture; deep use-ийг хожим practice гэж үлдээсэн.
- [full-stack/virtual-systems-services/04-orchestration-kubernetes/03-pods-services-deployments.md:72](../../../full-stack/virtual-systems-services/04-orchestration-kubernetes/03-pods-services-deployments.md) — Placeholder registry.example.com image; runnable local lab нийлүүлээгүй.

Нөхөх required доголдол:

- Architecture intro legitimate боловч нийт ашиглах outcome-д хүрэх bounded runnable/troubleshooting assessment дутуу.

Шаардлагатай finite нэмэлт:

1. Нэг local namespace/image, Deployment/Service/config/resources/probes бүхий lab.
2. Bad image/selector/readiness/OOM/Pending-ийг events/log/endpoints-аар ялгаж засах.
3. Failed rollout→undo, least-privilege deny/secret/PVC boundary ба шинэ fault-ийн operational dossier.

CKA/admin degree эсвэл paid cluster шаардахгүй; нэг local workload lifecycle хангалттай.

Cloud цуглуулгад 10 цаг/7 хоног, 2–3 цаг/нэгж эсвэл нийт цагийн cap олдсонгүй. Олдворыг цагийн cap үүсгэсэн гэж тайлбарлахгүй.

### 04:CLOUD-05 · Сүлжээ ба хадгалалт

Төлөв: `instructional_gap` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `required_to_close_observed_gap`.

Нотолгоо:

- [full-stack/virtual-systems-services/05-network-storage-virt/01-network-virtualization.md:65](../../../full-stack/virtual-systems-services/05-network-storage-virt/01-network-virtualization.md) — NAT/bridged/host-only тодорхойлолт; packet/DNS/route/filter trace үгүй.
- [full-stack/virtual-systems-services/05-network-storage-virt/04-san-nas.md:62](../../../full-stack/virtual-systems-services/05-network-storage-virt/04-san-nas.md) — NAS нь SAN-аас удаан гэсэн universal claim.
- [full-stack/virtual-systems-services/GLOSSARY.md:72](../../../full-stack/virtual-systems-services/GLOSSARY.md) — Glossary speed-ийг workload/implementation-dependent гэж ялгасан.

Нөхөх required доголдол:

- Interface semantics-ийг performance/үнэний fixed ranking-тай хутгасан.
- Operation/failure diagnosis шинэ case-д хэрэглэх worked trace дутуу.

Шаардлагатай finite нэмэлт:

1. Local request→DNS→route/NAT→filter→listener trace, нэг DNS ба нэг deny case.
2. Block/file/object update/delete/persistence/backup contract-ийг fixture-ээр харьцуулах.
3. Workload/permission/recovery-based сонголт, шинэ failure report; universal ranking-ийг засах.

SAN hardware/full SDN controller төсөл шаардлагагүй.

Cloud цуглуулгад 10 цаг/7 хоног, 2–3 цаг/нэгж эсвэл нийт цагийн cap олдсонгүй. Олдворыг цагийн cap үүсгэсэн гэж тайлбарлахгүй.

### 04:CLOUD-06 · Cloud models ба economics

Төлөв: `instructional_gap` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `required_to_close_observed_gap`.

Нотолгоо:

- [full-stack/virtual-systems-services/06-cloud-models/01-what-is-cloud.md:31](../../../full-stack/virtual-systems-services/06-cloud-models/01-what-is-cloud.md) — Broad network access=internet/аль ч төхөөрөмж гэж хэтрүүлсэн.
- [full-stack/virtual-systems-services/06-cloud-models/03-deployment-models.md:63](../../../full-stack/virtual-systems-services/06-cloud-models/03-deployment-models.md) — Private=бүрэн security/control; 72-т автомат биш гэсэн caveat.
- [full-stack/virtual-systems-services/06-cloud-models/04-cloud-economics.md:104](../../../full-stack/virtual-systems-services/06-cloud-models/04-cloud-economics.md) — Cost variable жагсаалт; unit×rate×duration worked calculation/task үгүй.

Нөхөх required доголдол:

- Body/summary shorthand нь NIST ба responsibility contract-тай нийцэхгүй.
- TCO/FinOps хэрэглээнд нэгжтэй тооцоо/sensitivity artifact дутуу.

Шаардлагатай finite нэмэлт:

1. NIST characteristics/service-specific responsibility-г counterexample-тай нэг утгатай болгох.
2. Synthetic workload-ийн compute/storage/request/network/log/support cost calculation ба rate/date assumptions.
3. Хоёр deployment/service хувилбарын control/security/recovery/TCO report, workload өөрчлөх threshold.

Certification/төлбөр үүсгэхгүй, нэг workload-ийн бодож хамгаалах тооцоо хангалттай.

Cloud цуглуулгад 10 цаг/7 хоног, 2–3 цаг/нэгж эсвэл нийт цагийн cap олдсонгүй. Олдворыг цагийн cap үүсгэсэн гэж тайлбарлахгүй.

### 04:CLOUD-07 · Cloud practice/serverless/IaC

Төлөв: `scope_gap` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `required_to_close_observed_gap`.

Нотолгоо:

- [full-stack/virtual-systems-services/07-cloud-practice/README.md:3](../../../full-stack/virtual-systems-services/07-cloud-practice/README.md) — Онолоос practice гэж нэрлэсэн.
- [full-stack/virtual-systems-services/07-cloud-practice/03-serverless.md:49](../../../full-stack/virtual-systems-services/07-cloud-practice/03-serverless.md) — Hello handler; retry/partial failure/idempotent effect fixture/task үгүй.
- [full-stack/virtual-systems-services/07-cloud-practice/04-iac.md:89](../../../full-stack/virtual-systems-services/07-cloud-practice/04-iac.md) — Snippet conceptual гэж зөв шошголсон, runnable lifecycle хараахан биш.

Нөхөх required доголдол:

- Service survey нь intro-д зөв; practice амлалтад нэг workload/IAM/retry/state lifecycle-ийн нотолгоо дутуу.

Шаардлагатай finite нэмэлт:

1. Нэг event workload-д duplicate/timeout/partial-failure ба durable idempotent effect lab.
2. IaC validate→reviewed plan→state/drift/replacement analysis→backup/restore/cleanup dossier.
3. Local/mock ба тусдаа зөвшөөрөх live sandbox gate, identity/quota/budget/verified cleanup-ийг ялгах.

Бүх provider/service биш; нэг workload ба нэг lifecycle. Live run-гүйг completed гэж тооцохгүй.

Cloud цуглуулгад 10 цаг/7 хоног, 2–3 цаг/нэгж эсвэл нийт цагийн cap олдсонгүй. Олдворыг цагийн cap үүсгэсэн гэж тайлбарлахгүй.

### 04:CLOUD-08 · Security/performance/review

Төлөв: `instructional_gap` · 10 цагийн шалтгаан: `not_supported` · нэмэлтийн төрөл: `required_to_close_observed_gap`.

Нотолгоо:

- [full-stack/virtual-systems-services/08-security-performance-review/03-performance-scalability.md:27](../../../full-stack/virtual-systems-services/08-security-performance-review/03-performance-scalability.md) — Benchmark зөв санал болгосон ч input/command/acceptance task үгүй.
- [full-stack/virtual-systems-services/08-security-performance-review/04-exam-prep.md:125](../../../full-stack/virtual-systems-services/08-security-performance-review/04-exam-prep.md) — Эзэмшсэн narrative; 152-т бүх курс дууссан claim.
- [full-stack/virtual-systems-services/08-security-performance-review/04-exam-prep.md:137](../../../full-stack/virtual-systems-services/08-security-performance-review/04-exam-prep.md) — Assessment найман нэр/diagram тайлбар; failure/recovery/performance capstone үгүй.

Нөхөх required доголдол:

- Theoretical recall-ийг operational security/performance mastery-тэй андуурах narrative.
- Нэг шинэ нөхцөлд diagnose→restore→measure-г нэгтгэсэн capstone дутуу.

Шаардлагатай finite нэмэлт:

1. Local service-д least-privilege deny/secret-log audit/image review/incident tabletop.
2. Representative baseline ба өөр load/resource profile-ийн latency percentiles/throughput/error/saturation measurement.
3. Шинэ fault+workload-ийн recovery/RPO-RTO/SLO/cost dossier; уншсаныг mastery гэж хэлэхгүй wording.

Нэг local system-ийн finite capstone; 100% availability/бүх SRE professional competency амлахгүй.

Cloud цуглуулгад 10 цаг/7 хоног, 2–3 цаг/нэгж эсвэл нийт цагийн cap олдсонгүй. Олдворыг цагийн cap үүсгэсэн гэж тайлбарлахгүй.

## Энэ удаа нээсэн анхдагч/албан эхийн харьцуулалт

- [PostgreSQL official image](https://hub.docker.com/_/postgres) — PGDATA/_FILE/init scripts, Nov12 дахин нээсэн; image runtime ажиллуулаагүй.
- [PostgreSQL18 pg_restore](https://www.postgresql.org/docs/18/app-pgrestore.html) — Архив→fresh DB restore, exit-on-error, ownership/privilege boundary; Nov12 HTML.
- [Docker volumes](https://docs.docker.com/engine/storage/volumes/) — Named volume lifecycle, backup/restore; Nov12 HTML/Context7 Docker docs.
- [NIST SP800-145](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf) — Definition/5 characteristics/3 models/4 deployment models; Nov11 PDF текст, pp5–6.
- [Kubernetes Secrets](https://kubernetes.io/docs/concepts/configuration/secret/) — etcd default encryption/RBAC/Pod indirect access warning; Nov11 HTML.
- [Kubernetes troubleshooting](https://kubernetes.io/docs/tasks/debug/debug-application/) — Pod/Service/StatefulSet failure resources; Nov11 index/body, бүх child task биш.
- [Terraform sensitive state](https://developer.hashicorp.com/terraform/language/manage-sensitive-data) — State/plan sensitivity, sensitive vs ephemeral; Nov11 HTML.
- [AWS Lambda retries](https://docs.aws.amazon.com/lambda/latest/dg/invocation-retries.html) — Invoker-specific retry/duplicate effect; Nov11 HTML.
- [MIT6.5840 schedule](https://pdos.csail.mit.edu/6.5840/schedule.html) — Raft/KV/sharded-KV lab progression; Nov11 schedule, labs ажиллуулаагүй.
- [Software Foundations PLF](https://softwarefoundations.cis.upenn.edu/plf-current/toc.html) — Semantics/Hoare/type-safety progression; Nov11 index, theorem proof хийгээгүй.
- [LLVM tutorial](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/index.html) — Lexer→AST→IR→control/mutation→object/debug progression; Nov11 index.
- [MIT Linguistics assignments](https://ocw.mit.edu/courses/24-900-introduction-to-linguistics-fall-2012/pages/assignments/) — Critical summary/argumentative essay/grammatical sketch/revision; Nov11 index, PDFs биш.
- [COS preregistration](https://www.cos.io/initiatives/prereg) — Planned vs unplanned/deviation report; Nov11 HTML.
- [W3C accessibility evaluation](https://www.w3.org/WAI/test-evaluate/) — Automated tools alone cannot prove conformance; Nov11 HTML.
- [Google SRE SLOs](https://sre.google/workbook/implementing-slos/) — User-facing SLO/error-budget/revision process; Nov11 HTML.
- [UTHealth neuroscience](https://nba.uth.tmc.edu/neuroscience/m/s1/chapter01.html) — Action potential/resting potential mechanisms, Nov11 selected textbook text; personal diagnosis биш.
- [NHLBI sleep cycle](https://www.nhlbi.nih.gov/health/sleep/sleep-wake-cycle) — Sleep need vs clock/cues ялгааны selected text, Nov11; treatment биш.
- [OpenStax homeostasis](https://openstax.org/books/anatomy-and-physiology-2e/pages/1-5-homeostasis) — Feedback mechanism selected text, Nov11; клиник thresholds/хувийн зөвлөгөө биш.

Их сургуулийн урт syllabus нь манай суралцагчид ижил бүх сэдэв эсвэл ижил цаг шаардана гэсэн нотолгоо биш. Эдгээрийг finite extension-ийн хэлбэр/verification boundary-тай харьцуулахад ашигласан.

## Баталсан хүрээ ба үлдсэн хил

- 34 PLAN+34 SOURCES-ийг агуулгаар уншсан; 288 бүтэн lesson хараахан байхгүй тул тэдний prose/runtime/mastery аудит хийсэн гэж хэлэхгүй.
- 36 cloud lesson, 9 module README, cloud README/ROADMAP/GLOSSARY-ийн text/code/examples/self-check-ийг уншсан. Том output-ийн тасарсан хэсгийг Nov11 дахин нээсэн; blank/border-only lines-ийг зарим output-д хассан.
- Nov12 course files-ийн SHA256/одоогийн snippet-ийг дахин бүртгэсэн; extended master PLAN-д content-first policy paragraph нэмэгдсэн.
- External comparisons нь дээрх яг нээсэн хүрээ; бүх linked textbook/paper/course-г мөр бүрээр шалгасан биш. LAW хүчинтэй бүтэн эхийн source gate хэвээр.
- MIT behavioral calendar, NetApp SAN/NAS URL, AWS security whitepaper болон зарим хуучин URL fetch/access алдаатай; тэднийг verified source гэж ашиглаагүй. Nov12 pg_dump URL хоёр оролдлого timeout; fresh pg_restore/image/volume sources нээгдсэн.
- Энэ audit-ийн үед VM/container/cluster/Terraform/DB runtime эсвэл learner performance хийгээгүй. Docker daemon unavailable нь proof-ийн хил; WSL/global setting/reset/install хийгээгүй.
- Нэг хэвийн 8×2–3h нь planning pattern; түүнийг бүх intro defective, бүх салбарт degree хэрэгтэй, эсвэл 10h/week шууд шалтгаан гэж дүгнээгүй.

Бүтнээр уншсан source/course файлын inventory: **116 файл** (68 extended + 48 cloud). SHA256 ба path inventory нь [JSON](extended-cloud.json)-д. Заавар/policy файлуудыг тусад нь filesRead-д нэмсэн. Audit нь эх хичээл, каталог, root PROGRESS, хувийн READING-ийг өөрчлөөгүй.

## Аудитын дараах CLOUD03 хэрэгжилтийн тэмдэглэл

2026-11-12: PostgreSQL18-ийн гурван volume target-ийг засаж, conceptual backend/admin role-ийн хилийг тодруулсан. [06 лаборатори](../../../full-stack/virtual-systems-services/03-containers-docker/06-persistence-recovery-lab.md)-д тусгаар project/digest/secret, recreate-content equality, host archive, өөр volume дахь fresh restore, constraint/identity, өөрийн FK/backup-point ажил, hint/суулт/үнэлгээ/эхийн хүрээг бичив. Модулийн README ба 05-ын дараагийн холбоос шинэ lesson-д орно.

Статик QA: PowerShell10 block AST0 errors; synthetic digest/secret-тэй temporary Compose fixture-ийн `config --quiet` exit0; шинэ lesson-ийн локал холбоос ба audit evidence path/line bound алдаагүй. Docker CLI29.8.2 ажилласан ч desktop-linux Server pipe байхгүй тул контейнер/SQL/pg_dump/pg_restore ажиллуулаагүй. Runtime ба root-ийн catalog/overview/build-status integration хүлээгдсэн. Бие даасан review доор бүртгэгдсэн. Бусад7 cloud required repair ба25 optional extension completed биш.

Бие даасан review, 2026-11-12: `audit_web_time` шинэ 06-г бүтнээр, 03/05-ын mount/scope өөрчлөлтийг read-only хянаж CRITICAL/HIGH/MEDIUM олдворгүй гэж тайлагнав. Тусдаа volume/fresh-target, secret, binary-safe archive copy, transactional restore, агуулга/constraint/identity ба үнэлгээний уялдааг тулгасан; official image/Compose/pg_restore эхүүдийг дахин нээсэн. Review нь Docker/SQL runtime эсвэл AST/config дахин ажиллуулалт биш. Docker runtime ба root-ийн каталог/бэлтгэлийн төлөвийн integration хүлээгдсэн хэвээр.
