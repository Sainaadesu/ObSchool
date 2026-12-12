# M08 — React → API → PostgreSQL жижиг унших жишээ

Энэ нь **зөвхөн уншдаг локал worked example**, P2-ийн бүрэн шийдэл биш. Хэрэглэгч нэвтрэх боломжгүй; серверийн fixed owner1 нь dummy fixture сонгож буй болохоос authorization биш. Нийтэд гаргах бүтээгдэхүүн болгох бол M09-ийн session/permission болон M11-ийн production тохиргоо шаардлагатай.

## Өмнө нь бэлтгэх

M07-ийн тусгаарласан кластер, migrations, seed хэрэгтэй. Үндсэн системийн 5432 портын санг ашиглахгүй. M07 README/setup зааврыг дагаж course-only 55437 кластер ажиллуулна. Түүний schema-д users/projects/tasks, owner1-ийн 3 task байна. Энэ жишээ зөвхөн тэдгээрийг SELECT хийнэ; schema өөрчлөхгүй.

Бодит шалгалтын орчин: Node24.13.1, PostgreSQL18.6, React19.3.1, Vite8.3.5, TS6.0.3, Express5.3.0, pg8.16.3. Dependency бүх хувилбар package-lock-д тогтоосон.

## Хоёр terminal

PowerShell terminal 1, M08 хавтсанд:

```powershell
npm.cmd ci --cache .\.npm-cache
$env:M08_DATABASE_URL = 'postgresql://course_student@127.0.0.1:55437/fullstack_course'
npm.cmd run api
```

Энэ URL нь тусгаарласан demo cluster-ийн нууц биш dummy холбоо; жинхэнэ серверийн credentials биш. API зөвхөн loopback хаягт асна, тохирсон localhost fixture-ээс өөр target авбал татгалзана.

Terminal 2, мөн M08 хавтсанд:

```powershell
npm.cmd run dev
```

`http://127.0.0.1:4180/`-ийг нээ. Browser `/api/tasks` гэж өөрийн origin руу хүсэлт илгээнэ; dev server нь4188 API руу proxy хийнэ. Proxy нь production reverse proxy эсвэл authorization биш.

## Шалгалтууд

```powershell
$env:M08_DATABASE_URL = 'postgresql://course_student@127.0.0.1:55437/fullstack_course'
npm.cmd run verify
npm.cmd run test:browser
```

Verify: typecheck, HTTP/жинхэнэSQL/rollback/TEMPmigration, URL state болон no-network guard-ийн нийт9 test, build. TEMP migration нь зөвхөн тухайн connection-ийн түр хүснэгтэд үйлчлээд rollback хийдэг; үндсэн schema өөрчлөгдөхгүй. Browser check өөрөө түр API/Vite серверүүд үүсгээд дуусахад хаана; M07-ийн DB-г зогсоохгүй. Local Chromium суусан байх хэрэгтэй; бэлтгэсэн орчинд Playwright1.58.2-ийн Chromium ажилласан. Browser хараахан суугаагүй өөр орчинд `npx.cmd playwright install chromium` командыг энэ хавтсанд ажиллуулж болно.

DB асаалгүй URL зан төлөвийг тусад нь шалгах бол:

```powershell
npm.cmd run test:url
npm.cmd run test:browser:url
```

Эхнийх нь actual response limit-ээр offset бодох, search/paging үед q/done/sort/limit хадгалах, эх params өөрчлөгдөхгүйг шалгана. Хоёр дахь нь жинхэнэ Chromium→React→proxy→HTTP/schema, харин repository нь дөрвөн зохиомол Task-тай controlled fixture: SQL/DB-ийн баталгаа биш. Limit1 дээр Next/Өмнөх/browser Back–Forward, filter/sort хадгалсан хайлтыг шалгана. Анхны functional RED нь offset1/limit1 хүлээхэд offset2/limit2 гарсан, мөн search дээр done/sort алга болсон; зассаны дараа GREEN. Эхлэх UI default2 хэвээр; дараагийн алхмыг response pagination.limit-ээс авна.

Шинэ URL helper-ийн тусгай coverage шалгалт, энэ хавтсанд:

```powershell
node --test --experimental-test-coverage --test-coverage-include=src/query-state.ts --test-coverage-lines=80 --test-coverage-branches=80 --test-coverage-functions=80 test/query-state.test.mjs
```

2026-10-30, Node24.13.1: 3 тест PASS; `src/query-state.ts`-ийн line/branch/function тус бүр 100%. Энэ нь зөвхөн хоёр pure function-ийн хэмжилт; React UI, API эсвэл бүтэн P2-ийн нийт coverage биш. Node-ийн энэ тайлан statement metric гаргаагүй. URL-ийн хуулбар дээр `set` хийх зан төлөвийг [MDN URLSearchParams.set](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams/set)-тэй мөн тулгасан.

DB guard нь зөвхөн URL-ийн харагдах host-ийг шалгаад raw URL-ээ pg-д өгдөггүй: query/hash/password-ийг татгалзаад fixed host/port/user/database/options-ийг шинээр байгуулна. Нэмэлт URL parameters болон PG* environment-аар target/search_path солих оролдлогыг network холболт хийхгүй regression test-ээр хаасан. Энэ тусгаарлалт нь localhost trust тохиргоог production-д хэрэглэх зөвшөөрөл биш.

Бодитоор шалгасан: payload envelope/pagination, id sort, invalid query, parameterized SQL-д injection мэт текст, offset төгсгөлөөс хэтэрсэн үед ч зөв total; safe500; React loading→data, хуудаслалт, refresh/back URL, empty, HTTP500, schema error. Browser шалгалт эхлээд race-тай immediate count assertion-оос унасан; final тест web-first `toHaveCount` ашигладаг. Тестийн алдаа байсан; бүтээгдэхүүний output-ийг өөрчилж нуусангүй.

Анхны HTTP RED: route дутуу үед200 хүлээхэд404,500 хүлээхэд404 гарсан. Implementation хийсний дараа2тест ногоон болсон. Шинэ feature нэмэхдээ ийм утгатай RED→GREEN→refactor мөр хадгална.

Хязгаар: write CRUD, auth, олон хэрэглэгчийн production эрх, live HTTPS deploy энэ demo-д хэрэгжүүлээгүй. Суралцагч тэдгээрийг P2-д бие даан нэмнэ. Хичээлүүдэд заах код ба бие даах ажлын шийдлийг ялгасан.
