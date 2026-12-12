# 🗺️ Full-Stack Web Engineering — Суралцах төлөвлөгөө (ROADMAP)

Энэ бол backend-д жин өгсөн full-stack веб замын **дэлгэрэнгүй зураг** юм. Модуль бүрд суралцах зорилго, хичээлүүд, дадлага, шалгаж нотлох үр дүн орсон. Материалыг уншсан нь өөрөө чадварын баталгаа биш.

Прогрессоо [`README.md`](./README.md)-ийн эзэмшлийн gate-ийг давсны дараа `[ ]` → `[x]` болгож тэмдэглэ. Өмнөх туршлагатай бол README-ийн placement test-ээр fast-track сонгож болно; capstone-ийн quality gate бүх замд адил.

---

## 🧱 Курсын бүтцийн философи

Энэ курс **"доороос дээш" (bottom-up)** зарчмаар бүтсэн:

1. **Суурь хэл (JavaScript)** — бүх зүйл үүн дээр тогтоно.
2. **Backend (Node, API, Database)** — чиний хамгийн сул тал, тиймээс хамгийн гүнзгий хэсэг.
3. **Frontend (React)** — backend-ээ ойлгосны дараа холбож сурна.
4. **Чанар (TypeScript, Test, Deploy)** — алдааг эрт барих, үр дүнгээ нотлох дадал өгнө.
5. **Capstone** — бүгдийг нэг төсөлд нэгтгэж, хэмжигдэх gate-ээр шалгана.

> Чи MERN-д frontend (React)-ийг арай мэддэг ч backend талаа сул гэсэн. Тиймээс курс **backend-д онцгой жин тавьсан** (Модуль 03–07).

---

## 📍 Модуль 00 — Орчин ба суурь ойлголт
**Хавтас:** `00-setup-foundations`

**Зорилго:** Хичээлд орохын өмнө хэрэгцээт орчноо бэлдэж, "веб гэж юу вэ, хэрхэн ажилладаг вэ" гэдгийг тодорхой болгох.

**Хичээлүүд:**
- [ ] `01-how-the-web-works.md` — Интернэт, веб, client-server загвар, DNS, browser юу хийдэг
- [ ] `02-dev-environment.md` — VS Code, Node.js суулгах, өргөтгөлүүд, terminal
- [ ] `03-command-line.md` — Командын мөр (terminal) суурь командууд
- [ ] `04-git-github.md` — Хувилбар хяналт (version control), Git, GitHub
- [ ] `05-how-to-learn.md` — Хэрхэн үр дүнтэй суралцах, алдаа хайх (debug) сэтгэлгээ
- [ ] `06-html-css-accessibility.md` — Semantic HTML, form, CSS layout, responsive ба accessibility-ийн суурь

> **Windows:** [`02-dev-environment.md`](./00-setup-foundations/02-dev-environment.md) дээр Git/Git Bash-ийг суулгаад дараа нь [`03-command-line.md`](./00-setup-foundations/03-command-line.md) руу ор. Bash жишээг Git Bash дээр, эсвэл PowerShell-ийн ижил утгатай командаар хий; хоёр shell-ийн синтаксыг нэг команд дотор бүү холь.

**Төгсгөлд:** Орчноо бэлэн болгож, командын мөр болон Git-ийг чөлөөтэй ашиглаж, веб системийн ерөнхий зургийг толгойдоо зурж чадна.

---

## 📍 Модуль 01 — JavaScript-ийн бат суурь
**Хавтас:** `01-javascript-core`

**Зорилго:** Бүх stack-ийн үндэс болох JavaScript-ийг гүн ойлгох. "Ажилладаг код" биш "яагаад ажилладгийг" ойлгох.

**Хичээлүүд:**
- [ ] `01-variables-types.md` — Хувьсагч (var/let/const), өгөгдлийн төрлүүд, type coercion
- [ ] `02-operators-control-flow.md` — Операторууд, нөхцөл (if/switch), давталт (loops)
- [ ] `03-functions.md` — Функц, parameter/argument, scope, hoisting, closure
- [ ] `04-arrays-objects.md` — Массив ба объект, reference vs value
- [ ] `05-array-methods.md` — map, filter, reduce, find гэх мэт чухал методууд
- [ ] `06-es6-modern.md` — Destructuring, spread/rest, template literals, optional chaining
- [ ] `07-this-prototypes.md` — `this` гэж юу вэ, prototype, class
- [ ] `08-modules.md` — ES Modules (import/export), код хуваах
- [ ] `09-error-handling.md` — try/catch, алдааны төрлүүд
- [ ] `10-dom-events-browser.md` — DOM, event, form ба browser API-тай JavaScript-ээр ажиллах

**Дадлага:** Жижиг console дээр ажилладаг хэрэгслүүд (todo logic, тооцоолуур г.м).

**Төгсгөлд:** JavaScript-ийг найдвартай уншиж, бичиж, бусдын кодыг ойлгож чадна.

---

## 📍 Модуль 02 — Асинхрон JavaScript
**Хавтас:** `02-async-javascript`

**Зорилго:** Backend-ийн зүрх болох асинхрон ажиллагааг гүн ойлгох. Энэ бол ихэнх эхлэгчдийн төөрдөг газар.

**Хичээлүүд:**
- [ ] `01-sync-vs-async.md` — Синхрон ба асинхрон гэж юу вэ, яагаад хэрэгтэй вэ
- [ ] `02-event-loop.md` — Event loop, call stack, callback queue (ЧУХАЛ)
- [ ] `03-callbacks.md` — Callback функц, callback hell
- [ ] `04-promises.md` — Promise, .then/.catch, Promise.all
- [ ] `05-async-await.md` — async/await, орчин үеийн арга
- [ ] `06-fetch-api.md` — Сүлжээний хүсэлт (fetch), JSON боловсруулах

**Дадлага:** Олон нийтийн API-аас өгөгдөл татаж боловсруулах жижиг програм.

**Төгсгөлд:** Асинхрон кодыг итгэлтэйгээр бичиж, "яагаад энэ мөр эхэлж ажиллав?" гэдгийг тайлбарлаж чадна.

---

## 📍 Модуль 03 — Node.js ба npm
**Хавтас:** `03-nodejs-npm`

**Зорилго:** JavaScript-ийг сервер дээр ажиллуулах орчин болох Node.js-ийг ойлгох.

**Хичээлүүд:**
- [ ] `01-what-is-nodejs.md` — Node.js гэж юу вэ, browser-ээс юугаараа ялгаатай
- [ ] `02-modules-require.md` — CommonJS vs ES Modules, модулийн систем
- [ ] `03-npm-packages.md` — npm, package.json, dependencies, semantic versioning
- [ ] `04-core-modules.md` — fs, path, os, events гэх мэт суурь модулиуд
- [ ] `05-async-in-node.md` — Node дахь асинхрон, streams суурь
- [ ] `06-build-a-cli.md` — Жижиг командын мөрийн хэрэгсэл бүтээх (дадлага)

**Төгсгөлд:** Node орчинд итгэлтэй ажиллаж, npm-ээр сан удирдаж, серверийн логик бичиж эхлэх суурьтай болно.

---

## 📍 Модуль 04 — HTTP, REST API ба Express.js
**Хавтас:** `04-http-rest-express`

**Зорилго:** Backend-ийн гол ур чадвар — API зохиож бичих. Чиний хамгийн сул талыг бат болгоно.

**Хичээлүүд:**
- [ ] `01-http-protocol.md` — HTTP request/response, methods, status codes, headers
- [ ] `02-rest-principles.md` — REST гэж юу вэ, resource, цэвэр API дизайн
- [ ] `03-express-intro.md` — Express суулгах, эхний сервер, routing
- [ ] `04-middleware.md` — Middleware гэж юу вэ, request-ийн урсгал
- [ ] `05-crud-api.md` — Бүрэн CRUD API бүтээх
- [ ] `06-request-validation.md` — Орж ирэх өгөгдлийг шалгах (validation)
- [ ] `07-error-handling-api.md` — API дахь алдааны зохистой боловсруулалт
- [ ] `08-api-structure.md` — Төслийн бүтэц, controller/service/route салгах
- [ ] `09-rest-best-practices.md` — Pagination, filtering, versioning, баримтжуулалт

**Дадлага:** Бүрэн REST API (жишээ нь: тэмдэглэл/блог API) санах ойд хадгалж бүтээх.

**Төгсгөлд:** Цэвэрхэн, бүтэцтэй REST API-г бие даан зохиож бичиж чадна.

---

## 📍 Модуль 05 — Өгөгдлийн сан ба MongoDB
**Хавтас:** `05-databases-mongodb`

**Зорилго:** Өгөгдлийг байнга хадгалах. NoSQL философи, MongoDB, Mongoose-ийг гүн ойлгох.

**Хичээлүүд:**
- [ ] `01-database-fundamentals.md` — Өгөгдлийн сан гэж юу вэ, SQL vs NoSQL ерөнхий
- [ ] `02-mongodb-intro.md` — MongoDB, document model, суулгах/Atlas
- [ ] `03-crud-mongodb.md` — MongoDB дахь CRUD үйлдлүүд
- [ ] `04-mongoose-models.md` — Mongoose, schema, model, validation
- [ ] `05-relationships.md` — Баримтуудын хамаарал (embedding vs referencing)
- [ ] `06-queries-aggregation.md` — Нарийн query, aggregation pipeline
- [ ] `07-indexing-performance.md` — Index, гүйцэтгэл сайжруулах
- [ ] `08-connect-api-db.md` — API-аа MongoDB-тэй холбох (дадлага)

**Төгсгөлд:** MongoDB-д өгөгдөл загварчилж, найдвартай хадгалж, API-тайгаа холбож чадна.

---

## 📍 Модуль 06 — SQL ба PostgreSQL
**Хавтас:** `06-sql-postgresql`

**Зорилго:** Relational өгөгдлийн санг ойлгох. Жинхэнэ backend инженер SQL мэдэх ёстой. NoSQL-ээс юугаараа ялгаатай, хэзээ алийг сонгохоо мэдэх.

**Хичээлүүд:**
- [ ] `01-relational-model.md` — Хүснэгт, мөр, багана, түлхүүр (key), хамаарал
- [ ] `02-postgresql-setup.md` — PostgreSQL суулгах, psql, GUI хэрэгслүүд
- [ ] `03-sql-basics.md` — SELECT, INSERT, UPDATE, DELETE, WHERE
- [ ] `04-joins.md` — JOIN-ууд (inner/left/right), олон хүснэгт нэгтгэх
- [ ] `05-constraints-relations.md` — Primary/Foreign key, constraints, normalization
- [ ] `06-advanced-queries.md` — GROUP BY, aggregate, subquery, transaction
- [ ] `07-orm-prisma.md` — ORM гэж юу вэ, Prisma-аар Node-оос ажиллах
- [ ] `08-sql-vs-nosql.md` — Хэзээ SQL, хэзээ NoSQL сонгох (шийдвэрийн гарын авлага)

**Төгсгөлд:** SQL query бичиж, өгөгдлийг зөв загварчилж (normalize), Node-оос PostgreSQL-тэй ажиллаж чадна.

---

## 📍 Модуль 07 — Authentication ба аюулгүй байдал
**Хавтас:** `07-auth-security`

**Зорилго:** Хэрэглэгч нэвтрэх, эрх хязгаарлах, веб аппаа аюулгүй болгох.

**Хичээлүүд:**
- [ ] `01-auth-concepts.md` — Authentication vs Authorization, session vs token
- [ ] `02-password-hashing.md` — Нууц үг hash хийх (Argon2id; bcrypt fallback), яагаад plain хадгалж болохгүй
- [ ] `03-jwt.md` — JWT гэж юу вэ, хэрхэн ажилладаг
- [ ] `04-auth-implementation.md` — Бүртгэл/нэвтрэлтийг бүрэн хэрэгжүүлэх
- [ ] `05-protected-routes.md` — Хамгаалагдсан замууд, middleware-ээр эрх шалгах
- [ ] `06-web-security.md` — Нийтлэг халдлага: XSS, CSRF, SQL injection, CORS
- [ ] `07-security-best-practices.md` — Орчны хувьсагч (.env), secrets, аюулгүйн зөвлөмж

**Төгсгөлд:** Найдвартай нэвтрэлтийн систем бүтээж, нийтлэг аюулаас аппаа хамгаалж чадна.

---

## 📍 Модуль 08 — React frontend (гүнзгий)
**Хавтас:** `08-react-frontend`

**Зорилго:** React-ийн мэдлэгийг гүнзгийрүүлж, backend-тэйгээ зөв холбох.

**Хичээлүүд:**
- [ ] `01-react-fundamentals.md` — Component, JSX, props, render яаж ажилладаг
- [ ] `02-state-events.md` — useState, эвент, controlled forms
- [ ] `03-useeffect.md` — useEffect, lifecycle, side effects
- [ ] `04-hooks-deep.md` — useRef, useContext, useReducer, custom hooks
- [ ] `05-fetching-data.md` — API-аас өгөгдөл татах, loading/error төлөв
- [ ] `06-routing.md` — React Router, олон хуудас
- [ ] `07-state-management.md` — Context vs гадны сан (Zustand/Redux ерөнхий)
- [ ] `08-forms-validation.md` — Маягт, validation, UX
- [ ] `09-connect-frontend-backend.md` — Frontend + backend-ээ бүрэн холбох (дадлага)

**Төгсгөлд:** Цэгцтэй, дахин ашиглагдах React апп бүтээж, backend-тэйгээ бүрэн холбож чадна.

---

## 📍 Модуль 09 — TypeScript
**Хавтас:** `09-typescript`

**Зорилго:** JavaScript-ээс TypeScript руу шилжиж, том төсөлд найдвартай, type-safe код бичих.

**Хичээлүүд:**
- [ ] `01-why-typescript.md` — Яагаад TypeScript, ямар асуудал шийддэг вэ
- [ ] `02-basic-types.md` — Үндсэн төрлүүд, type annotation, inference
- [ ] `03-interfaces-types.md` — interface, type alias, union, intersection
- [ ] `04-functions-generics.md` — Функцийн төрөл, generics
- [ ] `05-ts-in-node.md` — Backend-д TypeScript (Express + TS)
- [ ] `06-ts-in-react.md` — React-д TypeScript (props, hooks төрөлжүүлэх)
- [ ] `07-migrate-js-to-ts.md` — Байгаа JS төслийг TS рүү аажмаар шилжүүлэх

**Төгсгөлд:** Backend болон frontend-ээ TypeScript дээр бичиж, төрлийн алдааг кодоо ажиллуулахаас өмнө барьж чадна.

---

## 📍 Модуль 10 — Тест, debug, deploy, DevOps
**Хавтас:** `10-testing-devops-deploy`

**Зорилго:** Кодоо системтэй debug хийж, unit/integration/E2E тест болон CI-аар шалгаад, deploy хийсний дараах ажиллагааг хэмжигдэх нотолгоогоор батлах.

**Хичээлүүд:**
- [ ] `01-debugging.md` — Debug хийх арга барил, VS Code debugger
- [ ] `02-testing-intro.md` — Тестийн төрлүүд (unit/integration/e2e)
- [ ] `03-unit-testing.md` — Jest/Vitest-ээр unit тест бичих
- [ ] `04-api-testing.md` — API тестлэх (supertest)
- [ ] `05-git-workflow.md` — Branch, PR, багаар ажиллах урсгал
- [ ] `06-environment-config.md` — Орчны тохиргоо, dev/prod ялгаа
- [ ] `07-deployment.md` — Deploy (Render/Railway/Vercel), DB hosting
- [ ] `08-ci-cd-basics.md` — CI/CD гэж юу вэ, GitHub Actions суурь
- [ ] `09-docker-intro.md` — Docker-ийн суурь ойлголт (заавал биш, нэмэлт)
- [ ] `10-playwright-e2e.md` — Playwright-аар чухал хэрэглэгчийн урсгалыг browser дээр автомат шалгах
- [ ] `11-production-readiness-observability.md` — Logs, request ID, health/readiness, graceful shutdown, migration/backup/rollback

**Шалгаж нотлох үр дүн:** lint, strict typecheck, unit/integration/Playwright E2E, coverage gate, build бүхий CI ажиллана. Deploy нь зөвхөн эхлэл: readiness, log/metrics, rollback ба restore-ийн бэлтгэлийг checklist болон туршилтаар батална.

---

## 📍 Модуль 11 — Capstone төсөл
**Хавтас:** `11-capstone-project`

**Зорилго:** Сурсан бүхнээ нэг бодит, дуусгасан full-stack төсөлд нэгтгэх. Энэ бол чиний portfolio-гийн гол бүтээл.

**Агуулга:**
- [ ] `01-project-overview.md` — Төслийн санаа, шаардлага, хамрах хүрээ
- [ ] `02-planning-design.md` — Өгөгдлийн загвар, API дизайн, wireframe
- [ ] `03-backend-build.md` — Backend-ийг алхам алхмаар бүтээх
- [ ] `04-frontend-build.md` — Frontend-ийг бүтээх
- [ ] `05-integration.md` — Холбож нэгтгэх, auth нэмэх
- [ ] `06-testing-polish.md` — Тестлэх, сайжруулах
- [ ] `07-deploy-document.md` — Deploy хийх, README/баримт бичих
- [ ] `08-next-steps.md` — Цаашид юу сурах, карьерын зөвлөмж

**Capstone quality gate:**

- [ ] Frontend ба backend strict TypeScript дээр typecheck алдаагүй
- [ ] Unit тестээр бизнес логик, validation-ийн happy/edge case-ийг шалгасан
- [ ] Integration тестээр API + test DB, auth/authorization-ийн зөв ба хориотой урсгалыг шалгасан
- [ ] Playwright E2E-ээр нэвтрэх, гол CRUD урсгал, validation/unauthorized урсгалыг шалгасан
- [ ] Line, function, branch, statement coverage тус бүр 80%-аас багагүй
- [ ] CI дээр lint → typecheck → test:coverage → build → E2E дараалал pass
- [ ] Deploy дараах smoke test, health/readiness, log, rollback ба restore төлөвлөгөөг баримтжуулсан

**Төгсгөлд:** Дээрх gate-ийг давсан, deploy хийгдсэн full-stack төслөөр чадвараа нотолно. Энэ нь бүх production эрсдэлийг бүрэн шийдсэн гэсэн амлалт биш; бодит ачаалал, security review, monitoring-ийг орчин тус бүрд дахин шалгана.

---

# 🔬 Нэмэлт гүнзгий модулиуд (12–14)

> Эдгээр нь гол курс (00–11)-ийн дараах нэмэлт модулиуд. Module 12 ба 13 хоорондоо хамааралгүй боловч доорх prerequisite-ээ тус тус шаарддаг. Module 14-ийг гол курсийн API, database, deploy-ийн суурийн дараа үз; Module 12 нь нэмэлт жишээ болохоос заавал prerequisite биш.

## 📍 Модуль 12 — WebSockets ба Real-time
**Хавтас:** `12-websockets-realtime`

**Зорилго:** HTTP-ийн хязгаараас давж, сервер хэрэглэгч рүү шууд мэдээлэл түлхэх (real-time) технологийг ойлгох. Чат, мэдэгдэл, амьд хяналт бүтээх.

**Хичээлүүд:** what-is-realtime, websocket-protocol, socketio-intro, socketio-client, rooms-namespaces, auth-websockets, build-chat-app, scaling-production (8 хичээл).

**Урьдчилсан нөхцөл:** Module 03, 04, 07, 08.

**Төгсгөлд:** Socket.IO-гоор real-time аппын үндсэн урсгал бүтээж, auth, delivery, scale-ийн trade-off-ийг тайлбарлаж чадна. Production scale-ийг бодит load/monitoring тестээр тусад нь нотолно.

---

## 📍 Модуль 13 — GraphQL
**Хавтас:** `13-graphql`

**Зорилго:** REST API-ийн өөр хувилбар болох GraphQL-ийг ойлгож, client өгөгдлийг яг зааж авах query хэлийг эзэмших. REST vs GraphQL сонголт.

**Хичээлүүд:** what-is-graphql, schema-types, apollo-server, resolvers-data, apollo-client-react, advanced-graphql (6 хичээл).

**Урьдчилсан нөхцөл:** Module 04, 05/06, 08.

**Төгсгөлд:** Apollo-гоор full-stack GraphQL апп бүтээж, REST vs GraphQL-ийг ухамсартай сонгож чадна.

---

## 📍 Модуль 14 — System Design
**Хавтас:** `14-system-design`

**Зорилго:** Жижиг апп-аас сая сая хэрэглэгчтэй систем хүртэл хэрхэн зохиохыг ойлгох. Масштаб, найдвар, trade-off сэтгэлгээ. Ярилцлагын чухал сэдэв.

**Хичээлүүд:** what-is-system-design, scalability, caching, database-scaling, async-queues, api-design-microservices, case-studies (7 хичээл).

**Урьдчилсан нөхцөл:** Гол курс (ялангуяа Module 04, 05/06, 07, 10). Module 12 тустай боловч заавал биш.

**Төгсгөлд:** Том системийг trade-off-оор сэтгэж масштаблах, бодит системийн дизайныг зохиож чадна.

---

## 🏁 Гол болон нэмэлт замын дараа

Module 12–14 нь энэ roadmap-д аль хэдийн багтсан. Тэдгээрийг дахин “дараа сурах” жагсаалтад давтахын оронд дараах тусгай чиглэлээс зорилгодоо тохируулж сонго:

- Advanced frontend: accessibility audit, performance, design system, SSR/framework
- Distributed systems: Redis, message queue, consistency, resilience, microservices
- Application security: threat modeling, secure code review, incident response
- Platform engineering: Kubernetes, Infrastructure as Code, SRE/observability
- Database engineering: query planning, replication, backup/restore, data migration

VM, container, Kubernetes, cloud-ийн системтэй замыг [`virtual-systems-services/README.md`](./virtual-systems-services/README.md)-ээс үргэлжлүүлж болно. Карьер болон төслийн дараагийн алхмыг `11-capstone-project/08-next-steps.md`-тэй хамт хэрэглэ.

---

> **Хувилбарын тэмдэглэл:** Runtime, library, cloud provider-ийн зааврыг хэрэглэхдээ [`README.md`](./README.md)-ийн active-LTS болон version policy-г дагаж, албан ёсны docs-оор шинэчлэлийг нягтал.
