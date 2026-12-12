# C08/C11 · password/session ба ажиллагааны гүүрийн дүн

2026-11-12. Pause checkpoint-ийн дараа зөвшөөрсөн ажлыг үргэлжлүүлж, **C08-04, C11-04, C11-05 гурван бүтэн хичээл ба хоёр тусгаарласан жишээг бэлтгэв**. Энэ нь материалын бэлтгэл; суралцагчийн эзэмшил/цаг/суулт биш. Root PROGRESS өөрчлөгдөөгүй. Нийт C/A курсийн бүх нөхөх ажлыг дууссан гэж энэ тайлан хэлэхгүй.

## Дутагдлыг юугаар нөхөв?

| Нэгж | Бэлэн материал ба заах чадвар | Жишээ ба бие даах ажил |
| --- | --- | --- |
| [C08-04](../../lessons/C08/C08-04.md) | Password→Argon2→JWT→PostgreSQL registry; expiry/revoke/active account, restart, account/IP cap, owner query | Хоёр synthetic reader-ийн карт; өөрчилсөн өрөө/зохицуулагчийн кейс |
| [C11-04](../../lessons/C11/C11-04.md) | Linux user/path/env/unit/process/socket/journal; missing/unreadable config→restore | Stdlib loopback fixture; хоёр тусдаа instance-ийн кейс |
| [C11-05](../../lessons/C11/C11-05.md) | Actual auth app+DB Compose; role/secret/migration/readiness/retry/CI/new-target restore | Local DB failure/browser/restore trace; schema v2 release/compatibility кейс |

Нэгж бүр prerequisite, бодит объект→үйлдэл→гаралт, учир/нэр томьёо, guided ажил, өөрчилсөн unsolved кейс, сануулга, суултын artifact, тэнцэх нотолгоо, primary source/date ба runtime хилийг агуулна. Цаг/10 цагийн хуваарь агуулгын cap болоогүй. W3 CRUD эсвэл бэлэн React password-login бүтээгдэхүүний шийдэл биш.

Auth: [C08 README](../../examples/C08/quality-bridge/README.md). Operations: [C11 README](../../examples/C11/quality-bridge/README.md). Хуучин JWT RAM/opaque/health-only жишээг сольж устгаагүй.

## Бодит ажилласан нотолгоо

**Шинэ PostgreSQL18.6 cluster, зөвхөн loopback55446:** [qa-result](../../examples/C08/quality-bridge/qa-result.json), [rehearsal-result](../../examples/C11/quality-bridge/rehearsal-result.json). Cluster `.qa/89678d0bf3ad4b4187dc1802ab98933e`, rehearsal `.qa/36d5f7fe42334e44b1ed13c92c5329af`. Эдгээр нь ignored private artifacts; student/practice DB биш.

- Required suite **24 passed, 0 skipped**: auth unit/ASGI8, auth DB/DSN3, operations unit6, service4, real migration/grant3. Үүнээс **5 бодит DB test**; DSN guard нь DB I/O-гүй. `COURSE_AUTH_REQUIRED=1`; DB config үгүй бол fail.
- DB: password login, ижил key/DB-тэй шинэ service instance, logout/replay, exact expiry, disabled account, A/B deny, atomic account/IP window, transaction rollback; migration first/idempotent/unknown/unversioned/wrong-DB ба preserved seed.
- Least privilege: accounts/cards SELECT; sessions/attempts DML. CREATE, admin SET ROLE, accounts UPDATE, cards DELETE бодит DB дээр InsufficientPrivilege. Өмнөх өргөн grant-ийг migrate давтан REVOKE→нарийвчилсан GRANT-аар засна.
- Actual Uvicorn127.0.0.1:8189 + locked Chromium: login→өөрийн карт200→бусдын карт404→logout204→replay401→B200. Forwarded-IP сольсон19 account name ч нэг direct-peer budget-д тоологдож429; DB-д нэг IP bucket. Uvicorn `--no-proxy-headers`.
- Dependency failure: зөвхөн fixture role NOLOGIN + тэр role-ийн connections terminate→ready503/live200; LOGIN сэргээх→pool reconnect→ready200. PostgreSQL engine restart биш.
- Custom dump→**шинэ** `course_auth_bridge_restore`; ordered card rows, migration version1, constraint count≥8 таарсан. Source reset/drop, `--clean`, `-C` хэрэглээгүй. App failover эсвэл roles/ACL parity баталгаа биш.
- React `bridge_demo` component/build gate ба Chromium password API `fetch` gate тусдаа. React form DOM урсгалын бүрэн E2E гэж нэрлэхгүй.

Анхны RED missing modules; дараагийн DB run9 pass/1 temp ACL setup error байсан. Түүнийг pass гэж үзээгүй. Own `.qa/<run>/pytest-tmp` ба cache path-аар тусгаарласны дараах24 pass нь одоогийн нотолгоо. Validation/password echo/request cap behavior мөн RED→GREEN-ээр нөхөгдсөн.

## Хэмжсэн executable source

[coverage-results.json](../../examples/C11/quality-bridge/coverage-results.json), coverage.py7.17.2, timestamp2026-11-12T13:19:18.940553; branch coverage enabled. Доорх6 module-ийг omit хийгээгүй. Тэр хэмжилтээс хойш application source өөрчлөгдөөгүй; сүүлийн нэмэлт нь QA harness/CI/docs.

| Module | Statement/line | Branch | Combined |
| --- | --- | --- | --- |
| auth_app.py |100/100 (100%) |10/10 (100%) |100% |
| auth_domain.py |35/35 (100%) |4/4 (100%) |100% |
| auth_service.py |37/37 (100%) |6/6 (100%) |100% |
| auth_store.py |55/62 (88.71%) |7/8 (87.50%) |88.57% |
| runtime_ops.py |102/105 (97.14%) |32/36 (88.89%) |95.04% |
| service_app.py |42/43 (97.67%) |5/6 (83.33%) |95.92% |
| **Нийт** |**371/382 (97.12%)** |**64/70 (91.43%)** |**96.24%** |

Test/vendor, `qa_cluster.py`, `rehearsal.py` нь provisioning/QA harness тул app denominator биш. Function metric тусад нь хэмжсэн мэт зохиогоогүй. Coverage нь permission/expiry/data-integrity зайлшгүй кейсийн орлуулга биш.

## CI archive client-ийн сүүлийн засвар

Runner-ийн `/usr/bin/pg_dump` major18 гэж таамагласан хилийг арилгав. [ci.example.yml](../../examples/C11/quality-bridge/ci.example.yml) нь `job.services.db.id` trusted value-г дамжуулна. [rehearsal.py](../../examples/C11/quality-bridge/rehearsal.py) full64-hex ID, running `postgres:18` image, dump/restore client major18 шалгаад тэр өөрийн service-ийн tool-ийг хэрэглэнэ. Server major18-ийг DB write-ээс өмнө тулгана. Secret утга argv-д байхгүй; fixed container shell inherited secret-ийг уншина. Archive container file→docker cp; restore шинэ target хэвээр. Windows explicit installed18 path/version probe хэрэглэнэ.

[test_rehearsal.py](../../examples/C11/quality-bridge/test_rehearsal.py): RED **10 failed** (archive_backend байхгүй)→GREEN **10 passed**. Missing/malformed ID, GITHUB_ACTIONS/role mismatch, wrong image, stopped container, old client major, argv secret absence, safe restore flags, Windows backend/override refusal шалгасан. Windows installed18 actual version probe pass. Mocked container-boundary тест нь **Docker/hosted runtime pass биш**. Зөвхөн harness өөрчлөгдсөн тул full DB/browser rehearsal-ийг хэрэггүйгээр давтаагүй.

Сүүлийн harness review-д browser child-ээс admin нэр/DB route env-ийг мөн хасав; өмнөх substring filter эдгээр metadata-г үлдээж байв. Нэмэлт RED1→GREEN1 test нь зөвхөн browser-ийн хоёр synthetic password дамжих, эх env өөрчлөгдөхгүйг тулгасан. Эцсийн **test_rehearsal11 + operations6 + service4 =21 passed** regression; DB suite-ийн24 pass/coverage-ийг энэ non-DB run-аар сольж тайлагнаагүй.

Root-ийн эцсийн routing review-ээр admin connection-д explicit hostaddr127.0.0.1 нэмж, archive command-ийн inherited PGHOSTADDR/PGSERVICE/PGSERVICEFILE/PGOPTIONS зэрэг libpq env-ийг цэвэрлэв. Зөвхөн pinned loopback PGHOSTADDR ба generated PGPASSWORD өгнө. Bad routing env injection-ийн RED1→GREEN1 regression нэмсэн. **Хамгийн сүүлийн regression: harness12 + operations6 + service4 =22 passed**. Өмнөх24 DB test/coverage-ийн application source өөрчлөгдөөгүй. Яг эцсийн15 source/config/QA файлын SHA-256 нь хос JSON тайлангийн sourceSha256 хэсэгт бий.

## Гүйцэтгээгүй тодорхой хил

- **Linux/systemd runtime pending**: read-only WSL inventory `Wsl/E_ACCESSDENIED`; шинэ Linux/WSL install/global setting хийгээгүй. Windows4 service test нь Linux manager/permissions/journal баталгаа биш.
- **Docker runtime pending**: `docker compose config --quiet` pass; daemon pipe unavailable. Pull/build/up/recreate/DB-stop/volume persistence/actual secret bind access гүйцэтгээгүй.
- **Hosted CI pending**: blueprint local; publish/push/secret setup/run/deploy хийгээгүй. Local DB/browser/restore-г hosted successful run гэж нэрлэхгүй.
- Public HTTPS/proxy/multiworker/load/key rotation/password reset/production backup/restore/failover батлагдаагүй. Сургалтын scaffold; production-ready гэж нэрлэхгүй.

## Cleanup ба арчилгааны хил

Own Popen PID + postmaster.pid + SHOW data_directory-г DDL-ийн өмнө тулгасан шинэ cluster ашиглав. Own Uvicorn child/cluster finally-д зогссон; shutdown log ба эцсийн шалгалтаар55446/8189 listener байхгүй. Init password file устсан; ignored datadir/log/archive хадгалагдсан. Main5432 service, learner DB, WSL settings, global dependency/browser install өөрчлөгдөөгүй. ZIP/commit/push байхгүй.

Parent agent root/catalog/SESSIONS/checkpoint/build-status холбоосыг тусдаа уялдуулна; энэ scope тэдгээрийг өөрчлөөгүй. Independent root auth/lesson/CI review-ийн grant, client-major, routing олдворуудыг зассан. Root archive shell/CID/image/version/argv diff-ийг зөв гэж тулгасан; routing-ийн сүүлийн жижиг засварыг regression-ээр баталсан.

## Энэ удаа шалгасан primary source

2026-11-12. Source нээсэн нь runtime pass гэсэн үг биш.

- FastAPI [OAuth2 JWT — Hash and verify passwords / Handle JWT tokens](https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/): synthetic DB account/session registry, required key config болгон өөрчилсөн.
- OWASP [Authentication — Responses / Login Throttling / Account Lockout](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html): generic error, atomic account/IP window.
- Psycopg [Connection pools — Basic usage / timeout](https://www.psycopg.org/psycopg3/docs/advanced/pool.html): pool/reconnect/readiness; docs3.3.9, lock3.3.8-г шинэчлээгүй.
- systemd [service — Type / Restart](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html), [exec — WorkingDirectory / EnvironmentFile / UMask](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html): own user unit/config failure/restore; Linux pending.
- Docker [Compose startup — healthy/completed successfully](https://docs.docker.com/compose/how-tos/startup-order/), [container exec — command/environment](https://docs.docker.com/reference/cli/docker/container/exec/): db→migration→web, service archive tools; runtime pending.
- GitHub [PostgreSQL service — runner job](https://docs.github.com/en/actions/tutorials/use-containerized-services/create-postgresql-service-containers), [job context — services.id](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#job-context): trusted own container ID; hosted pending.
- PostgreSQL18 [pg_dump — custom format/version compatibility](https://www.postgresql.org/docs/18/app-pgdump.html), [pg_restore — exit-on-error/no-owner/no-acl](https://www.postgresql.org/docs/18/app-pgrestore.html): actual local new-DB restore, CI boundary unit-tested.
