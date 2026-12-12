> **Хуучин веб замын лавлах.** Нийт ур чадварын одоогийн төлөвлөгөө [root ROADMAP](../ROADMAP.md), AI-ийн заавар [AI_GUIDE](../AI_GUIDE.md), ахицын үндсэн бүртгэл [root PROGRESS](../PROGRESS.md). Доорх full-stack хүрээ, дараалал, хуучин prompt нь нийт сургалтын үндсэн замыг тогтоохгүй. Энэ файлд хадгалсан өмнөх нотолгоог шинэ ахиц гэж тооцохгүй. ZIP нь хуучин snapshot; шинэчлэхгүй.

# Эх сурвалж ба шинэ байдлыг шалгах дүрэм

Шалгасан огноо: **2026-10-30**. Доорх холбоосуудын агуулга, зориулалтыг энэ төлөвлөгөөг бэлтгэхдээ вебээр шалгасан. Сайтын бүх хичээл, кодын бүх хувилбарыг ажиллуулж баталгаажуулсан гэсэн үг биш.

Энэ сургалтын дараалал, цагийн баримжаа, төсөл, онооны босго нь Сайнаад зориулсан зохиомж. Аль нэг байгууллагаас баталсан хөтөлбөр эсвэл ажлын байрны баталгаа гэж ойлгохгүй. Эх сурвалжууд нь техникийн баримт болон сургалтын агуулгыг шалгах үндэс болно.

## 2026-11-05-ны шинэчилсэн шалгалт

Бүх холбоосыг өнөөдөр дахин нээсэн гэсэн үг биш; дээрх 2026-10-30 огноо нь анхны бүртгэл. Энэ удаа [Node.js Releases](https://nodejs.org/en/about/previous-releases), [React app creation](https://react.dev/learn/creating-a-react-app), MDN HTTP, React Thinking in React, Node introduction, PostgreSQL tutorial-ийг нээж системийн зураглал/орчны сонголтыг тулгав. Node 24/26 LTS жагсаалтад байна; суусан Node24.13.1 дээр M01 HTTP шалгалт ажилласан. Бүх dependency-г шинэчилсэн эсвэл бүх модулийг дахин ажиллуулсан гэж үзэхгүй.

Ажлын чиг хандлага ба дараагийн технологийн шинээр нээсэн анхдагч эх, хамрах хүрээ/хязгаар нь [CAREER_PATH](CAREER_PATH.md)-д байна. Тэр материалын практик сонголт, зар судлах тоо, цагийн хуваарь нь сургалтын зөвлөмж; Монголын цалин/эрэлтийн тоон судалгаа биш.

**Суралцагчийн хүсэлт:** хичээл бэлтгэж/заах бүрд интернэт эх ба жишээг нээж, системтэй ашиглана. ID бүрд яг хэрэглэсэн эхийн хэсэг, холбоос, шалгасан огноо, жишээг хэрхэн тохируулсан болон ажиллуулсан эсэхийг тэмдэглэнэ. [AI_TUTOR_GUIDE §4](AI_TUTOR_GUIDE.md#4-эх-сурвалж-үнэн-зөв-байдал)-ийн бэлтгэх дарааллыг дагана.

## Гол хэрэглэгдэхүүн

Нэг хичээлд **нэг үндсэн унших хэсэг**, хэрэгтэй бол 1–2 лавлах сонгоно. Бүх сайтын бүх материалыг зэрэг дуусгах шаардлагагүй. ID нь төлөвлөгөөний тухайн модультай холбогдоно.

| ID | Эх сурвалж, сонгож унших хэсэг | Хэрэглэх модуль, үүрэг |
|---|---|---|
| S01 | [MDN Curriculum — Core](https://developer.mozilla.org/en-US/curriculum/core/), [MDN Learn](https://developer.mozilla.org/en-US/docs/Learn_web_development) | D00, M01, M03. HTML утга, CSS layout, вебийн суурь, хүртээмж, Git-ийн хамрах хүрээг шалгах. Curriculum нь сэдвийн хүрээ; Learn нь тайлбар, дасгалын материал. |
| S02 | [MDN — Dynamic scripting with JavaScript](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting) | M02–M03. Variables/functions-оос objects, DOM, events, async хүртэл зөвхөн тухайн нэгжид хэрэгтэй хэсгийг сонгоно. |
| S03 | [MDN — Overview of HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview) | M01, M03, M06, M08. Browser/server, request/response, methods, status, headers-ийн суурь лавлагаа. |
| S04 | [Pro Git, 2-р хэвлэл](https://git-scm.com/book/en/v2) | M01: 1–2-р бүлгийн сонгосон хэсэг; M08, M12: 3, 5-р бүлэг. Commit, diff, branch, merge, remote, хамтын өөрчлөлт. Хуучин хэвлэлийн онтой ч онлайн эх нь засвар нэмэлттэй. |
| S05 | [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) | M04. The Basics, Everyday Types, Narrowing, Functions, Object Types, Modules; хэрэгтэй үед энгийн Generics. Handbook нь JavaScript-ийн суурийг орлохгүй. |
| S06 | [React — Thinking in React](https://react.dev/learn/thinking-in-react), [Creating a React App](https://react.dev/learn/creating-a-react-app) | M05, M08. Components, props/state, нэг чигийн өгөгдөл; цааш Learn дэх state, effects-ийн холбогдох тайлбарыг тухайн хичээл дээр нээнэ. React-ийн үндсийг сурахын тулд тусдаа client app сонгосон. |
| S07 | [Vite — Getting Started](https://vite.dev/guide/) | M02, M05, M11. Dev server/build гэсэн ялгаа, React/TypeScript төслийн эхлэл, build, env, static deployment-ийн холбогдох хэсэг. |
| S08 | [React Router — Declarative installation](https://reactrouter.com/start/declarative/installation) | M05, M08. Declarative mode-ийн installation, routing, navigating, URL values. Бусад mode-ийн API-тай хольж заахгүй. |
| S09 | [Node.js Learn — Introduction](https://nodejs.org/en/learn/getting-started/introduction-to-nodejs), [Node.js Releases](https://nodejs.org/en/about/previous-releases) | M06, M11. Browser/Node ялгаа, npm, environment variables, HTTP transaction, event loop, debugging. Releases нь дэмжигдсэн LTS сонгоход хэрэглэгдэнэ. |
| S10 | [Express — Installing](https://expressjs.com/en/starter/installing/) | M06, M09. Албан ёсны Guide дэх routing, middleware, error handling; Advanced topics дэх production security-г хичээл эхлэхэд нээж тулгана. Энэ өдөр v5.x баримт харагдсан; төсөл дээрх major хувилбартай тааруулна. |
| S11 | [PostgreSQL — Tutorial](https://www.postgresql.org/docs/current/tutorial.html), [Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html), [Explicit Locking](https://www.postgresql.org/docs/current/explicit-locking.html) | M07, M12. Table, query, join, aggregation, update/delete, foreign key, transaction; зэрэг хүсэлт, row lock, isolation/retry. Index/EXPLAIN, backup/restore-ийг тухайн дэмжигдсэн хувилбарын үндсэн гарын авлагаас нэмэлтээр шалгана. Tutorial ганцаараа бүх SQL-ийг хамрахгүй. |
| S12 | [node-postgres — Queries](https://node-postgres.com/features/queries) | M07–M08. SQL текст ба утгыг тусад нь дамжуулдаг parameterized query. Хэрэгтэй үед тэндээс Pooling, Transactions хэсэгт шилжинэ. Dynamic column/order утгыг зөвшөөрөгдсөн жагсаалтаар шалгахыг бас заана. |
| S13 | [W3C WAI — Tutorials](https://www.w3.org/WAI/tutorials/) | M01, M03, M05, M10, M12. Page structure, forms, images; keyboard, focus, label, алдааны тайлбарыг хэрэглэгчийн үйлдлээр шалгах. |
| S14 | [OWASP — Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) | M09. Нэвтрэх, нууц үг, буруу оролдлого, recovery-ийн эрсдэл, аюулгүй алдааны мэдээлэл. Бэлэн security library-г ашиглахдаа ч эдгээр шаардлагыг шалгана. |
| S15 | [OWASP — Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) | M09, M11. Cookie, session lifecycle, renewal/expiry, logout, Secure/HttpOnly/SameSite. HttpOnly нь XSS-ийг өөрөө арилгахгүй. |
| S16 | [OWASP — Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [CSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) | M09–M12. Өгөгдлийн эзэмшил, request бүрийн эрх; cookie-тэй хүсэлтийн CSRF хамгаалалт. SameSite эсвэл CORS-ийг дангаар нь эрхийн шалгалт гэж заахгүй. |
| S17 | [Vitest — Getting Started](https://vitest.dev/guide/) | M02-07-оос эхлэн. Writing tests, async, setup/teardown, mocks, coverage-ийг хэрэгтэй үед нэмнэ. Runner/build хэрэгслийн одоогийн нийцлийг шалгана. |
| S18 | [Testing Library — Guiding Principles](https://testing-library.com/docs/guiding-principles/) | M05, M10. Хэрэглэгч харж, ашиглах байдлаар component шалгах үндэс. Implementation detail-д хэт баригдсан тестээс зайлсхийх. |
| S19 | [Playwright — Best Practices](https://playwright.dev/docs/best-practices) | M03-06-гаас эхлэн, M10–M12. User-visible behavior, test isolation, locator, retrying assertions, trace. Critical урсгалыг жинхэнэ browser-оор шалгана. |
| S20 | [GitHub Actions — Understanding](https://docs.github.com/en/actions/get-started/understand-github-actions) | M10–M12. Workflow, job, runner, step; PR дээр lint/typecheck/test/build ажиллуулах дараалал. |
| S21 | [Docker — What is a container?](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/) | M11. Process, image/container, environment, өгөгдлийн volume гэсэн суурийг холбогдох Docs-оос дэлгэрүүлнэ. Container нь backup биш. |
| S25 | [Zod — Basic usage](https://zod.dev/basics), [schema API](https://zod.dev/api) | M04, M06, M08–M09. Runtime schema, safeParse/parse, inference, unknown талбарын бодлого. Материал бэлтгэхэд Zod4.6.7-г жишээ багцад бодитоор шалгасан; syntax-ийг хуучин major-тай холихгүй. |

## Сургалтын бүтэцтэй харьцуулсан эх

| ID | Эх сурвалж | Яг ямар зорилгоор хэрэглэсэн бэ? |
|---|---|---|
| S22 | [University of Helsinki — Full Stack Open, general info](https://fullstackopen.com/en/part0/general_info/), [хөтөлбөрийн нүүр](https://fullstackopen.com/en/) | React/Node болон томорч хөгждөг дасгалын бүтцийг харьцуулсан. Суурь програмчлал, веб, өгөгдлийн сан, Git шаарддаг тул шууд эхний курс болгосонгүй. M05–M11-д нийцэх хэсгийг нэмэлт дасгалд сонгож болно. |
| S23 | [The Odin Project — Full Stack JavaScript](https://www.theodinproject.com/paths/full-stack-javascript) | Суурь → JS → React → өгөгдлийн сан/Node, бие даасан төсөл гэсэн хамрах хүрээг тулгасан. Хоёр бүтэн хөтөлбөрийг давхар дуусгах шаардлага тавиагүй. |
| S24 | [IES/WWC — Organizing Instruction and Study to Improve Student Learning](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) | Зайтай давтах, хийсэн жишээ ба өөрийн бодлогыг ээлжлүүлэх, учрыг тайлбарлуулахыг сонгоход ашигласан. Эдгээр ерөнхий зөвлөмж нь Монгол хэлтэй насанд хүрсэн веб суралцагчид зориулсан энэ төлөвлөгөө бүхлээрээ туршигдсан гэсэн баталгаа биш. |

## Яагаад ийм эхүүд сонгосон бэ?

Техникийн үйлдэл, API, аюулгүй байдлыг тухайн технологийн албан ёсны баримт, MDN/W3C, OWASP-тай тулгана. Сургалтын дарааллыг MDN, Helsinki, Odin-ийн хамрах хүрээтэй харьцуулсан. Санамсаргүй блог, «хамгийн хурдан full-stack болох» сурталчилгаа, AI-ийн өөрийн хариултыг баримтын эцсийн эх гэж ашиглахгүй.

Хамгийн сүүлд нийтлэгдсэн байх нь дангаараа чанарын шалгуур биш. Git-ийн тогтвортой ойлголтын эх хуучин байж болно; framework-ийн суулгах команд харин хувилбартаа таарах ёстой.

## Хичээл гаргах үеийн шалгалт

1. Тухайн хичээлийн гол эхийг нээж, яг хэрэглэсэн хэсгийн нэр, URL, шалгасан огноог тэмдэглэнэ. Энэ жагсаалтын холбоос байгаагаар нь «одоо нээсэн» гэж бичихгүй.
2. Суулгалт, security тохиргоо, deprecated API, deployment-ийг заахын өмнө шинэ баримтыг дахин шалгана. Node-д дэмжигдсэн LTS, бусад dependency-д хоорондоо нийцэх тогтвортой хувилбар сонгож, бодит `package.json`/lockfile-д тэмдэглэнэ. `latest` гэсэн шошгыг хувилбарын баталгаа гэж үзэхгүй.
3. React-ийн албан ёсны эх нь шинэ аппад framework санал болгодог ч үндсийг сурахад from-scratch замыг зөвшөөрдөг. Энэ төлөвлөгөө browser–API–DB урсгалыг тус тусад нь ойлгуулахын тулд Vite + React + Express сонгосон. Энэ бол сургалтын шийдвэр. [React-ийн тайлбар](https://react.dev/learn/creating-a-react-app)
4. Хоёр эх зөрвөл scope, version, огноог харьцуулна. Баримттай зөв тайлбарыг сонгож, зөрөөг товч тэмдэглэнэ. Мэдэхгүй зүйлийг дүрэм болгон зохиохгүй.
5. AI интернэтэд нэвтрэх боломжгүй бол «энэ удаа шууд шалгаагүй» гэж хэлээд supplied source-оор тайлбарлана. Version-sensitive командыг шалгасан мэт үзүүлэхгүй; суралцагчийн өгсөн албан ёсны хэсгээр баталгаажуулна.
6. Кодыг ажиллуулсан бол орчин/команд/бодит гаралтыг, ажиллуулаагүй бол «хүлээгдэж буй үр дүн» гэж ялгана. Эх сурвалжийн холбоос нь кодын тестийг орлохгүй.
7. Нийтийн hosting сонгох үед үнэ, plan-ийн хязгаар, database persistence, backup, secret болон TLS дэмжлэгийг шинээр шалгана. Одоохондоо тодорхой үйлчилгээ эсвэл үнэгүй байх амлалт түгжээгүй.

