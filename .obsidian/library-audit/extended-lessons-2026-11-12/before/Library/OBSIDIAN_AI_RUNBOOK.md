---
cssclasses:
  - library-shelf
---
# Дараагийн AI: номын санг Obsidian-тай уялдуулж ажиллах

Шинэчилсэн: **2026-11-11**. Энэ нь энэ хавтасны одоогийн хэрэгжүүлэлтэд зориулсан ажлын дараалал. Үндсэн дүрэм нь [AI_WORKSPACE_GUIDE](AI_WORKSPACE_GUIDE.md), хичээл заах дүрэм нь [AI_GUIDE](../AI_GUIDE.md), суралцагчийн самбар ашиглах заавар нь [DASHBOARD_GUIDE](DASHBOARD_GUIDE.md)-д байна. Давхар шинэ дүрэм, ахицын бүртгэл үүсгэхгүй.

[[AI Course Library|← Суралцах төв]] · [[Library/AI_WORKSPACE_GUIDE|AI-ийн үндсэн заавар]]

## 1. Ажил эхлэхдээ

1. Root `AGENTS.md`, `Library/AI_WORKSPACE_GUIDE.md`, дараа нь энэ зааврыг унш. Хэрэглэгч хичээл бэлтгэх, заалгах, зохион байгуулах, эсвэл самбар засахын алийг хүссэнийг тогтоо.
2. Vault root нь `C:\Users\sotgo\full-stack`; Obsidian-д **full-stack** нэртэй. Нүүр нь `AI Course Library.md`. Адил нэртэй өөр vault эсвэл хуучин дэд хавтсыг үндсэн сан гэж бүү андуур.
3. Ажилд хамаарах одоогийн файл, тохиргоо, root `PROGRESS.md`-ийг унш. Одоогийн сонгосон хичээл, цаг, ахицыг өмнөх чат эсвэл энэ зааврын огнооноос бүү таа.
4. Өөрчлөх файлуудаа тогтоо. Өөрчлөхөөс өмнөх хувилбар/хэшийг `.obsidian/library-audit/` дотор шинэ ажлын нэртэй хавтсанд хадгал. Өмнөх шалгалтын тайлан, нөөцийг дарж бичихгүй.
5. Ажилд хэрэгтэй хэсгийг л өөрчил. Хичээлийн агуулга, суралцагчийн бүртгэл, харагдацын тохиргоонд зэрэг хүрэх бол тус бүрийн шалтгааныг тогтоо.

Номын сангийн арчилгаа нь суралцагч хичээл үзсэн гэсэн үг биш. Материал бэлтгэх хүсэлтэд зөвшөөрсөн материалыг дуусгана; заах хүсэлтэд бодит ахиц, оролдлогод тулгуурлана.

## 2. Аль файл юуны эх вэ?

| Файл / хэсэг | Үүрэг, өөрчлөх зарчим |
| --- | --- |
| `learning/`, `full-stack1/course/`, `full-stack/` дахь хичээл | Агуулгын эх. Каталогт бүхэлд нь хуулбарлахгүй; ID, prerequisite, дасгал, эх сурвалжийг хадгална. |
| Root `PROGRESS.md` | Суралцагчийн ахиц, сонгосон хичээл, бодит цаг, хийх ажлын ганц үндсэн бүртгэл. |
| `Library/01 …`–`06 …` | Тавиурын индекс; 01–05 нь эх хичээл, 06 нь өргөтгөсөн төлөвлөгөөний орох зам. |
| `Library/System/catalog.json` | Самбарын **Хичээлүүд** болон хичээл сонгох жагсаалтын эх. |
| `Library/System/course-overviews.json`, `Library/Courses/` | `shelf:course` key-тай, эхэд тулгасан курсийн танилцуулга ба түүнд хүргэх нимгэн Markdown хуудас. |
| `Library/Унших.md`, `Library/Миний ширээ.md` | Эхийг өөрчлөхгүй унших, хадгалсан хичээл/тэмдэглэлээ олох орчин. |
| `Library/Personal/READING.md` | Унших байрлал, тохиргоо, хувийн тэмдэглэл, дараа унших жагсаалтын эх. Суралцах минут/эзэмшил хадгалахгүй. |
| `Library/Catalog/{id}.md` | Bases хүснэгт, карт, Kanban-д уншигдах каталогийн хуудас. Хичээлийн эхийг заана. Ахицын талбарууд нь PROGRESS-оос гаргасан хуулбар. |
| `Library/Хичээлийн каталог.base` | Каталогийн хуудасны frontmatter-ийг шүүж харуулдаг Bases-ийн дүрэм. |
| `AI Course Library.md` | Dataview view дуудах нүүр, plugin-гүй үед хэрэглэх энгийн холбоосууд. |
| `Library/System/dashboard/view.js`, `reader/view.js`, `discover/view.js` | Тогтсон локал module ба каталог/курсийн тайлбарыг ачаалдаг холбогчид. |
| `.obsidian/snippets/course-library.css` | Номын сангийн харагдац. Dashboard-ийн CSS-ийг тухайн хэсэгт нь хязгаарлана. |
| `.obsidian/library-audit/` | Огноо, хүрээтэй нөөц ба шалгалтын нотолгоо. Ахицын эх биш. |

Өгөгдлийн урсгал:

```text
Эх хичээл → тавиурын холбоос
         → catalog.json → Dataview самбарын хичээлийн жагсаалт
         → Library/Catalog/{id}.md → Bases хүснэгт / карт / Kanban

PROGRESS.md → самбарын ахиц / цаг / календарь
            → каталогийн ахицын хуулбар → Bases
            → #study ажлын мөр → Tasks-ийн checkbox

course-overviews.json → Library/Courses/{shelf}-{course}.md → курсийн танилцуулга
Эх хичээл → native Markdown renderer → унших орчин
Personal/READING.md → bookmark / хувийн тэмдэглэл / дараагийн алхам / жагсаалт
```

Каталогийн ахицын хуулбараас PROGRESS рүү буцааж ахиц дэвшүүлэхгүй. Канбан карт чирэхийг суралцагчийн чадвар батлагдсан үйлдэл болгож болохгүй; одоогийн самбар formula-аар бүлэглэгддэг.

## 3. Хичээл бэлтгэх, засах үед

1. Root `README.md`, `ROADMAP.md`, `AI_GUIDE.md`, тухайн цуглуулгын заавар, төлөвлөгөө, `SOURCES` ба `BUILD_STATUS`-ийг хэрэгтэй хүрээнд унш. Шинэ зургаан курсэд `learning/transferable-skills/AI_AUTHORING_GUIDE.md`-ийг дага.
2. Одоо байгаа эх файлыг зөвшөөрсөн хүрээнд зас. Ижил хичээлийн хоёр үндсэн хувилбар бүү үүсгэ. Бодит объект/жишээнээс тайлбарлаж, утга санаа, шалгуур, prerequisite-ийг хадгал.
3. Хичээл бэлтгэх/заахдаа шаардлагатай албан эхийг энэ удаа нээж тулга. Эхийн яг хэсэг, огноо, өөрчилсөн жишээ, ажиллуулсан хүрээг тэмдэглэ. Энэ runbook нь тухайн хичээлийн эхийн шалгалтыг орлохгүй.
4. Гарчиг, зам, материалын бэлтгэлийн төлөв өөрчлөгдсөн бол тавиур болон каталогийн хоёр дүрслэлтэй нь тулга. Зөвхөн тайлбар зассан бол хамааралгүй каталог, самбарын кодыг өөрчлөх шаардлагагүй.
5. Бэлтгэлийн үр дүнг тухайн `BUILD_STATUS`-д бич. Суралцагчийн ахиц, зарцуулсан минутыг AI-ийн ажилласан хугацаагаар бүү нөхөж оруул.

## 4. Шинэ хичээлийг Obsidian-д бүрэн харагдуулах

`learning/extended-curriculum/`-ийн 34 курс одоогоор **plan_only**. `course-index.json` нь төлөвлөгөөний inventory бөгөөд энэ доорх runtime catalog-ийг орлохгүй. `Library/06 Өргөтгөсөн сургалтын төлөвлөгөө.md`-өөр plain Markdown PLAN/SOURCES-ийг нээдэг. Бүтэн нэгж, SESSIONS/checkpoint ба материалын шалгалт бэлэн болох үед л доорх алхмаар dashboard/Bases/reader-т бүртгэ; 288 төлөвлөсөн нэгжийн хоосон/хийсвэр entry-г урьдчилан бүү үүсгэ. Unknown-ID validation-ийг тойрч root PROGRESS-д шинэ ID шууд бичихгүй.

**JSON-д нэмэх нь дангаараа Bases-д харагдуулахгүй. Каталогийн Markdown хуудас нэмэх нь дангаараа нүүрийн жагсаалтад оруулахгүй.** Хоёрыг хамт уялдуул.

1. Зөвшөөрсөн төлөвлөгөөний ID, дараалал, prerequisite-тай эх `.md` файлыг тохирох цуглуулгад бэлтгэ. Одоогийн холбоосын хамгаалалт `learning/`, `full-stack/`, `full-stack1/course/` доторх relative замыг зөвшөөрдөг. `..`, absolute зам, backslash бүү оруул. Өөр эх хавтас шаардвал хамгаалалт ба тестийг хамт авч үз.
2. Холбогдох тавиурын индекс болон шаардлагатай курсийн индекс/SESSIONS/CHECKPOINT/BUILD_STATUS холбоосыг шинэчил.
3. `Library/System/catalog.json`-д давхцахгүй `id`-тай entry нэм. Одоогийн бодит entry-г загвар болгон авч, бүх утгыг шинэ эхтэй тулга. Бүх жагсаалтыг дахин үүсгэж хуучин ID-г өөрчилж болохгүй.
4. `Library/Catalog/{id}.md` хуудсыг тухайн entry-тэй тааруулан нэм. Бодит загвар: [C02-01 каталогийн хуудас](Catalog/C02-01.md). `kind: course-entry` ба `entry_id` заавал таарна; эх хичээл, суулт, шалгуур руу бүтэн замтай холбоос тавь.
5. Шинэ хичээлийн ахицын хуулбарыг root PROGRESS-оос гарга. Бүртгэлгүй хичээлд `Бүртгэлгүй`, хоосон давтах өдөр, 0 минут байна. Үүний төлөө root PROGRESS-д суралцсан record/session бүү үүсгэ.
6. Файл, heading, ID, давхардал, хоёр каталогийн утгуудыг шалга. Материалын төлөвийг тухайн BUILD_STATUS/бодит нотолгоотой тулга.
7. Хадгалаагүй маягтаа хамгаалаад нүүрийг дахин ачаал. **Хичээлүүд**-ийн хайлт/курс/сэдэвт, мөн Bases хүснэгт/картанд шинэ хичээл гарч, эх нь зөв нээгдэхийг шалга. Бодит ахицын хуулбар шинэчлэх шаардлагатай бол 6-р хэсгийн сэргээх үйлдлийг хэрэглэ.

Шинэ нэгжийг дунд оруулахад `order`-ийн тоон завсрыг ашиглаж болно: жишээ нь 19 ба 20-ийн хооронд 19.1. Анхны ID ба эрэмбийн утгыг бөөнөөр солихгүй. C07-04 нөхцөлт оношлогоо нь C07-01-ээс өмнө 19.9 эрэмбэтэй; тухайн entry нь батлагдсан чадварыг албадан давтах шаардлага биш.

Талбаруудын уялдаа:

Шинэ **курс** нэмсэн бол `course-overviews.json`-д тухайн `shelf:course` key-г нэг удаа оруул. `audience`, 1–3 `outcomes`, `prerequisite`, `route`, бодит `sourceRefs`-ийг эх төлөвлөгөөнөөс тулга. Мөн `Library/Courses/{shelf}-{course}.md` орох хуудас нэм. Бодит загвар: [Python курсийн орох хуудас](Courses/01-C02.md); Dataview input-ийн `courseKey`-г шинэ курсийн key-тай тааруул. Энэ файлд хичээлийг дахин хуулж болохгүй. `library-discovery.test.cjs` нь каталогийн бүх курс танилцуулгатайг шалгана; орох файлын замыг давхар шалга.

| `catalog.json` | Каталогийн Markdown frontmatter |
| --- | --- |
| `id`, `unitId` | `entry_id`, `unit_id` |
| `title`, `course`, `courseTitle` | `title`, `course`, `course_title` |
| `shelf`, `shelfTitle`, `topics`, `order` | `shelf`, `shelf_title`, `topics`, `order` |
| `path` | `source_path`, `lesson_path`, эхийг нээх `lesson` wikilink |
| `sessions`, `checkpoint` | `sessions`, `checkpoint` wikilink; heading байвал хадгална |
| `materialStatus`, `primaryRoute` | `material_status`, `primary_route` |
| `catalogPath` | Тухайн каталогийн `.md` файлын яг зам |
| `materialEvidence` | Материалын бэлтгэлийн нотолгооны зам; эх нь бодитоор байх ёстой |

Одоогийн материалын төлөв `material_ready` эсвэл `reference`. Сэдвийн нэрийг ижил бич; `Python` ба өөр бичлэгтэй хувилбарууд тусдаа шүүлт болж болзошгүй. `shelf` нь `"01"` гэх мэт тэмдэгт мөр байна.

Энэ хэрэгжүүлэлтэд каталог үүсгэх тусгай generator команд байхгүй. Байхгүй `build-catalog` командыг зохиож ажиллуулсан гэж бүү бич. 325 зэрэг өмнөх тоог тогтмол үнэний оронд одоогийн файлаас тоол.

**Бүртгэлтэй ID-г устгах/солих:** root PROGRESS-ийн `activeId`, `records`, `sessions` хуучин ID-г зааж байвал parser зогсоно. ID-г тогтвортой хадгал. Зайлшгүй шилжүүлэлтэд хуучин нотолгоо, цаг, холбоосыг хамгаалсан тодорхой migration хий; unknown ID-г арилгахын тулд ахицыг хоослохгүй.

## 5. Ахиц, цаг, хийх ажлыг шинэчлэх

Хэрэглэгч самбарын маягтаар хадгалах нь өдөр тутмын үндсэн арга. AI шууд шинэчлэх шаардлагатай бол бодит нотолгоо, зөв ID, тусламж авсан байдлыг эхлээд тулга.

- JSON хэсэг: `<!-- course-dashboard-state:start -->` ба `<!-- course-dashboard-state:end -->` дотор байна.
- Ажлын Markdown мөр: тусдаа `<!-- study-tasks:start -->` ба `<!-- study-tasks:end -->` дотор байна. JSON дотор checkbox бүү хий.
- Суулт нэмэх нь эзэмшлийн төлөвийг автоматаар өөрчлөхгүй. Хичээл сонгох нь зөвхөн `activeId`-г өөрчилнө. `independent`, `retained` төлөвт бодит нотолгоо хэрэгтэй.
- `#study` ажлыг дуусгах нь тухайн хичээлийг бие даан эзэмшсэн гэсэн үг биш. Tasks-ийн дууссан мөр болон дараагийн давтагдах ажлыг хамгаал.

Кодоор шинэчлэхдээ `dashboard-ui.js`-ийн `write` ажиллагааг загвар болго:

1. Зөв root файлыг авч, `app.vault.process(file, current => …)` дотор **хамгийн сүүлийн** `current`-ийг унш.
2. `core.parseDocument(current, entries)`-ээр шалга.
3. Хэрэгтэй цэвэр transition-ийг сонго: `updateRecord(state, id, patch, entries)`, `setActive(state, id, entries)`, эсвэл `addSession(state, input, entries)`.
4. `core.serializeDocument(current, nextState, entries)`-ээр буцаа. JSON marker-ийн гаднах өмнөх түүх, BOM/newline-ийг хамгаал. Бүх PROGRESS-ийг шинээр зохиож дарж бичихгүй.
5. Ажил нэмэх бол `dashboard-data.js`-ийн `taskLine` ба `appendTask`-ийг хэрэглэ. Ажлын нэр, хугацаа, давталтыг шалгадаг хамгаалалтыг алгасахгүй.
6. Хадгалсан эхийг дахин уншиж шалгаад каталогийн ахицын хуулбарыг `projection`-оор гаргаж `app.fileManager.processFrontMatter`-аар шинэчил. Хуулбар шинэчлэгдэхгүй бол root-ийг буцааж хоослохгүй; тусдаа алдааг мэдээлж, сэргээх үйлдлийг ашигла.

Нээлттэй Obsidian-тай зэрэг `read → хуучин утга өөрчлөх → бүтэн файл write` хийх нь хэрэглэгчийн шинэ бичвэрийг алдаж болно. Ийм бичилтийг хэрэглэхгүй. JSON гэмтсэн/marker давхардсан бол эхийг хамгаалж, алдааг оношил; `createState`-аар хэрэглэгчийн бүртгэлийг reset бүү хий.

### Уншихад туслах хувийн мэдээлэл

`Library/Personal/READING.md` дотор `course-library-reading:start/end` marker-тай JSON байна. `reading-core.js` нь schemaVersion 1-ийн `activeId`, `preferences`, `entries`-ийг шалгана. Нэг entry-д `heading`, `note`, `question`, `nextStep`, `saved`, `updatedAt` бий. Энэ файлын `activeId` нь уншиж буй хичээл; root PROGRESS-ийн `activeId` нь суралцах бүртгэлийн сонголт. Хоёрыг автоматаар эзэмшил болгож нэгтгэхгүй.

Хувийн мэдээллийг `readingStore.createStore({app,entries,core:readingCore,qa:false})`-ийн `read()`/`update(transition)`-аар ажиллуул. Store зөвхөн тогтсон production замд, QA үед зөвхөн `fixtures/READING.md`-д бичнэ. Анхны уншилт хоосон төлөв буцааж, хэрэглэгч сонголт/тэмдэглэл хадгалахад файл үүснэ. Хадгалах бүрд хамгийн сүүлийн файлыг `vault.process` дотор parse/transition/serialize хийнэ.

`updateEntry`, `selectEntry`, `updatePreferences` нь immutable. Нэг талбарыг зэрэг зассан бол UI baseline-тай харьцуулж зогсооно. Текстийг `textContent`/textarea-аар харуул; хувийн бичвэрийг HTML/Dataview код болгож гүйцэтгэхгүй. Bookmark нь ил сонгосон гарчгийг хадгалдаг; scroll байрлалаар эзэмшлийг таахгүй. Гарчиг өөрчлөгдвөл сэргээх мэдэгдэл өгч, тэмдэглэлийг хадгална.

Унших view-ээс **Ахиц, цаг бүртгэх** дарахад зөвхөн PROGRESS-ийн сонгосон ID өөрчлөгдөж, үндсэн самбар нээгдэнэ. Минут, бие даасан төлөвийг хэрэглэгч тусдаа нотолгоотой бүртгэнэ. Нүүр/reader-ийн нооргийг хамгаалахын тулд байгаа табыг reveal хийх эсвэл шинэ табд нээнэ; одоогийн маягттай leaf-ийг сохроор солихгүй.

## 6. Гурван өөр шинэчлэлтийг ялга

| Хэзээ | Яах вэ? |
| --- | --- |
| Ахиц/цаг/хийх ажил эсвэл хувийн тэмдэглэл өөрчлөгдсөн | Нүүрийн **Шинэчлэх** нь PROGRESS ба хувийн READING-ийг дахин уншина. View-үүд `create`/`modify` event-ийг ажиглана; ноорогтой үед хамгаалж, шинэчлэх шаардлагыг харуулна. |
| JSON каталог эсвэл JS module өөрчилсөн | Хадгалаагүй маягтаа эхлээд хадгал/хуулж хамгаал. Шинэ табд нүүр/reader-ийг ачаалах, эсвэл хуучин табыг хааж дахин нээ. **Шинэчлэх** товч JS/каталогийг дахин ачаалахгүй. |
| Bases-ийн ахиц/минут/давтах огноо PROGRESS-оос зөрсөн | **Миний ахиц → Номын сангийн мэдээлэл → Каталогийн төлөвийг шинэчлэх**. Энэ нь ахицын хуулбарыг л сэргээнэ; шинэ хичээл нэмэхгүй, JSON каталог байгуулахгүй. |

Нүүрийг олохдоо **Ctrl+O → AI Course Library**. Аль хэдийн нээлттэй файлыг сонгох, эсвэл Ctrl+E-ээр edit/reading солих нь cached Reading view-г заавал шинээр ачаалахгүйг бодит апп дээр ажигласан. Код өөрчилсний дараа яг шинэ табд ачаалсан хувилбарыг шалга. Байгаа өөр табын нооргийг хааж алдахгүй. Нэг файл хэд хэдэн табд байвал навигацын helper хамгийн сүүлийн matching tab-ийг ашигладаг.

## 7. Obsidian тохиргоо ба кодын хил

Доорх нь энэ зааврыг бичих үеийн файлуудаар тулгасан тохиргоо. Дараагийн AI одоогийн тохиргоог дахин унш; хуучин snapshot-аар хэрэглэгчийн өөрчлөлтийг дарж болохгүй.

| Хэсэг | Одоогийн зориулалт / тохиргооны эх |
| --- | --- |
| Bases | Core plugin; `.base` харагдацыг уншина. `.obsidian/core-plugins.json`-оос шалгана. |
| Dataview | `.obsidian/plugins/dataview/data.json`: JS идэвхтэй, inline JS унтраалттай, бүх view-ийн автомат refresh унтраалттай. Энэ нь маягтын бичвэрийг хамгаалах тохиргоо. |
| Tasks | `.obsidian/plugins/obsidian-tasks-plugin/data.json`: global filter `#study`. Хичээлийн дасгалын бүх checkbox-ийг суралцагчийн ажил болгож бүү оруул. |
| Homepage | `.obsidian/plugins/homepage/data.json`: `AI Course Library.md`-ийг Reading view-д нээж, бусад нээлттэй хуудсыг хадгална. |
| Community plugin жагсаалт | `.obsidian/community-plugins.json`: `dataview`, `homepage`, `obsidian-tasks-plugin`. Идэвхтэй эсэхийг апп дээр шалгасан хүрээгээр л тайлагна. |
| CSS | `.obsidian/appearance.json` дахь `enabledCssSnippets` → `course-library`; файл нь `.obsidian/snippets/course-library.css`. Theme, accent, фонтын хэрэглэгчийн сонголтыг хадгал. |

Module-ийн үүрэг нь [System README](System/README.md)-д бий. Pure core/data/monitoring дотор filesystem, network эсвэл Obsidian global нэмэхгүй. UI нь vault API-тай холбогддог. Renderer-ийн event, timer, observer-ийг `dispose`-д цэвэрлэдэг зан үйлийг хадгал.

`dashboard-embed.js` нь Dataview-ийн renderer-ээр Tasks-ийн жинхэнэ query/checkbox-ийг оруулдаг. External view дотор `require('obsidian')` ажиллана гэж бүү таа. Одоогийн bridge нь суулгасан Dataview-ийн Component залгамжлалд түшиглэдэг тул Dataview/Tasks хувилбар өөрчлөхөд unit тестээс гадна native QA-г дахин хий. Plugin-ийн publisher asset-ийг гараар засаж болохгүй.

Ажиллаж байгаа аппын `.obsidian/workspace.json`-ийг дискнээс сохроор бүү дар. CLI энэ ажлын шаардлага биш; ажиллуулахын тулд CLI/security тохиргоог өөрчлөхгүй. Шинэ plugin эсвэл global тохиргоо нэмэхийн өмнө хэрэглэгчийн хүсэлтийн хүрээг тулга.

Loader эхний await-ээс өмнө cancellation бүртгэдэг; view хаагдсаны дараах удаан уншилт/алдаа шинэ харагдацыг дарж болохгүй. Event, timer, native Component/observer-ийг dispose-д цэвэрлэ. Бичих бүрд exact target path-ийг дахин тулга.

## 8. Шалгах дараалал

### Баримт, холбоос, каталог

Шинэ/зассан бодит холбоос бүрийн файл, heading-ийг шалга. ID давхардаагүй, эхийн H1 зөв, каталогийн хоёр хувилбар таарсан эсэхийг тулга. Энгийн баримтын засварт runtime тест шаардахгүй.

Дараах нь vault root-оос ажиллуулах **зөвхөн унших** эхний шалгалт; холбоосын heading болон Obsidian дээрх харагдацыг тусад нь шалгана:

```powershell
Set-Location -LiteralPath 'C:\Users\sotgo\full-stack'
@'
const fs = require('node:fs');
const core = require('./Library/System/progress-core.js');
const catalog = JSON.parse(fs.readFileSync('Library/System/catalog.json', 'utf8'));
if (catalog.schemaVersion !== 1 || !Array.isArray(catalog.entries)) {
  throw new Error('Каталогийн бүтэц танигдсангүй.');
}
const entries = catalog.entries;
const state = core.parseDocument(fs.readFileSync('PROGRESS.md', 'utf8'), entries);
for (const entry of entries) {
  for (const key of ['path', 'catalogPath', 'sessions', 'checkpoint', 'materialEvidence']) {
    const target = entry[key]?.split('#')[0];
    if (target && !fs.existsSync(target)) throw new Error(`${entry.id}: ${key} → ${target}`);
  }
}
console.log({ lessons: entries.length, activeId: state.activeId,
  records: Object.keys(state.records).length, sessions: state.sessions.length });
'@ | node
```

### Executable код, харагдац, жинхэнэ апп

1. Кодын шинэ зан үйлд тохирох унасан тест → хэрэгжүүлэлт → refactor. Unit/integration шалгалт:

   ```powershell
   Set-Location -LiteralPath 'C:\Users\sotgo\full-stack\Library\System'
   npm test
   ```

   `package.json` нь executable coverage-ийн lines/branches/functions тус бүр ≥80%-ийг шаарддаг. Тестийн dependency, орчныг [System README](System/README.md)-ээс шалга; бүгдийг бөөнөөр суулгахгүй.

2. UI/CSS өөрчилсөн бол локал preview-ийн өргөн, жижиг дэлгэц болон маягтуудыг шалга. [System README](System/README.md)-ийн сервер/flow-г хэрэглэ. Preview нь браузерын санах ойд ажилладаг; Obsidian-ийн vault/Tasks/Bases ажилласны баталгаа биш. Дуусгаад серверээ зогсоо.
3. Vault API, Dataview/Tasks bridge, plugin хувилбар, Bases-ийн зан үйл өөрчилсөн бол зөв vault-ийн бодит апп дээр шалга. Хэрэглэгчийн root бүртгэлд зохиомол цаг/ахиц бүү оруул.
4. Автомат native QA нь `Library/System/Dashboard QA.md`-ийг нээхэд ажиллана. Нээхээсээ өмнө `qa-native/view.js`-ийг уншиж, зөвхөн `fixtures/PROGRESS.md` ба `fixtures/Catalog QA.md`-д бичдэгийг тулга. QA хуудас нь ердийн унших хуудас биш.
5. Өөрчилсөн кодыг шинээр native шалгахдаа QA note ба runner-ийн run ID-г хамт шинэчил. Өмнөх амжилттай ижил run ID дахин ажиллахгүй. Тайланг хамгаалаад, шинэ тайлангийн `status`, run ID, бүх шалгалт, `fixtureRestored`, `rootProgressUnchanged`-ийг тулга. Шалгалтын үеэр хэрэглэгч root PROGRESS-д өөрчлөлт хийсэн бол зөрүүг эхлээд тайлбарла; хуучин хуулбараар бүү дар.
6. Нүүр → **Хичээлүүд** → эх хичээл, Bases хүснэгт/карт, буцах замыг апп дээр шалга. Арчилгааны дараа хэрэглэгчийн хуудас, сонголтыг хадгалж, түр QA табыг хаа.

Шалгалтын тайланг өөрчлөлтийн огноо, кодын хувилбар, шалгасан хүрээтэй нь хэрэглэ. Түүхэн 65 тест/17 native гэх тоо шинэ өөрчлөлтийг батлахгүй. Одоогийн гол тайлангийн замууд [System README](System/README.md)-д бий.

Унших/курс/хувийн ширээ өөрчилсөн бол [Reader QA](System/Reader%20QA.md)-г мөн уншиж хяна. QA note ба `qa-reader/view.js`-ийн run ID-г хамт шинэчилж, өмнөх тайланг нөөцөл. `reader-native-runtime.json` дахь `fixtureRestored`, `rootProgressUnchanged`, `personalReadingUnchanged`, `sourceUnchanged` бүгд true байх ёстой. QA-ийн navigation/study callback баригддаг тул **нүүр → унших → яг тухайн курс → нүүр** бодит таб шилжилтийг тусад нь турш. `reader-desktop.flow.json`, `reader-mobile.flow.json` нь зөвхөн браузерын санах ойн preview.

## 9. Асуудал гарвал эхэлж шалгах зүйл

| Шинж | Эхний шалгалт |
| --- | --- |
| Dataview код эсвэл хоосон нүүр харагдах | Зөв vault, Reading view, Dataview идэвхтэй эсэх, JS тохиргоо, `dashboard/view.js`-ийн зам. Алдааны мэдэгдлийг унш. |
| Шинэ хичээл нүүрэнд алга | `catalog.json` entry, одоогийн шүүлт, нүүрийн view дахин ачаалсан эсэх. |
| Нүүрэнд бий, Bases-д алга | Каталогийн `.md` файл, `kind: course-entry`, frontmatter, `.base` filter, Obsidian-ийн индекс. |
| Bases-ийн төлөв/минут зөрсөн | Root PROGRESS-ийг тулгаад **Каталогийн төлөвийг шинэчлэх**; cache-аас root рүү бүү хуул. |
| Хийх ажил харагдахгүй | Tasks plugin, эх мөрийн `#study`, дууссан эсэх, хугацаа, **Өнөөдөр/Бүгд** сонголт. Огноогүй/ирээдүйн ажил **Бүгд**-д орно. |
| CSS үйлчлэхгүй | Snippet идэвхтэй эсэх, зөв vault, нүүрийн `cssclasses`, scoped selector болон суулгасан theme-ийн нөлөө. |
| JSON/ID/marker алдаа | Root файлыг эхлээд хамгаал. Parser-ийн алдааг зас; unknown ID-г устгаж, хоосон төлөвөөр reset бүү хий. |
| Курсийн танилцуулга алга/буруу курс нээгдсэн | Registry-ийн `shelf:course` key, `Library/Courses/` файлын `courseKey`, `coursePath`-ийн тухайн entry-г тулга. |
| Гарчгаар үргэлжлүүлэхэд олдохгүй | Эх гарчиг өөрчлөгдсөн эсэхийг шалга. Шинэ гарчгийг ил сонгон хадгал; хувийн тэмдэглэлийг бүү арилга. |
| Хадгалахад зэрэг өөрчлөлтийн анхааруулга | Хамгийн сүүлийн эхийг дахин уншиж, аль талбар өөрчлөгдсөнийг тулга. Бусдын шинэ бичвэрийг хуучин утгаар бүү дар. |

## 10. Дуусгах ба дараагийн AI-д шилжүүлэх

- Өөрчилсөн файл, хэрэглэгчид гарах өөрчлөлт, хийсэн шалгалт, шалгаагүй хүрээг товч тайлагна.
- Зөвхөн зохион байгуулалт/харагдац зассан бол эх хичээл, суралцагчийн бүртгэлийг зөвшөөрөлгүй өөрчлөөгүйг тулга. Хэрэглэгчийн зэрэг хийсэн өөрчлөлтийг өөрийн засвартай андуурахгүй.
- Түүхэн audit-ийг шинэ үр дүн мэт бүү ашигла. Сэргээхдээ одоогийн PROGRESS-ийг хуучин нөөцөөр бүхэлд нь солихгүй.
- Зааврын холбогдох хэсгийг кодтой нь хамт шинэчил. Хувийн memory-г тусгай хүсэлтгүй өөрчлөхгүй, ZIP үүсгэхгүй.

Шинэ AI-д өгөх богино эхлэх даалгавар:

```text
C:\Users\sotgo\full-stack номын санд ажилла.
AGENTS.md, Library/AI_WORKSPACE_GUIDE.md,
Library/OBSIDIAN_AI_RUNBOOK.md-ийг эхэлж унш.
Одоогийн PROGRESS болон ажилд хамаарах файлуудыг бодитоор шалга.
Миний хүсэлт: [хийх ажил].
Хичээлийн эх, каталогийн хоёр дүрслэл, Obsidian-ийн харагдацыг
хэрэгтэй хүрээнд уялдуул. Хараагүй суралцах нотолгоо, минут бүү зохио.
Өөрчилсөн файл, шалгалт, үлдсэн хязгаарыг тайлагна.
```
