# C09 · React form, request state, browser тест

Энэ нь React/TypeScript-ийн хоёр жижиг урсгал. Search-ийн data нь `public/books.json` fixture; FastAPI/PostgreSQL/нэвтрэлттэй бүрэн W3 биш.
Root-оос `Set-Location learning/examples/C09` хийгээд **энэ хавтсанд** командуудыг ажиллуул.

Шинэ орчинд хадгалсан `package-lock.json`-оор `npm ci` хийнэ. 2026-11-07-нд энэ жишээний хуучин dependency junction-ийг тусад нь хадгалж, шинэ суулгалтын өөрийн `node_modules`-оор сольсон; хуучин M10-ийн package-ийг өөрчлөөгүй. Дараах script-үүдийг энэ хавтсанд ажиллуул:

```powershell
npm run dev
```

`http://127.0.0.1:8179` дээр нэр нэмэх form; `/#search` дээр loading/error/empty/үр дүнгийн урсгал бий. Server-ээ Ctrl+C-ээр зогсооно.
`package.json` нь хэрэглэсэн exact шууд dependency хувилбаруудтай; lockfile шинэ source-only орчинд install → npm ci → test/build/browser шалгалтаар батлагдсан. Бүх модулийн dependency-г суулгахгүй.
Анхны бэлтгэлд M10-ийн junction хэрэглэж байсан түүх бий. Одоогийн C09 түүнээс хамаарахгүй; Vite cache өөрийн `.vite-cache` дотор. Шинэ орчны тайлан [environment_checks.json](../../environment_checks.json)-д; хуучин хичээлийг үзсэн/тэнцсэнд тооцохгүй.

```powershell
npm run build
npm run test:coverage
npm run test:e2e
```

Build-д `tsc --noEmit` ба Vite build хоёулаа ажиллана. Browser binary байхгүй шинэ орчинд эхлээд `npx playwright install chromium` хий; бусад бүх browser-ийг суулгах шаардлагагүй.
E2E-ийн өмнө эхний terminal-д `npm run dev` асааж, 8179 дээр энэ жишээ нээгдсэнийг шалга. Хоёр дахь terminal-д мөн C09 хавтаснаас `npm run test:e2e` ажиллуул. Дуусахад эхний terminal-ийн өөрийн server-ийг Ctrl+C-ээр зогсооно. Энэ Windows QA-д Playwright-ийн автомат child-server teardown саатсан тул server-ийг тусдаа terminal-аар удирдах энгийн урсгал хэрэглэсэн; танихгүй process kill хийхгүй.

Бэлтгэлийн бодит үр дүн: typecheck/build pass; **14 component/app/entry тест**, **2 Chromium E2E pass**.
Coverage нь **бүх өөрийн `src/**/*.{ts,tsx}`**, үүнд `main.tsx`, `App.tsx` loader/routing орсон: line34/34, statement49/49, function18/18 буюу100%, branch23/24 буюу95.83%. Entry/loader-ийг нууж босго даваагүй; энэ жижиг fixture-ийн хэмжилт нь бүх W3 coverage биш.
Component тест fixture/controlled request ашиглана; actual browser нь хэрэглэгчийн гол үйлдлийг шалгасан. Бодит API/DB persistence, хоёр хэрэглэгчийн эрхийг энэ fixture батлаагүй.
Өөрийн W3-д холбоход C08 гэрээ, auth, хоёр хэрэглэгч, stale response, refresh-ийн дараах хадгалалтыг тусад нь шалга.

Хичээл: [C09-01](../../lessons/C09/C09-01.md), [C09-02](../../lessons/C09/C09-02.md), [C09-03](../../lessons/C09/C09-03.md).

## C09-04 — агуулгын нэмэлт гүүр

[Хичээл](../../lessons/C09/C09-04.md) · [Ажиллах шинэ жишээ](quality-bridge/README.md). URL, deep link, Back/Forward, filter ба user-change/late-response төлөв. Runtime/орчны шалгасан хүрээг тус жишээний README-ээс тулга.
