# M05 React-ийн жижиг лаборатори

Эдгээр нь AI-ийн **заасан жишээ**. Бүтэн P2, M05 CHECKPOINT-ийн сонголтын feature, эсвэл суралцагчийн бие даасан ажил биш. Fixture/data нь зохиомол; API key, DB, account, public hosting шаардахгүй. Local state refresh эсвэл лабораториос гарахад дахин эхэлнэ.

## Суулгах ба ажиллуулах

Шалгасан орчин: Windows PowerShell, Node v24.13.1, npm11.8.0. Node24 major-д зориулсан багц. Root-оос:

```powershell
Set-Location -LiteralPath '.\course\examples\M05'
npm.cmd ci --cache .\.npm-cache
npm.cmd run dev
```

`http://127.0.0.1:5175` нээнэ. Terminal-д Ctrl+C зогсооно. Порт завгүй бол өмнө өөрийн эхлүүлсэн процессыг тэр terminal-д зогсооно; танихгүй процессыг хүчээр хаахгүй.

| URL | Нэгж ба гол файл |
|---|---|
| `/` | M05-01 · `PropsLab.tsx`, `types.ts` |
| `/snapshot` | M05-02 · `SnapshotLab.tsx` |
| `/form`, `/edit` | M05-03 · `TaskForm.tsx`, `FormLab.tsx` |
| `/shared` | M05-04 · `SharedLab.tsx` |
| `/fetch` | M05-05 · `FetchLab.tsx`, public fixtures, локал Vite fixture middleware |
| `/tasks?show=open`, `/tasks/1` | M05-06 · `RoutingLab.tsx`, App-ийн route/focus бүрхүүл |
| component test | M05-07 · `test/form.test.tsx`, `test/labs.test.tsx` |

`main.tsx`/`App.tsx` нь жишээ сонгох бэлэн бүрхүүл. Нэгж үзэхдээ тэр нэгжийн файлыг эхлээд унш; дараагийн бүх hook/router-ийг нэг дор заавал ойлгохгүй. Өөрийн дасгалд хуулсан helper-ээ эхтэй нь нэрлэ, суралцагч өөрөө бичсэн мэт бүртгэхгүй.

## Баталгаатай хувилбар

React/React DOM19.3.1, React Router8.5.1 **Declarative mode**, Vite8.3.5, plugin-react6.1.2, TypeScript6.0.3, Zod4.6.7, Vitest5.0.5, Testing Library React16.3.3/user-event14.6.8/jest-dom7.0.1, jsdom29.1.1. Бүх dependency exact version ба lockfile-тай. Registry-ийн latest jsdom30.1.3 нь Node24.15+ шаардсан тул шалгасан Node24.13.1-д нийцэх29.1.1 сонгосон. `latest` шошгыг дахин давтагдах хувилбар гэж үзэхгүй.

```powershell
npm.cmd run verify
npm.cmd run preview
```

Verify нь typecheck → component/runtime tests → production build. Preview нь build-ийг `http://127.0.0.1:4175` дээр локал шалгана; production server/нийтийн deployment биш. `/fixtures/tasks-slow.json` ба `tasks-error.json` нь Vite dev/preview middleware-ийн 700ms/500 сургалтын fixture; жирийн static хост дээр тэр middleware байхгүй. Алсын API гэж андуурахгүй.

## Бэлтгэх үеийн бодит шалгалт · 2026-10-30

- Form-ийн хоёр тест implementation гүйцэхээс өмнө **утгын RED** болсон: blank зай callback руу гарсан, valid title trim хийгдээгүй. Засварын дараа GREEN.
- `npm.cmd run verify`: typecheck, 2 файл дахь 13 тест, Vite production build PASS. Shared title1–80-ийн1/80/81 заагийн regression нэмсэн.
- Runtime тест нь add/edit/derived count, snapshot update, reducer immutability, shared state, loading/empty/error, HTTP/schema/duplicate-ID, abort signal ба stale-response ignore, route/query/detail/not-found-ийг хамарна.

- Байгаа Playwright1.58.2/Chromium-оор `node verify-browser.mjs 'C:/Users/sotgo/playwright/node_modules/playwright/index.mjs'` PASS: dev props/state/blank form/trim/add/shared summary, success/empty/500/schema error, удаан A→хурдан B race, 320/768/1280px no overflow, route focus/back/query/not-found; build preview direct `/tasks/1` ба refresh; page error 0. Энэ зам нь зохиогчийн орчин, үндсэн жишээнд Playwright суулгах шаардлагагүй. Өөр орчинд байгаа module-ийн замыг аргумент болгоно.
- `output/playwright/shared-320.png`, `shared-1280.png`-г нүдээр үзсэн: panel багтаж, нэг/хоёр багана болон унших текст тод харагдсан.

Хязгаар: browser-ийн жинхэнэ 200% zoom, screen-reader, public deployment/auth/DB-ийг энд шалгаагүй. Component тест нь эдгээрийн баталгаа биш. Coverage-ийн бүх хэмжээсийг энд хэмжсэн гэж мэдэгдээгүй; M10/P3-ийн шаардлагатай coverage-г тусад нь гүйцэтгэнэ. Эдгээр шалгалт суралцагчийн эзэмшлийн үнэлгээ биш.
