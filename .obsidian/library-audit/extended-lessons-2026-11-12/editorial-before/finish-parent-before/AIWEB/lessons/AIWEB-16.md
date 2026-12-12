---
course_id: AIWEB
unit_id: AIWEB-16
material_status: source_checked
prepared_date: 2026-11-12
---
# AIWEB-16 · Нэгдсэн бүтээл, өөрчилсөн шаардлага

[Курс](../README.md) · [Суулт](../SESSIONS.md#aiweb-16) · [Шалгуур](../CHECKPOINT.md)

## Хийсэн бүтээгдэхүүнээ нотолгоотой хамгаалах

Одоо ном олох→нээх→өөрийн note хадгалах→дараа үргэлжлүүлэх жижиг app-аа нэгтгэнэ. Capstone нь шинэ бүх framework нэмэх ажил биш. Өмнөх нэгжүүдийн чухал чадварыг нэг өөрчлөгдсөн нөхцөлд хамт хэрэглэж чадахыг шалгана. Гоё screenshot, олон мөр код, AI-ийн «бэлэн» тайлан нь source/test/permission/a11y/restore evidence-ийг орлохгүй.

Багшийн жишээнүүд тусдаа нөхцөлтэй өнгөний UI, password/card API, operations rehearsal байсан. Тэдгээр нь таны номын CRUD аппын бүх feature-ийг нэгтгэсэн бэлэн шийдэл биш. Independent app-ийн код, шаардлага, хоёр хэрэглэгчийн эрх, migration, гол урсгалыг та өөрийн нөхцөлд байгуулж нотлох ёстой. AI бичсэн хэсэг тусламжтай хэвээр; шаардлага/review удирдсан чадварыг тусад нь үнэлж болно.

## Нэгдсэн нотолгооны хавтас

| Бүтээл | Холбох нотолгоо | Хүлээн авах асуулт |
| --- | --- | --- |
| Brief/flow/criteria | Prototype/хэрэглэгчийн эсвэл role-play олдвор | Хэний ямар ажил дуусав? |
| Source/schema/шийдвэр | Revision, lock, data flow | Хил ба trade-off ойлгомжтой юу? |
| Security | A/B/guest matrix, direct negative tests | Бусдын өгөгдөл хамгаалагдав уу? |
| Accessibility/UI | Keyboard/AT/resize/error тайлан | Гол урсгал өөр аргаар дуусах уу? |
| Tests | RED/GREEN, raw output, coverage scope | Зөв хүлээлтээр бодит шалгалт хийв үү? |
| Reliability | Duplicate/failure/restore/raw latency | Өгөгдөл хадгалагдаж сэргэв үү? |
| Handoff | Runbook, known limits, update/rollback | Өөр хүн үргэлжлүүлж чадах уу? |

Файлууд хоорондоо criterion ID-гаар холбогдоно. «Security: done» гэсэн checkbox-ийн цаана яг тест/гаралт/хувилбар байхгүй бол evidence дутуу. Тест бүхэлдээ pass боловч B-ийн note харагдах, ноорог алдагдах, keyboard гол урсгал тасрах зэрэг зайлшгүй алдааг нийт оноогоор нөхөж тэнцүүлэхгүй.

## Багшийн хамгаалалтын жишээ

Өөр зохиомол ticket app-ын баг «бүх тест ногоон» гэв. Шалгагч guest-аар ticket attachment URL хүсэхэд файл ирэв. Гол list/detail нь owner guard-тай боловч attachment зам дутуу байжээ. Баг тестийн хувь өндөр гэж маргасангүй; resource matrix-д attachment нэмээд negative case эхлүүлж засав. Дараа нь cache/log/backup-д тэр файл ямар хилтэйг тулгав. Нэг олдвор нь бүх app найдваргүй гэсэн ерөнхий дүгнэлт биш, тодорхой шаардлага зөрчсөн нотолгоо.

Таны хамгаалалтад мөн source-ийн нэг хүсэлтийг мөрдөж, алдаа ирэхэд UI/DB юу болох, rollback үед юу хадгалагдахыг тайлбарлана. Ажиллуулаагүй cloud/CI/AT case байвал pending гэж ил бич. Бодит хэрэглэгчийн судалгааг role-play-аар орлуулсан бол шошго нь харагдана.

## Өөрчилсөн шаардлага

Шалгуулах үед багш дараах нөхцөлийн нэгийг өгнө: note-ийг урилгатай хүнд read-only хуваалцах; account сольсон browser хуучин private cache харуулахгүй байх; commit болсон ч response тасарсан save; хуучин backup-ийг шинэ schema-д сэргээх. Суралцагч эхлээд шинэ criterion ба нөлөөлөх data/permission/state-ийг өөрөө гаргана. Дараа AI-д жижиг task brief өгч, diff-ийг тайлбарлаж, шинэ negative/regression тест сонгоно. Бэлэн хариуг энд өгөөгүй.

## Дэмжлэгтэй ажил

Дээрх хүснэгтээр өөрийн evidence-ийн замуудыг холбо. Байхгүйг «дууссан» гэж бөглөхгүй, яг ямар ажил дутууг бич. Нэг урсгалын criterion→source→test→raw output→known limit холбоог багшид тайлбарла. Hint: screenshot нь SQL commit эсвэл permission denial-ийн бүрэн нотолгоо биш.

## Бие даасан хамгаалалт ба давтлага

Багшийн сонгосон нэг шинэ нөхцөлд өөрийн шаардлага/шинжилгээ/review-ийг бэлэн шийдэлгүй хий. Код AI-аар бичүүлсэн бол тэр хэмжээг тэмдэглэ. Нэгдсэн рубрикийн хэрэглэх ба шилжүүлэх чадварыг тусад нь үнэл; өмнөх харуулаагүй бүх чадварыг capstone pass-аар автоматаар тэнцүүлэхгүй. 1–2 долоо хоногийн дараа өөр нөхцөлд diff тайлбарлах/тест сонгох ажил давт.

## Дуусах хил

PLAN-ийн зайлшгүй чанар, CHECKPOINT-ийн evidence биелсэн үед энэ хязгаарласан курс дуусна. Энэ нь бүх вебийн мэргэшил, zero-bug баталгаа, public release-ийн зөвшөөрөл биш. Төлбөр/олон tenant/LLM feature зэрэг шинэ хэрэгцээ гарвал шинэ scope, prerequisite, эрсдэл, төсөвтэйгээр тусдаа төлөвлөнө.

## Эх ба бодит хүрээ

2026-11-12: [W3C evaluation](https://www.w3.org/WAI/test-evaluate/), automated+human assessment; [ASVS5.0.0](https://asvs.owasp.org/), verification requirements-ийн зориулалт; [Google SRE SLOs](https://sre.google/workbook/implementing-slos/), measurement limits. Capstone/evidence rubric нь энэ сургалтын зохиогчийн үнэлгээ. Суралцагч capstone хийсэн, app нийтэд гарсан гэж бүртгээгүй.
