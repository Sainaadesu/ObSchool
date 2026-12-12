# Human/life ба AIWEB — тусдаа хяналтын хүрээ

2026-11-13. Энэ тайланг өмнөх зохиогчийн `build-human-*` тайлангаас тусдаа бэлтгэв. Материалын бэлтгэлийг суралцагчийн ахиц, локал шалгалтыг native/live ажиллагаа гэж дэвшүүлээгүй.

## Яг уншиж, тулгасан зүйл

- AIWEB-ийн **16 хичээлийн бүтэн эхийг** PLAN-ийн 16 мөртэй уншиж харьцуулав. README, BUILD_STATUS, CHECKPOINT, SESSIONS-ийн бүтэц/унших хүрээ, manifest-ийн metadata-г тулгасан.
- Human/life-ийн **96 нэгжид** PLAN нэр/ID, H1, frontmatter, manifest-ийн эхийн URL/хэсэг/огноо, курсийн README/SESSIONS/CHECKPOINT/BUILD_STATUS-ийн файл ба холбоосыг тулгасан. Энэ нь бүх 96 хичээлийн өгүүлбэр бүрийн бие даасан шинжлэх ухааны аудит биш.
- ECON-03, NEG-05, PHYS-02, SLEEP-05-ыг энэ удаа бүтэн уншиж, өмнө мэдээлсэн нөхөлтүүд болон өгөгдлийн гарал/хязгаарыг шалгасан. NEURO-01-ийн authoring өгөгдөл/эхийн мөр, RES SESSIONS, PHYS CHECKPOINT, PRIV-ийн restore evidence-ийг нэмэлтээр уншсан. Parent-ийн өмнөх 12 төлөөлөх хичээлийн уншлагыг өөрийн шинэ бүтэн уншлага гэж тооцоогүй.
- **2026-11-13-нд шинээр нээсэн гадаад эх нь SLEEP-05-ын PLOS анхдагч өгүүллийн сонгосон Results/Methods хэсэг.** Бусад эхийн 2026-11-12-ны access мөрийг өнөөдрийн web recheck гэж шинэчлээгүй.

## Олдвор ба хийсэн засвар

| Олдвор | Хийсэн зүйл / эзэмшил |
| --- | --- |
| SLEEP-05-ын бодит нийтлэлийн сонгосон үр дүнгийн доорх ердийн footer бүх өгөгдөл шинээр зохиосон гэж бичсэн байв. SLEEP README мөн бүх тоо/дасгал зохиомол гэж ерөнхийлсөн. | Зөвхөн SLEEP README ба SLEEP-05-ын гарал тайлбарыг засав: нийтлэлийн бодит сонгосон үр дүн ба зохиомол А/B шилжүүлэх ажлыг ялгасан. Анхны эхийн 11-12 огноог хадгалж, яг 11-13-нд нээсэн хэсэг/хилийг тусдаа нэмсэн. |
| AIWEB-05 independent ажил auth guard хассан diff-ийг хянахыг хүссэн ч бодит жижиг diff хараахан өгөөгүй байв. | Parent synthetic before/after diff, `store` ба `session.user_id`-ийн өгсөн утга, A/B regression хүлээлтийг өөрөө гаргах ажил нэмсэн. Шинэ хэсгийг дахин уншиж, олдвор шийдэгдсэнийг батлав. |
| AIWEB-16 evidence хүснэгтийн дараа mandatory алдааны жишээнд `no-draft loss` гэсэн эсрэг утгатай хэллэг орсон байв. | Parent `ноорог алдагдах` гэж зассан. Одоогийн мөрийг дахин уншиж, олдвор шийдэгдсэнийг батлав. |
| AIWEB-10 dialog, AIWEB-12 list endpoint кейс нь бодит runtime олдвор мэт уншигдах эрсдэлтэй байсан гэж өмнөх review мэдээлсэн. | Хоёул одоо **зохиомол** гэж ил шошготой, шинэ апп дээр ажигласан тестийн тайлан биш гэдгээ тайлбарласан. Энэ удаагийн 16 бүтэн эхийн уншлагаар хоёр шошгыг батлав. |

SLEEP-ийн засварын өмнөх яг байтууд [finish-human-before/SLEEP-README.md](../../../.obsidian/library-audit/extended-lessons-2026-11-12/editorial-before/finish-human-before/SLEEP-README.md), [finish-human-before/SLEEP-05.md](../../../.obsidian/library-audit/extended-lessons-2026-11-12/editorial-before/finish-human-before/SLEEP-05.md)-д байна. SHA-256 нь тус тус `EC78A0EA15D55DB90FE80BB56271C5A76A715E42CBD7D71E8633F49ABC3E185F`, `AA1B8AA17F6F1F2AED614FE215ABA8FA59E7EC49E4196ADC162B6C4DE529F97C`.

`build-human-sleep.json` болон renderer-ийг энэ agent засаагүй. Parent SLEEP-05-ын `adaptation` өгөгдөлд мөн энэ ялгааг хадгалсныг одоогийн JSON мөрөөс тулгасан; дахин render хийхэд ердийн footer-оор шинэ засварыг дарж болохгүй.

## AIWEB-ийн онцгой тулгалт

- **06:** нэг бүтэн UI/API/DB урсгалын утга, criterion-оос RED гаргах, import error ба behavior RED-ийг ялгах, түүхэн RED ба өнөөдрийн rerun, багшийн өнгөний app ба бие даасан номын app-ийн зааг тодорхой.
- **08:** identity ба permission, list/detail/update/delete/export зам, хүсэлт бүрийн эрх, A/B/guest/expiry, logout/revoke-ийн registry, RAM bearer ба cookie загварын хил, шууд API negative ажил бий.
- **10:** semantic label, keyboard/focus/dialog, contrast/reflow/error/status, automated/гар/AT-ийн ялгаа, сонгосон AT байхгүй бол pending үлдээх нөхцөл бий. Dialog кейс нь одоо **зохиомол** гэж ил бичигдсэн.
- **12:** criterion→oracle→test, unit/integration/E2E/гар шалгалтын хил, source-ийн буруу занг дагасан тест, coverage denominator/skip/branch/function-ийн ялгаа бий. List endpoint кейс нь одоо **зохиомол** гэж ил бичигдсэн.
- **15:** eligible request-ээс SLI/SLO/error budget, backup ба шинэ target restore, RPO/RTO зорилт ба хэмжилт, schema/rows/constraint/version/app-read-ийн ялгаа, локал ба production DR-ийн зааг бий.
- **16:** өмнөх teacher fixture-үүд independent номын CRUD-ийн бэлэн шийдэл биш; capstone-д source/test/security/a11y/restore/handoff, шинэ шаардлага, AI тусламж ба хүний хяналтын нотолгоог ялгасан. Mandatory failure-ийг оноогоор нөхөхгүй.

Өөрчилсөн ажлын бодит оролдлогыг урьдчилан бөглөөгүй. AIWEB-ийн бэлэн материал, багшийн жишээний шалгалт нь суралцагч app бүтээж тэнцсэн гэсэн бүртгэл биш.

## Энэ удаагийн локал шалгалт

[finish-human-verify.py](finish-human-verify.py)-г `C:/Python314/python.exe -X utf8`-аар ажиллуулав. [JSON үр дүн](finish-human-verification.json): **112 нэгж**, PLAN-ийн бүх нэр/ID/H1/frontmatter тохирсон; **166 эхийн metadata reference**, **1,331 локал холбоос**, **112 heading anchor**, **12 сонгосон арифметик шалгалт**, **0 алдаа**. JSON-д шалгасан хичээлүүдийн SHA-256 бий. 11-13-ны энэ шалгалтыг 11-12-ны хуучин тайлан дээр дарж бичээгүй.

Local checker-ийн source metadata pass нь URL/огноо/хэсгийн мөрүүд хоорондоо тохирсныг хэлнэ; тухайн URL-ийн бүх өгүүлбэрийг шинээр web-ээс нээсэн, бүх эхийн дүгнэлт зөв, бүх судалгааг давтсан гэсэн утгагүй. Арифметик pass мөн бодит туршилтын өгөгдөл үүсгэсэн гэсэн үг биш.

AIWEB-ийн fresh backend/Chromium API/dependency failure/restore/frontend үр дүнг parent ажиллуулж, C08/C11/bridge_demo-д хадгалсан. Би тэр runtime-ийг дахин ажиллуулаагүй; холбосон README/JSON болон AIWEB тайлбарын хүрээг харьцуулсан. React form DOM E2E, шинэ learner app, AT, бүх WCAG нийцэл, Docker/Linux/hosted CI/public TLS/cloud/production SLO-г баталсан гэж бичээгүй.

Human-ийн12 manifest ба12 BUILD_STATUS дахь `pending_parent_review`-ийг **11-13-ны structural/metadata review completed** гэсэн яг хүрээтэй мэдээллээр шинэчилсэн. Бүтэн уншсан ECON-03/NEG-05/PHYS-02/SLEEP-05-ыг тусад нь нэрлэж, бусад нэгжид full-text factual audit хийгээгүйг бичсэн. Анхны source_checked/11-12 бэлтгэлийн огноо ба зохиогчийн хоёр дахь уншлагын тэмдэглэгээг хадгалсан. [Metadata-ийн өмнөх хэшүүд](finish-human-metadata-preservation.json), өмнөх байтууд `.obsidian/library-audit/extended-lessons-2026-11-12/editorial-before/finish-human-before/CODE/`-д байна.

Root PROGRESS, хувийн READING, practice, үндсэн DB, Obsidian config, каталог болон бусад курсийн эхэд энэ agent бичилт хийгээгүй. Энэ хязгаарласан review-д шийдэгдээгүй blocking олдвор үлдээгүй; бүх96 нэгжийн бие даасан factual audit дууссан гэж бөөнөөр зарлаагүй.
