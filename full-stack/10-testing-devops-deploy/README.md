# Модуль 10 — Тест, debug, deploy, DevOps

> Кодыг бичих нэг хэрэг, түүнийг **шалгаж нотлох**, алдаа гарахад **оношлох ба сэргээх** өөр хэрэг. Энэ модуль production readiness-ийн суурь дадлыг өгнө; нэг модуль дууссанаар бүх production эрсдэл автоматаар шийдэгдэхгүй.

## Яагаад энэ модуль чухал вэ?

Сурагч ихэвчлэн код бичиж сурдаг ч түүнийг **тестлэх, deploy хийх, ажиглах, асуудлаас сэргээх** аргыг орхидог. Бодит ажилд:

- Шинэ behavior-ийг RED → GREEN → REFACTOR мөчлөгөөр шалгана.
- Unit, integration, E2E тест өөр өөр эрсдэлийг барина.
- Deploy хийсний дараа health, log, metric, smoke test-ээр ажиллагааг батална.
- Багаар Git workflow, CI gate, rollback төлөвлөгөөтэй ажиллана.

Энэ модуль эдгээр дадлыг нэг урсгал болгоно. Хичээлийн жишээг capstone дээрээ хэрэгжүүлж, доорх gate-ээр нотолно.

## Хичээлүүд (дарааллаар)

| # | Файл | Сэдэв |
|---|------|-------|
| 01 | [`01-debugging.md`](./01-debugging.md) | Debug хийх арга барил |
| 02 | [`02-testing-intro.md`](./02-testing-intro.md) | Тестийн төрлүүд, философи |
| 03 | [`03-unit-testing.md`](./03-unit-testing.md) | Unit тест (Vitest/Jest) |
| 04 | [`04-api-testing.md`](./04-api-testing.md) | API тестлэх (supertest) |
| 05 | [`05-git-workflow.md`](./05-git-workflow.md) | Git workflow, баг, PR |
| 06 | [`06-environment-config.md`](./06-environment-config.md) | Орчны тохиргоо (dev/prod) |
| 07 | [`07-deployment.md`](./07-deployment.md) | Deploy хийх (frontend, backend, DB) |
| 08 | [`08-ci-cd-basics.md`](./08-ci-cd-basics.md) | CI/CD, GitHub Actions |
| 09 | [`09-docker-intro.md`](./09-docker-intro.md) | Docker суурь (нэмэлт) |
| 10 | [`10-playwright-e2e.md`](./10-playwright-e2e.md) | Playwright browser E2E, artifact ба тогтвортой test data |
| 11 | [`11-production-readiness-observability.md`](./11-production-readiness-observability.md) | Logs, health/readiness, shutdown, migration, backup, rollback |

## Энэ модулийг дуусгахад чи

- Системтэйгээр debug хийж, root cause болон regression test үлдээнэ
- TypeScript коддоо unit ба API integration тест бичнэ
- Playwright-аар critical user flow болон хориотой урсгалыг шалгана
- Багаар ажиллах Git урсгалыг мэднэ
- CI дээр lint, typecheck, coverage, build, E2E gate ажиллуулна
- Апп deploy хийж, readiness, log, smoke test-ээр шалгана
- Graceful shutdown, migration, backup/restore, rollback-ийн rehearsal хийнэ
- Docker-ийн суурь ойлголттой болно

## Capstone-д тавих minimum quality gate

- Frontend ба backend нь strict TypeScript дээр typecheck алдаагүй.
- Бизнес логикт unit, API + test DB-д integration, critical browser flow-д Playwright E2E тесттэй.
- Line, function, branch, statement coverage тус бүр **80%-аас багагүй**. Тоонд хүрэхийн тулд утгагүй тест нэмэхгүй; auth, authorization, validation, ownership-ийн negative path-ийг заавал шалгана.
- CI дараалал: `npm ci` → lint → typecheck → `test:coverage` → build → E2E.
- Deploy дараа smoke test, health/readiness, redacted structured log, rollback ба restore-ийн бичсэн/туршсан нотолгоотой.

> Хувилбарын baseline болон Windows/Git Bash бодлогыг [`../README.md`](../README.md)-ээс дага. Version-sensitive командыг official docs-той тулгаж хэрэглэ.

---

➡️ Эхлэх: [`01-debugging.md`](./01-debugging.md)
