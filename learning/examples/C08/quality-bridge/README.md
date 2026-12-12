# C08 quality bridge · password → JWT → durable PostgreSQL session

Хоёр synthetic account өөрийн номын картыг **унших** багшийн жишээ. W3 create/update/delete-ийн шийдэл биш. C08 `tokens.py`/C10 HTTP fixture/opaque `bridge_demo`-г сольж устгахгүй; [C08-04](../../../lessons/C08/C08-04.md) ялгааг тайлбарлана.

## Асаахаас өмнө

C08 existing `.venv`, `requirements.lock` ашиглана. Шинээр dependency бөөнөөр суулгахгүй. Root-оос:

```powershell
Set-Location learning/examples/C08/quality-bridge
& ..\.venv\Scripts\python.exe -m pytest test_auth.py -q --basetemp=.qa\reader-tmp -o cache_dir=.qa\reader-cache
& ..\.venv\Scripts\python.exe -X utf8 qa_cluster.py
```

Хоёр дахь команд шинэ PostgreSQL18 cluster-ийг зөвхөн127.0.0.1:55446 дээр үүсгэнэ. Порт эзэлсэн бол fail;5432 service/байгаа database/datadir reset хийхгүй. Limited `lesson_student`, шинэ `course_auth_bridge` ба `course_auth_bridge_restore`-ийг зөвхөн энэ throwaway cluster-д байгуулна. Password/key browser credential-ийг процесс дотор random үүсгэж, terminal/log-д хэвлэхгүй. `initdb` bootstrap pwfile устна; datadir/log `.qa/`-д ignored хэвээр үлдэнэ. Эцэст нь өөрийн cluster `pg_ctl ... -m fast stop` хийнэ. Windows sandbox restricted-token error87 гарвал own QA process-ийн scoped escalation шаардагдаж болохоос үндсэн service-ийг өөрчлөх засвар биш.

QA нь [C11 rehearsal](../../C11/quality-bridge/rehearsal.py)-г ашиглан migration/required real-DB tests/actual HTTP/Chromium/direct API fetch, DB-role тасалдал503→сэргэлт200, custom dump→**шинэ тусдаа target** restore-г хамт шалгана. Existing bridge frontend-ийн locked `@playwright/test` ба суусан Chromium binary хэрэгтэй; байхгүй бол тод fail. Global browser install/WSL/Docker reset автоматаар хийхгүй.

`test_postgres.py` нь зөвхөн **шинэ QA DB** дээр бүх fixture table-ийг TRUNCATE хийнэ. `COURSE_AUTH_DB_URL`-д өөрийн practice DB бүү өг. Guard нь127.0.0.1:55441/55446, яг `course_auth_bridge`, limited role зөвшөөрөх боловч нэр таарсан хувийн DB-г throwaway болгодоггүй. Required gate `COURSE_AUTH_REQUIRED=1` үед DB config үгүй бол fail; ordinary skip бол DB шалгаагүй гэсэн үг.

## Файлууд

- `auth_domain.py`: maintained Argon2/JWT operations, explicit injected-clock expiry guard, process request cap.
- `auth_service.py`: login budget→verify→persist session; request бүрийн registry; logout.
- `auth_store.py`: parameterized SQL, fixed-window atomic account/IP counters, active/expiry/revoke/owner query, expiry cleanup.
- `auth_app.py`: strict boundary, safe error without password echo, no-store, Bearer-only API.
- `001_auth.sql`: standalone **new empty DB** schema. C11 versioned migrator нь SQL-ийн body-г нэг transaction дотор хэрэглэнэ; version-гүй байгаа schema-г автоматаар adopt/reset хийхгүй.
- `qa_cluster.py`: administrative QA harness; application coverage-д орохгүй. Түүний хэцүү замыг нууж app coverage өсгөсөн биш: энэ нь тусдаа test provisioning tool гэдгийг ил тод ялгасан.

DB-д JWT/password plaintext байхгүй; password encoded hash, session jti/owner/expiry/revoked байна. Browser token RAM-д; cookie-only auth401. Login5/account/60sec,20/IP/60sec persistent cap; өөр API endpoint-д120/process/60sec cap. Health cap-д орохгүй. Энэ нь public abuse policy эсвэл distributed load баталгаа биш.

Хүний гараар Compose асаах/secret lifecycle: [C11 quality bridge](../../C11/quality-bridge/README.md), [C11-05](../../../lessons/C11/C11-05.md).

## Бодит дүн ба хил

2026-11-12: анхны RED missing modules; дараах10-test real-DB run pass, нийлмэл app coverage96.51%. Дараа нэмсэн safe validation/rate-cap behavior-ийн RED→GREEN unit/ASGI8 passed. **Хамгийн сүүлийн бүх6 executable application module-ийн required-DB/operations suite**-ийн authoritative дүн [C11 coverage-results.json](../../C11/quality-bridge/coverage-results.json), [rehearsal-result.json](../../C11/quality-bridge/rehearsal-result.json), [implementation report](../../../course-quality-review/implementation/core-security-operations.md)-д байна; энэ хавтасны `coverage-results.json` нь өмнөх10-test baseline, шинэ source-ийн эцсийн хувь биш.

Runtime PostgreSQL/service instance persistence, real HTTP/browser, DB dependency failure, separate restore-г Docker/Linux/systemd/hosted CI гэж нэрлэхгүй. Суралцагчийн эзэмшил бүртгээгүй.
