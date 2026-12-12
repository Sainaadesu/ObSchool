# TC · Зохиогчийн утга, тайлбар, даалгаврын уншлага

Огноо:2026-11-09. Хүрээ: TC-01–TC-08, SESSIONS, CHECKPOINT, examples/SOURCES. Энэ нь зохиогчийн хоёр уншлага; тусдаа agent-ийн review-г орлохгүй. Хүний англи/сонсох/ярих чадвар, бодит app runtime, нийтлэх/илгээх ажил шалгаагүй. Нийт төлөвийг [BUILD_STATUS](../BUILD_STATUS.md)-тай тулга.

## PLAN-ийн утга → хичээл

| ID | Хамрагдсан үндсэн утга/байрлал | Өөрчилсөн бие даалтын шийдвэр |
| --- | --- | --- |
| TC-01 | §1–3 зорилго/уншигч/prerequisite/хязгаар, skim-scan-close reading, контекстээр үг таних, passive эхлэл; §4 эхлэх бичгийн/аудионы хил | §5 өөр албан эх120–200үгийн хэсэг,5гол санаа/3контекст үг/нэг дутуу нөхцөл, шинэ зорилгод маршрут өөрчлөх |
| TC-02 | §1–3 actor/action/object, imperative/present/active-passive, if/unless/before/after/not/only, modal/context/BCP14, pronoun, тоо/нэгж | §5 найман өгүүлбэр, хоёр ambiguity-ийн асуулт/нөхцөлтэй rewrite, нэг modal өөрчлөлт |
| TC-03 | §1–3 version/platform/latest/tutorial-howto-reference/placeholder/parameter/deprecated/compatibility/glossary; бодит CSV reference card | §5 өөр бодит эхийн source card,6–10контекст үг, expected ба run evidence ялгах |
| TC-04 | §1–3 танигдах объект→үйлдэл→гаралт→нэр, audience/scope/нэрийн тогтвортой байдал/analogy-ийн хил/teach-back | §5 өөр ойлголтын Монгол+80–120англи тайлбар/зураг/хоёр audience-ийн өөрчлөх учир |
| TC-05 | §1–3 environment/steps/expected-actual/observation-hypothesis/minimal example/secret цэвэрлэгээ | §5 шинэ synthetic CSV/header кейс120–180үгийн report, precise question, дараа frequency шинэчилнэ |
| TC-06 | §1–3 prerequisite/action/expected/recovery, README/procedure/reference/troubleshooting/revision, version/link | §5 аюулгүй өөр ажил200–350үгийн README,нэг жишээ/хоёр алдаа/reviewer-ийн дутуу нөхцөл/өөрчлөлтийн тайлбар |
| TC-07 | §1–3 status/report/handoff/evidence/uncertainty/owner/deadline/timezone; §4 clarification ба audio/text alternative | §5 шинэ ажлын report+80–120status+хоёр clarification хариу, deadline өөрчлөгдөх засвар |
| TC-08 | §1–2 шинэ бодит pathlib эх/уншигч/багцын үүрэг; §3 өөр сэдвийн review | §5 source card/зассан150–250README/80–120explanation/precise question/80–120status/review; §6 нэг audience/version өөрчлөлт |

Найман хичээл тус бүрт өөр worked example, guided practice, шинэ нөхцөлт unsolved ажил, transfer/countercase, ойрын ба зайтай хоёр давтлага бий. Тодорхойгүй мэдээлэлтэй ажлыг багш үнэн зохиож бөглөхгүй; асуулт гаргахыг зөв гүйцэтгэл гэж зөвшөөрсөн. Сүүлийн багц нь бүх өмнөх ID-г автоматаар тэнцүүлэхгүй.

## Бодитоор хийсэн баримтын шалгалт

Энэ run-д Google Audience/Words/Documents/Active voice, Microsoft concise sentences ба Outlook email, Mozilla bug writing, MDN style-ийн яг хэрэгтэй хэсгүүдийг дахин нээсэн. RFC2119 §1–5, RFC8174 §2-ыг нээж том үсэг/BCP14 контекстийг тулгасан. Python3.14 CSV reader/Examples/QUOTE_NOTNULL version note болон pathlib read_text/write_text/version notes-ыг нээсэн. [SOURCES](SOURCES.md)-ийн шинэ бүртгэлд URL/хязгаар бий.

Google Short sentences хоёр удаа timeout болсон: энэ run-д түүнийг нээж баталсан эх гэж хэлээгүй; ижил тайлбарын нарийвчлалыг нээгдсэн Microsoft concise sentences/Google Words/Active voice-оор тулгасан. Microsoft Learn хуудсанд authorization notice харагдсан ч нийтлэлийн үг/жишээний body tool-д уншигдсан; зөвхөн тэр body-г хэрэглэсэн. Python doc header-ийн3.14.10 нь компьютерт суусан хувилбар гэсэн мэдэгдэл биш.

TC-06 CSV файлыг Python csv.DictReader-аар parse хийж **2багана,2өгөгдлийн мөр**, Pencil/count-ийн утга таарсныг шалгасан; [FL arithmetic-checks](../FL/arithmetic-checks.json)-д тэр ганц assertion байна. GUI import, NoteBox/DataPad/ListPad/TableView app runtime, pathlib/CSV-ийн lesson example code ажиллуулаагүй. Эдгээр сургалтын UI нь зохиомол бөгөөд walkthrough гэж ялгасан.

Өөрийн зохиосон англи блокийг whitespace үгээр тоолов: TC-01 NoteBox блок131, TC-04 preview98, TC-05 багшийн structured report106, TC-07 status102. Эдгээр нь утгын чанарын оноо биш; хичээлд амласан хэмжээтэй нийцэх тайлбар. TC-05-ын120–180 шаардлага нь суралцагчийн шинэ report-д, багшийн106үгийн жишээг яг ижил хариу болгох шаардлагагүй. Бүх эхийг хуулж ишлээгүй; зохиомол англи эхийг шинээр бичсэн.

## Хоёр дахь сурган заах уншлага ба засвар

Шинэ хүн файл/текст/хавтас/буцаах утга/хувилбарын бодит объектыг таньж болох эсэх, нэр томьёоноос өмнөх instance, pronoun-ийн заах зүйл, active/passive/may-ийн контекст, expected ба actual-ын эх, хийгээгүй run-ийн хил, тусламжгүй шинэ шийдвэр байгаа эсэхийг уншив.

Засварласан зүйлс: TC-02-ыг яг8гол өгүүлбэртэй болгож7/8дахь хоёр pronoun ambiguity-ийг асуулт/нөхцөлтэй rewrite болгов; өгүүлбэрийн утгыг тааж батлаагүй. TC-01 synthetic эхийн уртын тайлбарыг130орчим болгосон. SESSIONS2дахь суулт бүр§4 guided ажлыг хийнэ; exact H2 хилүүдийг файлын гарчгаас тулгасан. Суулт35–50+35–50+40–60+10–20=120–180минут, цаг нь зохиогчийн баримжаа.

Суралцагч англиар бичиж чадаагүй ч Монгол утгыг зөв ойлгосон байж болохыг үнэлгээнд ялгасан. Бичгийн transcript нь сонсох/ярих нотолгоо биш; TC-07 ба CHECKPOINT-д ил тод. Материалын бэлэн байдлыг суралцагчийн түвшин/оноо болгоогүй. Хөндлөн review, нийт холбоосын эцсийн шалгалт ба material_ready төлөвийг үндсэн AI нэгтгэнэ.
