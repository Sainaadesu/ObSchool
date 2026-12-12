# M12 — Эцсийн нотолгооны багц

Энэ нь суралцагчийн **өөрийн P3**-ийг үнэлнэ. Бэлтгэсэн хичээлүүд, AI-ийн demo, screenshot байгаа нь таны чадварын оронд тооцогдохгүй. Reference ашиглаж болно; generative AI-ийн тусламжийг нуухгүй. Шалгалтын шинэ feature/bug дээр бэлэн код авч болохгүй.

## Gate бүрийн нотолгоо

| Gate | Шалгах бодит evidence |
|---|---|
| Асуудал/хамрах хүрээ | Brief, хэрэглэгч, story, acceptance criteria; excluded payment/upload/chat буцааж орж ирээгүй |
| Дизайн | Page sketch, relationship/schema, API гэрээ, owner/role matrix, шийдвэрийн учир |
| Frontend | Responsive/keyboard, form/state/effect/routing, loading/empty/error; direct refresh/back |
| Backend | HTTP envelope/status, schema/body/size/rate boundary, safe error; request-ийн мөрдлөг |
| DB correctness | Migration/constraint/SQL тайлбар, test data, duplicate/capacity/cancel concurrency, rollback/retry |
| Security | Register/login/logout, hash/session/cookie/CSRF/owner, A→B negative, expiry/revoke, secret хамгаалалт; ноцтой finding шийдэгдсэн |
| Test | Unit/integration/E2E actual output, critical урсгал бодитAPI/DB; statements/branches/functions/lines тус бүр 80%+ scope тайлбартай |
| CI | Шалгаж буй одоогийн commit-д lint/typecheck/test/coverage/build/E2E-ийн амжилттай CI job URL/log; local-only бол pending, тэнцэхгүй |
| Release | Гаднаас нээгдэх HTTPS demo, production config, persistentDB/session бодлого, live smoke, health/log |
| Сэргээх | Backup archive/hash; өөр DB рүү ACTUALrestore ба records/constraints/identity/session policy; code rollback/data loss ялгаа |
| Хамтын ажил | Branch/commit/PR буюу зөв нэрлэсэн local simulation, review-ийн засвар, freshREADME setup, API/runbook |
| Бие даасан байдал | Багшийн шинэ жижиг requirement ба bug; RED→GREEN/regression/diff, өөрийн тайлбар |
| Хадгалсан мэдлэг |7–14 хоногийн дараах шинэ нөхцөлийн давтан баталгаа, тусламжийн үнэн бүртгэл |

## Шууд дахин шалгах кейсүүд

- Нэвтрээгүй/expired/logout session; CSRF token алга/буруу; userA бусдын event/registration ID-г өөрчилсөн.
- Зөв/хоосон/хэт урт/буруу төрлийн input; SQL/script текст; API200 бурууshape;500/network.
- Сүүлийн нэг суудалд хоёр өөр actor зэрэг; duplicate registration retry; давхар cancellation; lower capacity; duplicate failure-ийн rollback.
- Empty/search/filter/page/reset/back/refresh, ISO/null/timezone; data/session restart бодлого.
- Migration дараах хуучин payload; backup restore-ийн зөв target; rollback хийхэд data хэвээр эсэх; нийтэд credential задарсан эсэх.

Эдгээр нь endpoint жагсаалт биш; аль requirement-ийг ямар test/ажиглалт баталсныг холбоно. Зөвхөн mocked E2E эсвэл line coverage-оор бүх gate-ийг тэнцүүлэхгүй. Live HTTPS/CI/restore хийгээгүй байхад хийсэн гэж тэмдэглэхгүй.

## Оноо ба шийдвэр

Тайлбар/хэрэгжүүлэлт/алдаа засалт/шилжүүлэлт тус бүр 0–2. 7/8+, хэрэгжүүлэлт/шилжүүлэлт 2, ямар ч 0 байхгүй. Дээрх бүх required gate тус тус хангагдана. Эрх/data loss/ноцтой security gate унавал нийлбэр оноогоор нөхөхгүй.

Evidence алга бол «хараахан батлаагүй». Одоогийн app ажилласан ч шинэ feature-ийг AI бүрэн хийсэн бол тэр чадвар `assisted`; шинэ ойролцоо ажлаар бие даан батална. Хэдэн хоногийн дараах retest хараахан болоогүй бол retention pending хэвээр үлдэнэ.

## Нөхөх маршрут

Шаардлага→M12-01; design→02; whole slice/TDD→03; бизнесийн invariant/concurrency→04/M07; security→M09; test/coverage/performance→M10/M12-05; deploy/restore/runbook→M11/M12-06; independent change/debug→M12-07. Бүх курсыг эхнээс нь сохроор давтахгүй.

## Эцсийн checkpoint загвар

```text
Plan/material version:
P3 repo/commit:
Live demo URL / local-only limitation:
Brief/API/schema/runbook evidence:
Actual commands and results:
Security/concurrency/restore evidence:
Coverage 4 dimensions and denominator:
Independent feature / bug / help received:
Scores (explain, implement, debug, transfer):
Retention retest date/result or pending:
Remaining gates:
Outcome: passed / needs_review / evidence_missing
Next specific action:
```

Сургалтын үндсэн төгсөх чадвар, заагийг [FULLSTACK_PLAN](../../../FULLSTACK_PLAN.md)-ийн 8-р хэсэгтэй тулгана. Тэнцсэн гэдэг нь бүх framework/өндөр ачааллын архитектур эзэмшсэн эсвэл ажил баталгаатай болсон гэсэн үг биш; энэ хөтөлбөрийн тодорхой full-stack суурь чадварыг баримтаар баталсныг хэлнэ.
