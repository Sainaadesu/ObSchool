# C06/C07/C09 гүүрийн хэрэгжүүлэлтийн бодит бүртгэл

2026-11-12 · **Гурван хичээл бичигдэж, локал шалгалт дууссан. Root-ийн peer review ба номын санд бүртгэх ажил үлдсэн.**

Энэ тайлан зөвхөн даалгасан P2 гүүрийг хамарна. Номын сангийн бүх аудит/бусад нөхөлт дууссан гэсэн дүгнэлт биш. Машинд унших команд, эх, scope, hash, хязгаар: [core-p2.json](core-p2.json).

## Бэлтгэсэн үр дүн

| Нэгж | Бодит нэмэлт | Хэрэглэх нөхцөл |
| --- | --- | --- |
| [C06-04](../../lessons/C06/C06-04.md) | Raw CSV → validated unit/missing → Figure/Axes → өөр өөр асуултын хоёр график → PNG/SVG, тайлбар ба visual шалгалт | C06-03-ийн тайланг бодит зураг болгон гаргах |
| [C07-04](../../lessons/C07/C07-04.md) | Оношлогоо, semantic form, selector/cascade, box model, flex layout/focus, хуучин JS-ийн яг хэсгийн map | Зөвхөн батлагдаагүй prerequisite; батлагдсан хүнд бүхэлд нь дахин өгөхгүй |
| [C09-04](../../lessons/C09/C09-04.md) | React ба native History/URL list/detail, direct refresh, Back/Forward, filter, хэрэглэгч солих/late-response хамгаалалт | C09-ийн URL ба auth-state гүүр; шинэ router library нэмээгүй |

Тус бүр бодит объект → оролт/үйлдэл/гаралт → механизм/нэр томьёо гэсэн тайлбар, ажилласан өөр жишээ, guided ажил, hint, шийдээгүй шинэ нөхцөл, суултын хил/retention, шалгуур, эх/огноо/ажиллуулсан хүрээтэй. Цаг/нэгж/суултын тооны тааз тавиагүй. Суралцагчийн өөрийн бүтээл эсвэл ахиц болгож бүртгээгүй.

## C06: тоо, зураг, экспорт

Python **3.14.3**, Matplotlib **3.11.2**. Existing C06 орчинд Matplotlib байхгүйг эхэлж шалгасан. Зөвхөн шинэ `quality-bridge/.venv`-д plotting dependency ба түүний шаардлагатай package суулгаж, бүх хувилбарыг lock-д хадгалсан; хуучин C06/global environment өөрчлөөгүй.

Эхний stub дээр validation/summary-ийн 10 assertion унасан. Implementation-ийн дараа **5 unittest method pass**: header/unit/date/duplicate/finite/range/room/column validation, missing ба 0, эх өөрчлөгдөөгүй, summary, graph unit/height/gap, PNG/SVG экспорт, existing target refusal.

[Python coverage](../../examples/C06/quality-bridge/coverage.json): бүх шинэ `plot_report.py`-ийн **84/90 statement = 93.33%**, **22/24 branch = 91.67%**; нийлмэл 92.98%. Source CLI-г хэмжих хүрээнээс хасаагүй; зарим CLI/config/урт хугацааны зам шалгагдаагүй үлдсэн.

Бодит summary: А өрөө **6 кВт·ц, known 2/missing 1**; Б өрөө **4 кВт·ц, known 3/missing 0**. [Нийлбэр PNG](../../examples/C06/quality-bridge/rendered-reviewed-2026-11-12/known-total.png), [өдрийн PNG](../../examples/C06/quality-bridge/rendered-reviewed-2026-11-12/daily-reading.png), хоёр SVG, [summary.json](../../examples/C06/quality-bridge/rendered-reviewed-2026-11-12/summary.json) гарсан. Эхний render-д caption/axis label давхцсаныг нүдээр олж зассан; шинэ хоёр PNG-г дахин нээж шалгасан. Монгол үсэг, label, unit, n/missing, gap, байрлал зөв харагдсан. Бодит хэмжилт/тариф/үр ашиг/шалтгаан баталсан гэсэн үг биш.

## C07: CSS ба prerequisite

Empty CSS дээр class-ийн өнгөний assertion RED болсон. Chromium **145.0.7632.6**, Playwright **1.58.2** дээр implementation-ийн дараа cascade, 320 px horizontal overflow, focus outline, Tab/Shift+Tab дараалал, 1000 px хоёр талбарын байрлал **pass**.

[320 px screenshot](../../examples/C09/quality-bridge/output/playwright/css-320.png), [1000 px screenshot](../../examples/C09/quality-bridge/output/playwright/css-1000.png)-ийг нүдээр нээж шалгасан. CSS-г хиймэл function/branch coverage хувиар нэрлээгүй. Бүх browser, дэлгэц уншигч, бодит 200% browser zoom-ийн бүрэн аудит хийгдээгүй.

JS-ийн шинэ бүтэн курс давхар бичээгүй: одоогийн M02-01/02/03/04, M03-02/04-ийн шаардлагатай тайлбарыг шалгаж хэсгээр нь map хийсэн. Хуучин ID/цаг/ахицыг шинэ C/A-д тэнцүүлээгүй.

## C09: runtime ба бүх шинэ UI source-ийн coverage

Эхний stub дээр URL/identity/stale-response-ийн 3 тест унасан; implementation-ийн дараа **3 Node тест pass**. `routes.mjs`-ийн native Node line/function/branch 100%.

Бодит browser flow: direct detail URL, refresh, list/detail, Back/Forward, URL filter, Alice/Bob солиход хуучин data арилж 404 болох, guest 401, invalid URL; uncaught page error **0**. [Browser шалгах script](../../examples/C09/quality-bridge/browser-check.cjs) ба [жишээний README](../../examples/C09/quality-bridge/README.md)-д яг ажиллуулах хоёр loopback server-ийн команд бий.

**Runtime UI source хоёр файлыг хоёуланг нь хэмжсэн; root mount орсон.** Playwright-ийн actual V8 ranges-ийг navigation бүрээс авч, existing Vitest-ийн AST/source-map converter болон Vite AST parser-аар анхны TSX/JS эх рүү хөрвүүлэн Istanbul map-уудыг merge хийсэн. Source-map доторх эхийн агуулга current файлтай таарахгүй бол [measurement helper](../../examples/C09/quality-bridge/coverage-report.mjs) зогсоно. Source omit/ignore нэмээгүй. QA/test helper, config/type declaration, vendor/build, CSS нь executable UI runtime source-ийн хүрээ биш.

| Runtime эх | Lines | Statements | Functions | Branches |
| --- | ---: | ---: | ---: | ---: |
| app.tsx | 64/68 = 94.11% | 80/90 = 88.88% | 19/21 = 90.47% | 47/56 = 83.92% |
| routes.mjs, browser | 17/18 = 94.44% | 25/28 = 89.28% | 6/6 = 100% | 18/21 = 85.71% |

Файл тус бүрийн дөрвөн үзүүлэлт ≥80%. [Source summary](../../examples/C09/quality-bridge/output/playwright/source-coverage.json), [full map](../../examples/C09/quality-bridge/output/playwright/istanbul-coverage.json), [raw browser evidence](../../examples/C09/quality-bridge/output/playwright/browser-coverage.json). Native Node ба browser-ийн ялгаатай багцыг нийлүүлж routes-ийн хувийг өсгөөгүй. Catch/unavailable, modifier/unmount болон зарим boundary үлдсэн; coverage нь correctness-ийн бүх баталгаа биш.

**Strict TypeScript check, final Vite build pass.** Эхний standalone typecheck-ийн CSS declaration дутуу алдааг шинэ scoped env.d.ts/tsconfig-оор зассан. [Final build](../../examples/C09/quality-bridge/build-final-2026-11-12/index.html) нь production bundle бүтсэний нотолгоо; нийтэд deploy хийсэн гэсэн үг биш.

## Эх ба эцсийн хяналт

2026-11-12-нд Matplotlib Quick start/savefig, MDN cascade/specificity/box model/flexbox, History guide/pushState, React useEffect-ийн яг хэсгийг шинээр нээсэн. URL, хэсэг, өөрчилсөн жишээний тайлбар хичээлүүд ба JSON-д бий. Matplotlib v3.11.2-ийн primary repository материалыг Context7-оор давхар тулгасан.

Хоёр дахь педагогикийн уншлагаар concept-before-property, conditional prerequisite, guided/unsolved ялгаа, эх/ажиллуулалтын хил, холбоосыг тулгасан. Гурван хичээл + гурван README-ийн local Markdown холбоосод missing **0**. Эх/өөрийн кодын SHA-256 JSON-д хадгалсан.

Өөрийн 8321/8322 server-ийг мэдэгдэж байсан exec session-уудаас Ctrl+C-ээр зогсоосон; дараах read-only шалгалтад хоёр loopback port дээр listener үлдээгүй. Browser өөрийн finally-д хаагдсан. Танихгүй process, үндсэн өгөгдөл, хуучин source/history-д устгал хийгээгүй.

## Хүлээлгэн өгөх үлдсэн ажил ба хязгаар

- Root гурван шинэ хичээл ба source-ийг peer review хийнэ.
- Root зөвшөөрсөн scope-оор SESSIONS/checkpoint/manifest/catalog/overview-д уялдуулна. Энэ агент эдгээр existing файлыг засах эрх аваагүй.
- C09 нь **client-visible synthetic UI fixture**; backend auth/permission, FastAPI/PostgreSQL persistence-ийн нотолгоо биш.
- Hosted CI/cloud/public publish, бодит хэрэглэгч/суралцагчийн туршилт хийгдээгүй. SVG экспорт гарсан ч бүх downstream publisher-ийг нүдээр шалгаагүй.
- Энэ хүрээний authoring/runtime gate дууссан; номын сангийн бусад аудит/нөхөлтийн бүрэн дуусалт гэж нэрлээгүй.
