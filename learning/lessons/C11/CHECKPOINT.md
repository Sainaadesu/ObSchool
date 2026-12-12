# C11 · Ажиллуулах ба сэргээх нотолгоо — бие даасан checkpoint

Холбогдох нэгжүүд: [C11-01](C11-01.md) · [C11-02](C11-02.md) · [C11-03](C11-03.md). Модулийн prerequisite ба цаг: [ROADMAP](../../../ROADMAP.md).

Энэ нь суралцагчийн дараа хийх ажил; бэлэн шийдэл биш. Тухайн нэгжүүдийн шаардлагатай суурийг нотолсны дараа эхэл. Албан ёсны баримт, өөрийн тэмдэглэл, debugger ашиглаж болно. Hint/код авсан хэсгийг assisted гэж ялга; шинэ өөрчилсөн ажлыг өөрөө хамгаалж байж independent гэж бүртгэнэ.

## Хийх бодит ажил

Өөрийн системийг Linux process/service/env/log ба network/TLS/proxy-ийн зурагтай холбо. PowerShell ба Bash-ийн terminal-аа ялга.
Docker image/container/volume ба Compose config-оо тайлбарлаж, дахин бэлтгэж ажиллуул. Сурагчийн үндсэн DB-д туршилт хийхгүй.
Lint/typecheck/test/build CI урсгал бүтээ; локал rehearsal ба hosted CI run-ийг тусад нь бүртгэ.
Тусдаа backup/restore target ашиглаж мөр/constraint/identity-г шалга. Нэг deployment failure, migration/код/data rollback-ийн өөр өөр хилийг runbook-д бич.

## Зайлшгүй шалгах нөхцөл

Хэвийн: шинэ орчинд README-г дагаж startup/health.
Зааг: хоосон шинэ DB, container restart, config дутуу.
Алдаа: process зогсох, буруу port/env, migration унах, backup сэргээгээгүй байх.
Шинэ шаардлага: release-ийг буцаахад data format үл нийцвэл ямар шийдвэр гаргахыг rehearsal хий.

Хүлээлтийг тестийн үр дүн харахаас өмнө бич. Зөвхөн энгийн happy path эсвэл нэг ногоон test нь бүх шалгуурыг нотлохгүй.

## Хүлээлгэн өгөх нотолгоо

Команд/орчин/гаралт, CI ба Docker-ийн бодит status, restore нотолгоо, incident/runbook. Хийгдээгүй live TLS/cloud/CI-г шалгасан гэж бичихгүй; public deploy/төлбөрийг тусад нь зөвшөөрнө.

Файл/commit, команд, орчин/хувилбар, expected ба actual, тусламж, шалгаагүй хүрээг root PROGRESS-д холбо. Өөрийн эх өгөгдөл ба бусдын үндсэн санг өөрчлөх/устгахгүй. Public publish/төлбөр энэ checkpoint-ийн автомат алхам биш.

## Үнэлгээ ба төгсөх хил

Тайлбарлах / хэрэгжүүлэх / алдаа засах / өөр нөхцөлд хэрэглэх тус бүр 0–2. 0 нь нотолгоогүй, 1 нь тусламжтай/дутуу, 2 нь бие даасан. Нийт ≥7/8, хэрэгжүүлэлт ба шилжүүлэлт тус бүр 2; дээрх зайлшгүй кейсүүд бүгд батлагдсан үед модулийг давна. Ноцтой эрх/нууц/өгөгдлийн алдааг нийлбэр оноогоор нөхөхгүй.

Тэнцээгүй бол яг дутуу нэгжийг нөхөж, нэг өөрчилсөн шинэ ажилд дахин шалгана. Бүх курсыг эхнээс нь давтахгүй. Материал бэлэн, жишээний тест ногоон гэдгээр суралцагчийн ахицыг ахиулахгүй.

## 2026-11-12 — C11-04 нэмэлтийн нотолгоо

[C11-04](C11-04.md) · [Суулт](SESSIONS.md#c11-04)

Linux user service-ийн бодит start/stop, user/path/env, config ба permission failure, journal diagnosis, scoped recovery/HTTP200. Linux runtime байхгүйг Windows fixture PASS-аар орлуулахгүй.

Багшийн fixture/AI код/ногоон тест нь өөрийн бие даасан кейсийг орлохгүй. Command/config/version, expected/actual, авсан тусламж, ажиллуулаагүй хүрээг бодитоор тэмдэглэ.

## 2026-11-12 — C11-05 нэмэлтийн нотолгоо

[C11-05](C11-05.md) · [Суулт](SESSIONS.md#c11-05)

Actual app SQL, narrowly limited role, fail-safe versioned migration, readiness/dependency recovery, no-skip DB/browser gate, шинэ target ordered data/constraint/version restore. Docker/Linux/hosted CI runtime pending бол түүнийг PASS гэж үзэхгүй.

Багшийн fixture/AI код/ногоон тест нь өөрийн бие даасан кейсийг орлохгүй. Command/config/version, expected/actual, авсан тусламж, ажиллуулаагүй хүрээг бодитоор тэмдэглэ.
