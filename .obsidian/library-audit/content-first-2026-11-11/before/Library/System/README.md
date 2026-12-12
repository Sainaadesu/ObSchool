# Dashboard-ийг арчлах

Хэрэглэгчийн заавар нь [[Library/DASHBOARD_GUIDE|Dashboard ашиглах]], AI-ийн дүрэм нь [[Library/AI_WORKSPACE_GUIDE|AI workspace guide]]-д байна.

Алхамчилсан арчилгаа, шинэ хичээл нэмэх, view дахин ачаалах, ахицын хуулбар сэргээх, оношлох дараалал: [[Library/OBSIDIAN_AI_RUNBOOK|Дараагийн AI-ийн Obsidian заавар]].

## Бүтэц

- `catalog.json` ба `Library/Catalog/` нь эх хичээлүүдийн навигац.
- `progress-core.js` нь root `PROGRESS.md` доторх тэмдэглэгээтэй JSON-ийг шалгаж, шинэчилдэг цэвэр логик.
- `dashboard-data.js` нь шүүлт, Tasks мөр, каталогийн cache болон огнооны тооцоо.
- `dashboard-ui.js` нь Obsidian-ийн vault API ашигладаг маягт, тайлан.
- `dashboard-monitoring.js` ба `dashboard-widgets.js` нь бүртгэлээс харагдацын тооцоо гаргаж, календарь, курсийн явцыг зурна.
- `dashboard-embed.js` нь Dataview-ийн renderer-ээр Tasks-ийн үндсэн checkbox бүхий жагсаалтыг оруулна.
- `dashboard/view.js` нь дээрх module-уудаас гадна reading/core/store, discovery, navigation болон курсийн registry-г тогтсон локал замаас ачаална.
- `reading-core.js` нь гарчгийн bookmark, хувийн note/question/nextStep, дараа унших жагсаалт, үсэг/өргөн/зайг шалгана. `reading-store.js` нь `Library/Personal/READING.md`-д атомоор хадгална. Суралцах минут/эзэмшил энд байхгүй.
- `reader-ui.js`, `reader-render.js`, `reader/view.js` нь эх Markdown-ийг зөв sourcePath-тай native дүрслэлээр харуулна. Эхийн checkbox түгжээтэй; яг давхардсан эхний H1-ийг DOM-д далдалж, TOC-г интерфейсийн гарчиг руу чиглүүлнэ.
- `library-discovery.js` нь welcome, курсийн танилцуулга, хувийн ширээг зурна. `dashboard-library.js` нь нүүртэй холбож, нээлттэй reader табыг дахин ашиглах/шинэ таб нээх, яг тухайн курсийн орох замыг гаргана.
- `course-overviews.json` нь эхэд тулгасан курсийн registry. `Library/Courses/{shelf}-{course}.md` нь `discover/view.js`-д `courseKey` өгдөг нимгэн орох хуудсууд; хичээлийн хоёр дахь эх биш.
- `fixtures/` ба `Dashboard QA.md` нь тусгаарласан шалгалт. QA-ийн бүртгэл тусгай файлд хадгалагдана.

## Шалгах

Хэрэглэгчийн унших заавар: [[Library/READING_GUIDE|Унших, тэмдэглэх, үргэлжлүүлэх]]. Нүүр **Өнөөдөр / Хичээлүүд / Миний ширээ / Миний ахиц** гэсэн дөрвөн tab-тай; каталог дотор **Хичээлээр / Курсээр** гэсэн хоёр сонголт бий.

Энэ хавтаст `npm test` ажиллуулна. Node-ийн test runner, executable coverage хэрэглэнэ. UI тестүүд нь одоо байгаа `learning/examples/bridge_demo/frontend/node_modules/jsdom`-ыг хэрэглэдэг. Уг dependency байхгүй бол энэ тестийн орчныг эх README-ийн дагуу сэргээж байж ажиллуулна.

Браузерын харагдацыг шалгахдаа vault root-оос `node Library/System/fixtures/preview-server.cjs` ажиллуулна. Сервер нь зөвхөн `127.0.0.1:8897` дээр сонсоно. Preview дээр маягт хадгалахад браузерын санах ой шинэчлэгдэнэ. Өргөн, жижиг дэлгэц болон маягтын flow файлууд `fixtures/`-д байна. Одоо байгаа `C:/Users/sotgo/playwright/scripts/browser/flow.mjs`-ээр тэдгээрийг ажиллуулж болно. Шалгалтын дараа серверийг зогсооно.

Браузерын preview, цэвэр логикийн тест, Obsidian дээрх бодит ажиллагаа тус тусын нотолгоотой. `Dashboard QA` нь `qa-native/view.js`-ийг ажиллуулж, бодит маягт, Tasks-ийн checkbox ба recurrence, каталогийн metadata API-г тусгай fixture дээр шалгана. Run ID-д амжилттай тайлан байвал дахин ажиллахгүй. Шинэ код шалгахдаа runner ба QA хуудасны run ID-г хамт шинэчил. Хоёр fixture анхны байдалдаа сэргэсэн, root PROGRESS өмнөхтэйгээ тэнцүү байгааг тайлангаас тулга.

Унших орчны native QA: `Reader QA.md` → `qa-reader/view.js`. Зөвхөн `fixtures/READING.md`, `fixtures/PROGRESS.md`-д бичиж сэргээнэ. Тайлан `.obsidian/library-audit/reader-native-runtime.json`-д; эх хичээл, root ахиц, production READING-ийн өөрчлөгдөөгүйг тулгана. Navigation/study callback баригдсан тул бодит tab шилжилт, exact-course breadcrumb-ийг апп дээр тусад нь шалга. Шинэ кодод run ID-г note ба runner-д хамт шинэчилж, хуучин тайланг хамгаал.

Preview-ийн `reader-desktop.flow.json`, `reader-mobile.flow.json`-ийг vault root-оос `node C:/Users/sotgo/playwright/scripts/browser/flow.mjs Library/System/fixtures/reader-desktop.flow.json` гэх мэт ажиллуулна. Хадгалалт браузерын санах ойд; preview Markdown нь хялбаршуулсан тул native Markdown/Tasks-ийн баталгаа биш. Сервер зөвхөн каталогт мэдэгдсэн ID-ийн эхийг өгнө; дурын filesystem зам авахгүй.

Унших орчны нэгдсэн audit: `.obsidian/library-audit/reader-upgrade-verification.json`. Тэнд тухайн шалгалтын код/эхийн хэш, тест, native, харагдац, зааврын хүрээг тэмдэглэнэ. Тоон үр дүн нь тухайн snapshot-ын нотолгоо; цаашдын засварт автоматаар хүчинтэй болохгүй.

Эхний dashboard-ийн 44 unit/integration тест, 13 native шалгалтын түүхэн нэгдсэн тайлан `.obsidian/library-audit/dashboard-verification.json`-д байна. Дараагийн гурван хэсэгтэй загварын 2026-11-11-ний шалгалт 65 тест, 17 native шалгалттай; тайлан нь `.obsidian/library-audit/dashboard-ui-verification.json`, native дэлгэрэнгүй нь `.obsidian/library-audit/dashboard-native-runtime.json`-д байна. Homepage startup, нүүрийн таван тавиур, Bases-ийн хүснэгт/карт/Kanban ба эх хичээл рүү орох замыг апп дээр тусад нь шалгасан. Эдгээр нь түүхэн үр дүн; код зассаны дараа тохирох хүрээнд дахин шалгана.

Гурван хэсэгтэй шинэ загварын шалгалт `.obsidian/library-audit/dashboard-ui-verification.json`-д байна. Өмнөх native тайланг `ui-redesign-backup-2026-11-11/native-runtime-before.json`-д хадгалсан. Шинэ загварын санаанд [Medium нийтлэлийн нээлттэй хэсэг](https://beingpax.medium.com/new-obsidian-showcases-dashboards-kanban-habit-tracking-more-5ea2cac835e4) болон [Obsidian-ийн нээлттэй homepage showcase](https://forum.obsidian.md/t/obsidian-homepage-showcase-minimal-and-aesthetic-template-with-unique-features/40367)-ийг ашигласан.

## Буцаах

Анхны хувилбарууд `.obsidian/library-audit/dashboard-backup-2026-11-10/` дотор SHA-256 бүртгэлтэй байна.

1. Obsidian-ийг хааж, одоогийн `PROGRESS.md`, нүүр, `.obsidian` тохиргоо болон `Library/` dashboard файлуудаа шинэ огноотой тусдаа нөөцөд хадгал.
2. Plugin-уудыг Obsidian-ийн Community plugins тохиргооноос тус бүр унтрааж болно. Нүүрийн Dataview хэсгийг анхны нүүрээр сэргээхдээ нөөцийн `AI Course Library.md`-ийг хэрэглэ.
3. CSS, bookmark-ийг буцаах бол нөөцөөс зөвхөн тохирох файлаа сэргээ. Ажиллаж буй аппын workspace-ийг дискнээс дарж бичихээс зайлсхий.
4. Сүүлд нэмсэн суралцах нотолгоо, цаг, ажлаа хамгаал. Dashboard-ийн тусгай JSON ба task хэсэг нь эх PROGRESS дотор байдаг. Хуучин PROGRESS-оор бүх файлыг солихын өмнө шинэ бүртгэлийг салгаж хадгал.

Каталогийн cache-ийг нүүрийн **Каталогийн төлөвийг шинэчлэх** товчоор root PROGRESS-оос сэргээнэ. Эх хичээлүүдийн каталогийн өмнөх хэш `.obsidian/library-audit/dashboard-catalog-checks.json`-д бий.

Унших орчны засварын өмнөх нөөц `.obsidian/library-audit/reader-upgrade-2026-11-11/`-д. `PROGRESS.md` болон хэрэглэгчийн `Library/Personal/READING.md`-ийг хамт хамгаал; хуучин программын нөөцөөр шинэ тэмдэглэл, гарчгийн bookmark-ийг бүхэлд нь сольж болохгүй. Шинэ `Library/Courses/` хуудсууд нь навигац; эх хичээлүүд өөрийн байрандаа байна.
