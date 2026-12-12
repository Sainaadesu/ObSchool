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
- `dashboard/view.js` нь Dataview-аас дээрх зургаан module-ийг ачаална.
- `fixtures/` ба `Dashboard QA.md` нь тусгаарласан шалгалт. QA-ийн бүртгэл тусгай файлд хадгалагдана.

## Шалгах

Энэ хавтаст `npm test` ажиллуулна. Node-ийн test runner, executable coverage хэрэглэнэ. UI тестүүд нь одоо байгаа `learning/examples/bridge_demo/frontend/node_modules/jsdom`-ыг хэрэглэдэг. Уг dependency байхгүй бол энэ тестийн орчныг эх README-ийн дагуу сэргээж байж ажиллуулна.

Браузерын харагдацыг шалгахдаа vault root-оос `node Library/System/fixtures/preview-server.cjs` ажиллуулна. Сервер нь зөвхөн `127.0.0.1:8897` дээр сонсоно. Preview дээр маягт хадгалахад браузерын санах ой шинэчлэгдэнэ. Өргөн, жижиг дэлгэц болон маягтын flow файлууд `fixtures/`-д байна. Одоо байгаа `C:/Users/sotgo/playwright/scripts/browser/flow.mjs`-ээр тэдгээрийг ажиллуулж болно. Шалгалтын дараа серверийг зогсооно.

Браузерын preview, цэвэр логикийн тест, Obsidian дээрх бодит ажиллагаа тус тусын нотолгоотой. `Dashboard QA` нь `qa-native/view.js`-ийг ажиллуулж, бодит маягт, Tasks-ийн checkbox ба recurrence, каталогийн metadata API-г тусгай fixture дээр шалгана. Run ID-д амжилттай тайлан байвал дахин ажиллахгүй. Шинэ код шалгахдаа runner ба QA хуудасны run ID-г хамт шинэчил. Хоёр fixture анхны байдалдаа сэргэсэн, root PROGRESS өмнөхтэйгээ тэнцүү байгааг тайлангаас тулга.

Эхний dashboard-ийн 44 unit/integration тест, 13 native шалгалтын түүхэн нэгдсэн тайлан `.obsidian/library-audit/dashboard-verification.json`-д байна. Дараагийн гурван хэсэгтэй загварын 2026-11-11-ний шалгалт 65 тест, 17 native шалгалттай; тайлан нь `.obsidian/library-audit/dashboard-ui-verification.json`, native дэлгэрэнгүй нь `.obsidian/library-audit/dashboard-native-runtime.json`-д байна. Homepage startup, нүүрийн таван тавиур, Bases-ийн хүснэгт/карт/Kanban ба эх хичээл рүү орох замыг апп дээр тусад нь шалгасан. Эдгээр нь түүхэн үр дүн; код зассаны дараа тохирох хүрээнд дахин шалгана.

Гурван хэсэгтэй шинэ загварын шалгалт `.obsidian/library-audit/dashboard-ui-verification.json`-д байна. Өмнөх native тайланг `ui-redesign-backup-2026-11-11/native-runtime-before.json`-д хадгалсан. Шинэ загварын санаанд [Medium нийтлэлийн нээлттэй хэсэг](https://beingpax.medium.com/new-obsidian-showcases-dashboards-kanban-habit-tracking-more-5ea2cac835e4) болон [Obsidian-ийн нээлттэй homepage showcase](https://forum.obsidian.md/t/obsidian-homepage-showcase-minimal-and-aesthetic-template-with-unique-features/40367)-ийг ашигласан.

## Буцаах

Анхны хувилбарууд `.obsidian/library-audit/dashboard-backup-2026-11-10/` дотор SHA-256 бүртгэлтэй байна.

1. Obsidian-ийг хааж, одоогийн `PROGRESS.md`, нүүр, `.obsidian` тохиргоо болон `Library/` dashboard файлуудаа шинэ огноотой тусдаа нөөцөд хадгал.
2. Plugin-уудыг Obsidian-ийн Community plugins тохиргооноос тус бүр унтрааж болно. Нүүрийн Dataview хэсгийг анхны нүүрээр сэргээхдээ нөөцийн `AI Course Library.md`-ийг хэрэглэ.
3. CSS, bookmark-ийг буцаах бол нөөцөөс зөвхөн тохирох файлаа сэргээ. Ажиллаж буй аппын workspace-ийг дискнээс дарж бичихээс зайлсхий.
4. Сүүлд нэмсэн суралцах нотолгоо, цаг, ажлаа хамгаал. Dashboard-ийн тусгай JSON ба task хэсэг нь эх PROGRESS дотор байдаг. Хуучин PROGRESS-оор бүх файлыг солихын өмнө шинэ бүртгэлийг салгаж хадгал.

Каталогийн cache-ийг нүүрийн **Каталогийн төлөвийг шинэчлэх** товчоор root PROGRESS-оос сэргээнэ. Эх хичээлүүдийн каталогийн өмнөх хэш `.obsidian/library-audit/dashboard-catalog-checks.json`-д бий.
