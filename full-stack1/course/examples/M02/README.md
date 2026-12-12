# M02 — JavaScript-ийн заасан жижиг жишээнүүд

Энэ хавтас нь хичээлийн worked examples. Суралцагчийн бие даасан checkpoint-ийн бэлэн шийдэл биш. Task-ийн үндсэн загвар `{ id, title, done }`; UI/HTTP/DB байхгүй.

M02-01–06-г dependency суулгахгүй Node v24.13.1-ээр ажиллуулж болно. Repo root-оос:

```powershell
node .\course\examples\M02\01-values.mjs
node .\course\examples\M02\02-functions.mjs
node .\course\examples\M02\03-references.mjs
node .\course\examples\M02\04-arrays.mjs
node .\course\examples\M02\05-errors.mjs
node .\course\examples\M02\06-collections.mjs
```

M02-07-ийн багцуудыг зөвхөн энэ хавтсанд суулгана:

```powershell
Set-Location .\course\examples\M02
npm.cmd ci --ignore-scripts --cache ./.npm-cache
npm.cmd run test:red
npm.cmd test
npm.cmd run lint
npm.cmd run format:check
npm.cmd run test:coverage
npm.cmd run smoke
```

`test:red` зориуд **1 failed, exit 1** өгнө: red/ дэх дутуу cleanTitle захын зайг арилгаагүй. Ердийн `test` нь src/ дэх ажилладаг хэрэгжүүлэлтийг шалгана. `05-debug-bug.mjs` ч зориуд TypeError шидэж nonzero exit өгдөг; M02-05-д debugger-ээр оношлох specimen. Эдгээрийг final working source гэж бүү ашигла.

Debugger-ийг root-оос `node inspect .\course\examples\M02\05-debug-bug.mjs` гэж нээгээд `debug>` prompt-д `cont`, `exec candidate.done`, `backtrace`, `.exit` хэрэглэ. Browser шаардахгүй.

2026-10-30-ны бодит шалгалт: Node 24.13.1 / npm 11.8.0, Vitest 5.0.5, ESLint 10.13.0, Prettier 3.9.10. `npm.cmd ci` lockfile-ийг өөрчлөөгүй. GREEN 11 tests / 2 files; lint, format:check, 6 demo smoke болон intentional bug smoke давсан. Локал суулгалтын npm audit snapshot нь 0 vulnerabilities гэж мэдээлсэн; энэ нь бүх security эрсдэлийн баталгаа биш.

Coverage-ийн хүрээ: **src/ доторх бүх 4 module**, statements 44/44, branches 27/27, functions 18/18, lines 39/39 (тус бүр 100%). Demo driver-ууд, зориуд эвдэрсэн red/fixture, test/config/dependency denominator-т орохгүй. Lint/format нь src/, test/, config-уудыг шалгана. Demo driver-уудыг node smoke-оор ажиллуулсан. Автомат тест нь unit түвшнийх; browser E2E, HTTP integration, суралцагчийн mastery-г батлаагүй.

Эх сурвалж, тайлбар, тусламжтай/бие даасан дасгал нь [M02 хичээлүүд](../../lessons/M02/M02-01.md)-д байна.
