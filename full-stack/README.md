> **Хуучин веб замын лавлах.** Нийт ур чадварын одоогийн төлөвлөгөө [root ROADMAP](../ROADMAP.md), AI-ийн заавар [AI_GUIDE](../AI_GUIDE.md), ахицын үндсэн бүртгэл [root PROGRESS](../PROGRESS.md). Доорх full-stack хүрээ, дараалал, хуучин prompt нь нийт сургалтын үндсэн замыг тогтоохгүй. Энэ файлд хадгалсан өмнөх нотолгоог шинэ ахиц гэж тооцохгүй. ZIP нь хуучин snapshot; шинэчлэхгүй.

**2026-11-12 — агуулга ба хуваарь:** [Агуулгаас эхлэх дүрэм](../learning/course-quality-review/CONTENT_FIRST_POLICY.md) энэ төлөвлөгөөний бүх нэгжид үйлчилнэ. Доорх цаг, суулт, нийт нэгжийн тоо нь анхны баримжаа. Тайлбар, дадлага, давтлага, төсөл, зайлшгүй шалгуур түүнд багтахгүй бол шаардлагатай хугацаа, нэгжийг нэмнэ. Сэдвийн хүрээг зорилтот чадвар, хэрэглэх нөхцөлөөр тогтооно; долоо хоногийн 10 цаг нь зөвхөн хуанлийн хуваарь. Үүнийг суралцагчийн үзсэн цаг, баталсан чадвар гэж бүртгэхгүй.

# Full-Stack Web Engineering — Хичээлийн материал

> Зорилго: MERN stack-аар жижиг веб хийж үзсэн түвшнээс эхлээд, веб аппын frontend, backend, өгөгдлийн сан, аюулгүй байдал, тест ба deploy-ийн **бат суурийг** дарааллаар эзэмших.

Энэ нь backend-д арай илүү жин өгсөн, Монгол тайлбартай **суралцах зам** юм. Хичээл уншиж дуусгах нь дангаараа инженер болсны нотолгоо биш: жишээг өөрөө ажиллуулж, дасгалаа хийж, тест болон доорх эзэмшлийн шалгуураар үр дүнгээ батална.

---

## 📚 Энэ курс хэнд зориулагдсан бэ?

Чи дараах байдалд байгаа бол энэ курс яг тохирно:

- MERN stack-аар (MongoDB, Express, React, Node) жижиг веб хийж үзсэн
- Гэхдээ **API, өгөгдлийн сан (database), backend**-ийн талаар гүн ойлголтгүй гэж өөрийгөө дүгнэдэг
- Зүгээр л "ажиллаж байгаа" код биш, **яагаад ажилладгийг ойлгож** бичихийг хүсдэг
- Ажлын байранд тэнцэх, бат бөх суурьтай инженер болохыг зорьдог

## 🧭 Хамрах хүрээ ба хоёр сургалтын зам

Энэ repository хоёр хоорондоо холбоотой боловч тусдаа зорилготой замтай:

| Зам | Хэнд, юунд зориулагдсан | Дараалал |
|---|---|---|
| **A. Full-stack веб** | Веб аппыг зохиох, кодлох, тестлэх, deploy хийх | Module 00–11; дараа нь prerequisite-ээ хангасан Module 12–14 |
| **B. Virtual systems & cloud** | VM, container, Kubernetes, cloud infrastructure-ийн их сургуулийн суурь | [`virtual-systems-services`](./virtual-systems-services/README.md) доторх Module 00–08 |

Зам B нь Зам A-г орлохгүй. Харин Зам A-ийн Node, deploy, Docker ойлголтыг infrastructure талаас нь гүнзгийрүүлнэ. Full-stack замын HTML/CSS/accessibility хэсэг нь суурь түвшнийх; visual design, animation, design system-ийн бүрэн курс биш. Cloud provider, library, үнэ болон UI нь хугацааны явцад өөрчлөгдөх тул хувилбарын бодлогыг доор заавал дагана.

---

## 🎯 Веб замын төгсгөлд юуг нотолж чадах вэ?

Module 00–11-ийн дасгал болон capstone-ийн чанарын шалгуурыг давсан үед дараах чадвараа төслөөрөө нотолж чадна:

1. HTTP протокол, REST API хэрхэн ажилладгийг гүн ойлгож, цэвэрхэн API зохиож бичих
2. SQL (PostgreSQL) **ба** NoSQL (MongoDB) хоёуланг ойлгож, аль нь хэзээ тохирохыг шийдэх
3. Хэрэглэгчийн нэвтрэлт (authentication), эрхийн хяналт (authorization), аюулгүй байдлыг зөв хэрэгжүүлэх
4. React-аар орчин үеийн, цэгцтэй frontend бүтээх
5. JavaScript-ээс TypeScript руу шилжиж, type-safe код бичих
6. Кодоо debug хийж, unit/integration/E2E тестээр шалгаад, CI-аар баталгаажуулах
7. Эдгээрийг нэгтгэсэн full-stack төслийг deploy хийж, ажиллаж буйг нь хэмжигдэх нотолгоогоор шалгах

---

## 🗂️ Модулиудын бүтэц

Хичээлүүд **дугаарласан хавтсаар** дараалан байрласан. Эхнээс нь дарааллаар нь дагаж яваарай:

| # | Модуль | Гол сэдэв |
|---|--------|-----------|
| 00 | [`00-setup-foundations`](./00-setup-foundations/README.md) | Орчин, Git, terminal, веб, HTML/CSS/accessibility-ийн суурь |
| 01 | [`01-javascript-core`](./01-javascript-core/README.md) | JavaScript, DOM, browser event-ийн бат суурь |
| 02 | [`02-async-javascript`](./02-async-javascript/README.md) | Асинхрон ертөнц: callback, promise, async/await |
| 03 | [`03-nodejs-npm`](./03-nodejs-npm/README.md) | Node.js, серверийн орчин, npm экосистем |
| 04 | [`04-http-rest-express`](./04-http-rest-express/README.md) | HTTP, REST API онол + Express.js практик |
| 05 | [`05-databases-mongodb`](./05-databases-mongodb/README.md) | Өгөгдлийн сангийн онол + MongoDB (NoSQL) |
| 06 | [`06-sql-postgresql`](./06-sql-postgresql/README.md) | SQL хэл ба PostgreSQL (relational DB) |
| 07 | [`07-auth-security`](./07-auth-security/README.md) | Нэвтрэлт, JWT, аюулгүй байдал |
| 08 | [`08-react-frontend`](./08-react-frontend/README.md) | React гүнзгий, орчин үеийн frontend |
| 09 | [`09-typescript`](./09-typescript/README.md) | TypeScript (JS→TS шилжилт) |
| 10 | [`10-testing-devops-deploy`](./10-testing-devops-deploy/README.md) | Unit/integration/E2E тест, CI, deploy, production readiness |
| 11 | [`11-capstone-project`](./11-capstone-project/README.md) | Бүгдийг нэгтгэсэн эцсийн төсөл |
| 12 | [`12-websockets-realtime`](./12-websockets-realtime/README.md) | Real-time, WebSockets, Socket.IO (нэмэлт гүнзгий) |
| 13 | [`13-graphql`](./13-graphql/README.md) | GraphQL, Apollo (нэмэлт гүнзгий) |
| 14 | [`14-system-design`](./14-system-design/README.md) | System design, масштаб, архитектур (нэмэлт гүнзгий) |

> Дэлгэрэнгүй төлөвлөгөөг [`ROADMAP.md`](./ROADMAP.md) дотроос үзнэ үү.

> **Тэмдэглэл:** Module 12 ба 13-ыг гол курсын дараа өөрсдийн prerequisite-ээр үзэж болно. Module 14 нь гол курсийн архитектур, deploy-ийн суурийг шаарддаг; Module 12 нь тустай боловч заавал биш. Яг dependency-г [`ROADMAP.md`](./ROADMAP.md)-д тэмдэглэсэн.

---

## 🧪 Эхлэх түвшнээ сонгох

### Стандарт зам — эргэлзэж байвал үүнийг сонго

Module 00-оос дарааллаар яв. Өмнөх мэдлэг цоорхой бол дараагийн модуль дээр алдаа нь томордог.

### Fast-track — мэддэгээ нотлоод алгас

Дараах жижиг шалгалтыг ном харалгүй хий:

1. Git branch үүсгэж, жижиг өөрчлөлт commit хийгээд `diff` болон `restore`-оор тайлбарлаж чаддаг.
2. `async/await`, event loop, `fetch`-ийн non-2xx хариуг зөв боловсруулах жижиг жишээ бичдэг.
3. Input validation, төвлөрсөн error handling бүхий CRUD API хийдэг.
4. Нэг MongoDB эсвэл PostgreSQL schema-г зөв загварчилж, query бичдэг.
5. Authentication ба authorization-ийн ялгааг код болон negative test-ээр харуулдаг.
6. React form, loading/error/empty state бүхий API дэлгэц бүтээдэг.
7. Нэг unit болон нэг API integration test бичиж, зориуд RED болгосны дараа GREEN болгодог.

0–1 зүйл дээр гацвал тухайн module-ийн дасгал руу шууд орж нөх. 2 буюу түүнээс олон зүйл дээр гацвал Module 00-оос стандарт замаар яв. Алгассан module ч capstone-ийн чанарын gate-ээс чөлөөлөгдөхгүй.

---

## 🧭 Хэрхэн ашиглах вэ?

Хичээл бүрд энэ давталтыг ашигла:

1. **Зорилгоо унш.** Өмнөх prerequisite ойлголтоо 2–3 өгүүлбэрээр санаж бич.
2. **Таамагла.** Кодыг ажиллуулахаасаа өмнө output эсвэл алдааг таа.
3. **Өөрөө хий.** Жишээг гараар бич; copy/paste хийсэн бол дараа нь харахгүйгээр дахин бүтээ.
4. **RED → GREEN → REFACTOR.** Шинэ behavior-д эхлээд бүтэлгүй тест, дараа нь хамгийн бага хэрэгжүүлэлт, эцэст нь цэгцлэлт хий.
5. **Алдааны тэмдэглэл хөтөл.** Шинж тэмдэг, root cause, засвар, дахин гарахаас хамгаалах тестээ тэмдэглэ.
6. **Эзэмшлээ шалга.** Доорх gate-ийг давсны дараа л `[x]` болго.

Нэр томьёо мартвал [`GLOSSARY.md`](./GLOSSARY.md)-ээс хар.

## ✅ Эзэмшлийн ба verification gate

Хичээл эсвэл module-ийг зөвхөн уншсан бол дууссан гэж тэмдэглэхгүй. Чи:

- ойлголтыг жишээтэйгээр өөрийн үгээр тайлбарлах;
- гол дасгалыг эхнээс нь харахгүйгээр дахин хийх;
- happy path болон дор хаяж нэг алдаа/хориотой урсгалыг тестлэх;
- тестээ эхлээд зориуд fail болгож, шалгалт үнэхээр ажиллаж байгааг харах;
- lint, typecheck, test, build-ийн тухайн module-д хамаарах командыг алдаагүй ажиллуулах;
- юу ажиллаагүй, яагаад, хэрхэн зассанаа товч тэмдэглэх

чадсан үед `[x]` болгоно. Capstone-ийн minimum gate нь strict TypeScript, unit + integration + Playwright E2E, нийт coverage-ийн line/function/branch/statement бүр **80%-аас багагүй**, амжилттай CI болон deploy дараах smoke check байна.

## 🪟 Windows, terminal ба Git Bash

- Windows хэрэглэгч Module 00-ийн [`02-dev-environment.md`](./00-setup-foundations/02-dev-environment.md) дээр Git-ийг суулгахдаа **Git Bash**-ийг хамт суулгана. Тэгээд [`03-command-line.md`](./00-setup-foundations/03-command-line.md)-ийн Bash жишээг Git Bash дээр, эсвэл PowerShell-ийн ижил утгатай командаар хийж болно.
- PowerShell ашиглаж байгаа бол тухайн shell-ийн path болон environment-variable синтаксыг хэрэглэ; Bash ба PowerShell синтаксыг нэг команд дотор бүү холь.
- Команд аль shell-д зориулагдсаныг мэдэхгүй бол эхлээд `node --version`, `npm --version`, `git --version`-ээр орчноо шалга.

## 📌 Хувилбарын бодлого

Энэ repository-ийн **2026-08-01-нд шалгасан major baseline**: Node 24 LTS, Express 5, Mongoose 9, Zod 4, Prisma 7, Apollo Client 4, `actions/checkout@v6`, `actions/setup-node@v6`.

- Шинэ төсөлд Node-ийн тухайн үеийн **active LTS**-ийг албан ёсны release page-ээс шалгаж, `.node-version` эсвэл түүнтэй адил файлд тогтооно.
- Dependency-ийн major хувилбарыг lesson-тэй тааруулж, lockfile-аа commit хийнэ; сургалтын тогтвортой төсөлд сохроор `@latest` бүү ашигла.
- Provider UI, free tier, command өөрчлөгдөж болох тул lesson-ийн санааг албан ёсны одоогийн docs-той тулгана.
- Major upgrade хийхдээ migration guide уншиж, test suite болон build-ээ бүтнээр ажиллуулна.

---

## 📐 Хичээлийн нэр томьёоны зарчим

- **Тайлбар** — Монгол хэл дээр, ойлгомжтой.
- **Код, командууд, файлын нэр** — Англи хэл дээр (олон улсын стандарт, бодит ажилд яг ингэж бичдэг).
- **Техник нэр томьёо** — эхлээд Монголоор тайлбарлаад, англи нэрийг хажууд нь хаалтанд бичнэ. Жишээ: "хувьсагч (variable)".

---

## 📍 Прогресс хянах

`ROADMAP.md` доторх `[ ]` → `[x]` тэмдэглэгээг дээрх verification gate-ийн нотолгоотой хамт бөглө. Checkbox нь “уншсан” бус, “хийж шалгасан” гэсэн утгатай.

Материалын repository-wide бүтэц, relative link болон сонгосон unsafe/outdated pattern-уудыг шалгахдаа root хавтсаас:

```bash
node scripts/validate-curriculum.mjs
```

ажиллуул. Энэ validator pass болсон нь Markdown-ийн бүтэц, холбоос, өөрт нь бүртгэсэн pattern-уудыг шалгасан гэсэн үг; code fence бүрийг compile/run хийсэн эсвэл бүх техникийн тайлбарыг баталсан гэсэн үг биш. Runnable жишээг тус бүрийн install, test, typecheck, build командаар давхар батална.

Амжилт хүсье! 🚀


## 2026-11-12 — агуулгын аудитын нарийн засвар

WEB01/02/05/12/13-ийн falsy BigInt, fetch empty/error, index selectivity, reconnect/replay, GraphQL operation/transport/caching тайлбарыг эхэд нь засаж review хийсэн. [Яг өөрчлөлт ба шалгасан хүрээ](../learning/course-quality-review/implementation/web-fixes.md). MongoDB/Socket.IO/GraphQL/CDN бүх runtime ажилласан гэж үзэхгүй; хуучин ID/эх замыг хадгалсан.
