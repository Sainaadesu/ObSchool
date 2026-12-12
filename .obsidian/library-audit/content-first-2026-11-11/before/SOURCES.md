# Roadmap-ийн эх сурвалж ба шалгах журам

Шалгасан огноо: **2026-11-05**. Энэ бүртгэл нь root-ийн [ROADMAP.md](ROADMAP.md)-д хамаарна. `full-stack1/SOURCES.md` нь хуучин веб сургалтын тусдаа бүртгэл.

Доорх хуудсуудыг энэ төлөвлөгөөг бэлтгэх явцад вебээр нээж, зориулалт ба хамрах хэсгийг нь шалгасан. Бүх курсийг дуусгасан, бүх жишээг ажиллуулсан, эсвэл API-ийн бүх хувилбарыг туршсан гэсэн утгагүй. Тухайн хичээл дээр хэрэглэсэн тайлбар, жишээг дахин нээж шалгана.

2026-11-05/06-нд урьдчилан бэлтгэсэн хичээлүүдийн **яг ашигласан хэсэг, нээсэн огноо, жишээний өөрчлөлт ба runtime-ийн хил** нь `learning/lessons/` доторх тухайн нэгжид бий. Эндхийн ерөнхий эхийн огноог бүх шинэ жишээний execution нотолгоо болгохгүй; нийлбэр бэлтгэлийн бүртгэл нь [BUILD_STATUS](learning/BUILD_STATUS.md).

2026-11-06-нд нээсэн IES-ийн spacing/worked examples/retrieval зарчмыг модуль бүрийн `SESSIONS.md`-д яг хэрэглэх байдлаар тэмдэглэсэн. Nov7-ны нэгтгэсэн өнгийн жишээ, шинэ орчны эх/хувилбар/runtime нь [тусдаа README](learning/examples/bridge_demo/README.md) ба [environment_checks](learning/environment_checks.json)-д бий; эх нээсэн огноог код ажилласан огноотой хольж болохгүй.

Эдгээр нь чанартай хөтөлбөр, техникийн анхдагч баримтууд боловч **хувьчилсан энэ roadmap-ийг тухайн байгууллагууд баталсан гэсэн үг биш**. Сонгосон дараалал, технологийн хослол, цагийн баримжаа, үнэлгээний босго нь Сайнаагийн нөхцөлд зориулсан төлөвлөлт. Ирээдүйн эрэлт, ажилд орох эсвэл цалин өсөх баталгаа болгохгүй.

## Сургалтын хамрах хүрээг тулгах эх

| ID | Нээж шалгасан эх, сонгох хэсэг | Roadmap-д хэрэглэх нь, хязгаар |
|---|---|---|
| R01 | [CS2023 — Final Report](https://csed.acm.org/final-report/), [Knowledge Areas](https://csed.acm.org/knowledge-areas/), [Characteristics of Graduates](https://csed.acm.org/wp-content/uploads/2024/04/2.2-Characteristics-of-Graduates.pdf) | Програмчлал, алгоритм, математик/статистик, систем, сүлжээ, өгөгдөл, security, software engineering, мэргэжлийн хариуцлагын хамрах хүрээг тулгана. Төгсөгчийн шинжийн 1–2-р хуудсаар асуудал задлах, шинэ нөхцөлд хэрэглэх, багийн ажил ба тасралтгүй суралцах үр дүнг шалгана. Бакалаврын бүх агуулгыг энд заавал давхар үзэхгүй. |
| R02 | [Harvard CS50x — Syllabus](https://cs50.harvard.edu/x/syllabus/), [Algorithms](https://cs50.harvard.edu/x/weeks/3/) | Анхан ойлголт → алгоритм/өгөгдлийн бүтэц → Python/SQL → хэрэглээний төсөл гэсэн холбоог ашиглана. Хайлтын арга, үйлдлийн өртөг, бодлого задлах тайлбарыг сонгоно. C, Scratch, Flask зэрэг бүх хэрэгслийг шинэ хөтөлбөрт заавал нэмэхгүй. 2026 syllabus холбоос нь дээрх ерөнхий URL руу шилжсэн. |
| R03 | [MIT Missing Semester 2026](https://missing.csail.mit.edu/), [Shell](https://missing.csail.mit.edu/2026/course-shell/), [Debugging and Profiling](https://missing.csail.mit.edu/2026/debugging-profiling/), [Git](https://missing.csail.mit.edu/2026/version-control/), [Agentic Coding](https://missing.csail.mit.edu/2026/agentic-coding/) | Команд, орчин, өөрчлөлтийн түүх, алдаа оношлох, хэмжих, AI тусламжийн үр дүнг хянах дадлага. Shell материал Bash/Unix тул PowerShell-д шууд хуулуулахгүй; Linux хэсэгт WSL эсвэл VM-ийн орчныг тусад нь тогтооно. Нүүр дэх Монгол орчуулгыг зохиогчид хянаж баталгаажуулаагүй гэж тэмдэглэсэн. |
| R04 | [OSSU — Computer Science, албан ёсны repository](https://github.com/ossu/computer-science) | Intro/Core/Advanced/Final Project бүтэц, programming/math/tools/systems/theory/security/ethics-ийн уялдаа, prerequisite-ийг харьцуулна. OSSU нь олон курсийг нэгтгэсэн нээлттэй CS сургалтын зам; их сургуулийн зэрэг олгодог хөтөлбөр гэж үзэхгүй. Бүх OSSU-г өөрийн roadmap дээр нэмээд зэрэг дуусгахгүй. |

CS2023-ийн тусдаа knowledge-area хуудсууд хуучин Gamma/Beta төсөл рүү заах тохиолдолтой. Эцсийн зөвлөмжийг ишлэхдээ **Final Report** доторх хувилбарыг сонго. Дээрх эхүүдийн хамрах хүрээ нь React, FastAPI эсвэл өөр нэг технологи ирээдүйд заавал давамгайлна гэдгийг нотлохгүй.

## Сонгосон технологийн анхдагч баримт

| ID | Нээж шалгасан эх, сонгох хэсэг | Хэрэглэх чадвар |
|---|---|---|
| R05 | [Python Tutorial](https://docs.python.org/3/tutorial/), [csv](https://docs.python.org/3/library/csv.html) | Control flow/functions, data structures, modules, input/output, exceptions, virtual environments; CSV reader/writer, DictReader/DictWriter. Tutorial нь програмчлалын ойлголттой хүнд зориулсан тул анхлан суралцагчид дангаар нь өгөхгүй: Монгол жижиг жишээ, алхмын тайлбараар түшиж хэрэглэнэ. |
| R06 | [pytest — Get Started](https://docs.pytest.org/en/stable/getting-started.html) | Эхний тест, assertion, exception, fixture/tmp_path-аар тусгаарласан файл шалгалт. Runner-ийн хэрэглээ нь дангаараа бүх төрлийн тест, security эсвэл чанарыг батлахгүй. |
| R07 | [PostgreSQL Tutorial](https://www.postgresql.org/docs/current/tutorial.html), [Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html) | Table/query/join/aggregate, foreign key ба transaction; дараа нь Read Committed/Repeatable Read/Serializable, зэрэг хүсэлт ба retry-ийн нөхцөл. Tutorial нь SQL болон сан арчлах бүх агуулгыг хамрахгүй; суусан major хувилбартай баримтаа тааруулна. |
| R08 | [MDN Curriculum](https://developer.mozilla.org/en-US/curriculum/) | HTML утга ба forms, CSS layout, JavaScript, DOM/events, async/HTTP, хүртээмж, version control-ийн веб суурийг тулгана. Frontend чиглэлийн хүрээтэй; бүх IT/CS боловсролын roadmap гэж үзэхгүй. |
| R09 | [TypeScript Handbook — Introduction](https://www.typescriptlang.org/docs/handbook/intro.html) | The Basics, Everyday Types, Narrowing, Functions, Object Types, Modules. JavaScript-ийн prerequisite-ийг хадгална; compile-time type нь гаднын өгөгдлийн runtime validation биш. |
| R10 | [React — Creating a React App](https://react.dev/learn/creating-a-react-app) | App эхлүүлэх сонголт ба from-scratch сурах замыг шалгана. Эх нь шинэ аппад framework санал болгодог; React/Vite + тусдаа API сонголт нь заагийг сурахад зориулсан манай шийдвэр. Бүх бүтээгдэхүүнд заавал ижил бүтэц тулгахгүй. |
| R11 | [FastAPI — Tutorial/User Guide](https://fastapi.tiangolo.com/tutorial/) | Python types, path/query/body, response model/status, errors, dependency, security/testing-ийн холбогдох хэсэг. Эхний API-г HTTP, Python, өгөгдлийн дүрэмтэй холбож заана; framework өөрөө DB дүрэм, permission, ажиллагааны бүх эрсдэлийг шийдэхгүй. |
| R12 | [pandas — Getting started tutorials](https://pandas.pydata.org/docs/getting_started/intro_tutorials/index.html) | Хүснэгт унших/бичих, мөр/багана сонгох, summary statistics, reshape, combine, time series-ийн хэрэгтэй хэсэг. Python/CSV суурийн дараа хэрэглэнэ; дүрслэл, дундаж гаргаснаар шалтгаан эсвэл статистикийн баталгаа тогтоохгүй. |
| R13 | [Docker — What is a container?](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/) | Process, тусгаарласан орчин, container/VM ялгаа, олон бүрэлдэхүүнтэй аппын орчны асуудал. Image/container, өгөгдлийн persistence-ийг заахдаа холбогдох баримтыг нэмж нээнэ; container байгаа нь backup эсвэл бүрэн хамгаалалт биш. |
| R14 | [AWS Well-Architected — Pillars](https://docs.aws.amazon.com/wellarchitected/latest/framework/the-pillars-of-the-framework.html) | Operational excellence, security, reliability, performance, cost, sustainability-гаар дизайны шийдвэрээ харьцуулах. Үйлчилгээний үнэ эсвэл үнэгүй хязгаарыг энэ хуудас батлахгүй; AWS-ийг ашиглах үед тусад нь шалгана. |
| R15 | [Google ML Crash Course — Prerequisites and prework](https://developers.google.com/machine-learning/crash-course/prereqs-and-prework) | Python/NumPy/pandas, algebra, linear algebra, statistics болон шаардлагатай calculus-ийн суурийг ML салааны өмнө тогтооно. AI API ашиглалтыг модель сургахтай адилтгахгүй. Курсийн бүх агуулгыг ерөнхий сууринд албадан нэмэхгүй. |
| R16 | [scikit-learn — Getting Started](https://scikit-learn.org/stable/getting_started.html) | Fit/predict, preprocessing, model selection/evaluation, pipeline-ийн хэрэглээг ML салаанд сонгоно. Энэ заавар ML-ийн анхан ойлголтыг урьдчилан мэдэхийг хүлээдэг; validation, leakage, metric-ийн тайлбарыг орхиж код хуулуулахгүй. |
| R17 | [OWASP — Top 10 for LLM Applications](https://owasp.org/projects/top-10-for-large-language-model-applications) | GenAI security төсөл ба LLM эрсдэлийн эхийг тогтоох. Тухайн AI feature дээр ашиглах prompt injection, мэдрэмтгий мэдээлэл, гаралт ба tool-ийн эрхийн нарийн зөвлөмжийг төслийн холбогдох хуудсаас хичээл бэлтгэх үед дахин нээнэ. Top 10-ыг бүх эрсдэлийн бүрэн жагсаалт гэж үзэхгүй. |
| R18 | [PortSwigger Web Security Academy — Learning paths](https://portswigger.net/web-security/learning-paths) | HTTP/web суурьтай болсны дараа security салааны сургалтын зам сонгох. Өөрийн апп эсвэл сургалтын зөвшөөрөгдсөн lab-д vulnerability → засвар → дахин шалгалт хийлгэнэ. Энэ удаа learning-path индексийг нээсэн; бүх lab-ийг ажиллуулаагүй. |
| R19 | [Android Basics with Compose](https://developer.android.com/courses/android-basics-compose/course) | Mobile салаанд Kotlin/Compose, UI/state, architecture, data persistence-ийн дарааллыг сонгоно. Суурь компьютер/математик ба Android Studio ажиллах төхөөрөмжийн шаардлагатай. Android-ийн энэ сонголт нь iOS эсвэл бүх платформыг нэг дор эзэмшүүлнэ гэсэн үг биш. |
| R20 | [MDN — Overview of HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview) | C04-ийн client/server, request/response, method/status/header, HTTP-ийн ажиллах ерөнхий урсгал. DNS/TCP/TLS болон OS-ийн бүх агуулгыг энэ ганц эхээр баталсан гэж үзэхгүй. |
| R21 | OWASP [Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), [Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) | C08/C10: нэвтрэх үеийн хамгаалалт, default deny, хүсэлт бүрд permission шалгах, session lifecycle ба cookie-ийн шаардлага. Authentication ба authorization-ийг ялгана; framework-ийн бэлэн жишээг эдгээр шалгууртай тулгана. |
| R22 | [GitHub Actions — Understanding GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions) | C11: workflow/event/job/runner/step; өөрчлөлт дээр шалгалт, build ажиллуулах урсгал. Локал rehearsal нь GitHub дээр live workflow ажилласны нотолгоо биш; runner, secret, зөвшөөрлийг хэрэгжүүлэх үед дахин шалгана. |
| R23 | [Vitest — Guide](https://vitest.dev/guide/), [Testing Library — Guiding Principles](https://testing-library.com/docs/guiding-principles/), [Playwright — Best Practices](https://playwright.dev/docs/best-practices) | C09/C10: frontend function/component, хэрэглэгч харж ашиглах зан төлөв, тусгаарласан browser test, locator/assertion. Python/API тестэд R06-г хэрэглэнэ. Эдгээр нь тестийн өөр өөр хүрээ; нэгийн ногоон үр дүн бүх системийг батлахгүй. |
| R24 | [Operating Systems: Three Easy Pieces — зохиогчдын эх](https://pages.cs.wisc.edu/~remzi/OSTEP/) | C04/A01: virtualization/concurrency/persistence; Processes, Address Spaces, Concurrency and Threads, Files and Directories бүлгүүдийг сонгох индекс. Энэ удаа номын индекс ба хамрах хүрээг нээсэн; сонгосон бүлгийг хичээлд дахин нээнэ. Бүх OS ном, C/system-programming дасгалыг эхний модулийн заавал шаардлага болгохгүй. |
| R25 | [MIT OCW 6.042J — Mathematics for Computer Science, Spring 2015](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/) | C03/C06: definitions/proofs/sets/functions/relations, graphs/state machines/counting, discrete probability-ийн хамрах хүрээ ба нээлттэй textbook. Хуучин хичээлийн огноо нь тогтвортой математик ойлголтыг хүчингүй болгохгүй. Бүх курсийг 32–48 цагийн C03-д багтаасан гэж үзэхгүй; хэрэгтэй хэсгийг л сонгоно. |
| R26 | [Microsoft Learn — RAG: LLM evaluation phase](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-llm-evaluation-phase) | A03: groundedness/correctness, completeness/utilization, олон хэмжүүрийг хамт хэрэглэх, experiment/reporting, privacy/adversarial evaluation. Эх олох ба хариу үүсгэх алдааг ялган хэмжихэд ашиглана. Azure бүтээгдэхүүн эсвэл санал болгосон framework-ийг заавал авах шаардлага биш; хичээл дээр provider-ийн API-г тусад нь шалгана. |

## Roadmap-ийн нэгжээс эх сонгох

Энэ хүснэгт нь хамрах хүрээний mapping; нэг хичээлд бүх эхийг зэрэг унших даалгавар биш. R01/R04 нь бүх замын бүтэцтэй харьцуулах лавлах. Нарийн API, математик тайлбар, кодын жишээг заах үед сонгосон хэсгийг дахин нээнэ.

| Roadmap ID | Үндсэн эхүүд |
|---|---|
| C00 | R01/R02; шалгаж буй хэлэнд R05/R08 |
| C01 | R03/R05 |
| C02 | R02/R05/R06 |
| C03 | R02/R25; хамрах хүрээнд R01/R04 |
| C04 | R03/R20/R24 |
| C05 | R07 |
| C06 | R12/R25; ML-ийн суурийн хүрээнд R15 |
| C07 | R08/R09 |
| C08 | R05/R07/R11/R21 |
| C09 | R08/R10/R23 |
| C10 | R06/R21/R23 |
| C11 | R03/R07/R13/R14/R22 |
| C12 | R03/R17; сонгосон provider-ийн API эхийг тухайн үед нэмнэ |
| C13 | R01/R03 ба бодит төслийн холбогдох стек/домэйны эх |
| A01 | R07/R14/R24; profiling-д R03 |
| A02 | R05/R07/R12/R14 |
| A03 | R17/R26; retrieval/provider-ийн хэрэгжүүлэх API-г тухайн үед шалгана |
| A04 | R06/R07/R13/R14/R21/R22/R23/R26; бүтээлийн бодит хэрэгцээгээр сонгоно |

## Хичээл бэлтгэхэд баримтлах дүрэм

1. Нэг ID-д нэг үндсэн тайлбар, хэрэгтэй бол 1–2 нэмэлт анхдагч эх сонго. Бүх сайтыг эхнээс нь унших даалгавар бүү өг.
2. Яг хэрэглэсэн хэсгийн нэр, шууд URL, нээж шалгасан огноог хэл. Энэ бүртгэлийн холбоос байгаа нь тухайн суултад нээсэн нотолгоо биш.
3. Эхийн жишээг өөрчилсөн бол оролт/нэр/өгөгдөл/орчны ямар өөрчлөлт хийснээ тайлбарла. Кодыг ажиллуулсан бол команд ба бодит үр дүн; ажиллуулаагүй бол хүлээгдэж буй үр дүн гэж ялга.
4. Python, PostgreSQL, framework, package-ийн хувилбарыг тухайн төслийн орчин/lockfile-тай тулга. `current`, `stable`, `latest` URL цаг хугацаанд өөрчлөгдөнө; энэ файлын огноог суусан хувилбарын баталгаа болгохгүй.
5. API/security/deployment, засварлагдсан эсвэл deprecated команд, үйлчилгээний үнэ ба хязгаарыг ашиглахын өмнө дахин шалга. Хуучин хичээлийн командыг шинэ баримттай хольж болохгүй.
6. Интернэтэд нэвтэрч чадаагүй бол энэ удаа шалгаагүй гэдгээ хэл. Байгаа source-ийн хүрээг заа; нэвтэрсэн эсвэл код ажиллуулсан мэт бүү бич.
7. Албан ёсны эх нь баримтыг тулгана; суралцагчийн өөрийн код, тайлбар, тестийн үр дүн л эзэмшлийн нотолгоо болно.

Бүхэл төлөвлөгөөг 8–12 долоо хоног тутам эсвэл чиглэл сонгох checkpoint дээр хянана. Нэг шинэ хэрэгсэл нэмэхдээ шийдэх хэрэгцээ, prerequisite, цаг, одоогийн ямар сэдвийг орлуулахыг тэмдэглэнэ. Сонирхолтой нэр гарсны төлөө төгсөх хилийг тасралтгүй сунгахгүй.
