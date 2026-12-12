# C11 quality bridge · actual app/DB, service, CI, restore

[C11-04](../../../lessons/C11/C11-04.md) нь minimal user-level systemd service; [C11-05](../../../lessons/C11/C11-05.md) нь C08 password API+PostgreSQL Compose/CI гүүр. Хуучин health-only C11 example-г өөрчилж устгаагүй. W3 CRUD/React login бүтээгдэхүүний бэлэн шийдэл биш.

## Давтаж шалгах

Root-оос, existing C08 `.venv` ба installed PostgreSQL18, existing bridge frontend locked Playwright/Chromium хэрэгтэй:

```powershell
Set-Location learning/examples/C08/quality-bridge
& ..\.venv\Scripts\python.exe -X utf8 qa_cluster.py
```

Өөрийн шинэ cluster55446 + new DB + limited role; `rehearsal.py`-г дуудна. Бүх credential процесс дотор random; main Windows PostgreSQL service, learner/practice DB-д хүрэхгүй. Fresh QA role аль хэдийн байвал зогсоно. Test fixture TRUNCATE зөвхөн тэр шинэ QA DB-д; source/restore target-г drop/reset хийхгүй. Өөрийн Uvicorn child ба cluster-ийг finally-д зогсооно. Private ignored datadir/archive/log хадгалагдана, init password file устна.

2026-11-12 хамгийн сүүлийн бүх-source required suite ба dependency/browser/restore дүн [coverage-results.json](coverage-results.json), [rehearsal-result.json](rehearsal-result.json), [implementation report](../../../course-quality-review/implementation/core-security-operations.md)-д байна. Нэг executable module-г нууж omit хийгээгүй: auth_app/domain/service/store, runtime_ops, service_app6 application module. Test/vendor ба administrative provisioning `qa_cluster.py`/`rehearsal.py` нь тусдаа QA harness тул app coverage-ийн denominator биш. Python coverage нь statement/line ба branch хэмждэг; тусдаа function metric зохиож бичээгүй.

Actual Chromium direct API fetch gate нь password login/owner200-other404/logout204-replay401/B200 болон spoofed forwarded-IP-тай19 өөр account name ч нэг peer budget-д багтаж429 болохыг шалгана. Token browser process RAM-д; no trace/video/screenshot. Browser child-ээс DB/admin/key env strip хийдэг. Энэ gate нь React form DOM flow биш. Existing React example-ийн component/build gate тусдаа.

DB-role NOLOGIN + зөвхөн тэр role-ийн connections terminate нь бодит dependency failure503/live200; LOGIN restore→pool reconnect→ready200. PostgreSQL engine restart биш. Custom archive→шинэ `course_auth_bridge_restore`: ordered card rows, constraint count ба migration version таарсан; production failover биш.

## Linux service

`service_app.py`, `service.example.json`, `course-c11.service`-ийг C11-04-ийн **Bash user-unit** алхмаар шинэ home target-д хуулна. `sudo`/global `/etc`/WSL өөрчлөлт хэрэггүй. Python stdlib HTTP fixture нь production server биш. Windows HTTP/config/cleanup тест pass; Linux/systemd runtime pending (`Wsl/E_ACCESSDENIED` inventory). Unit файлтай байх нь Linux дээр ассан гэсэн үг биш.

## Compose runtime бэлэн орчинд

```powershell
Set-Location C:\Users\sotgo\full-stack\learning\examples\C11\quality-bridge
& ..\..\C08\.venv\Scripts\python.exe runtime_ops.py prepare
docker compose -f compose.yml config --quiet
docker compose -f compose.yml up --build -d
docker compose -f compose.yml ps --all
```

`prepare` new `.qa/secrets` directory-д5 random value үүсгээд print хийхгүй. Хуучин directory overwrite хийхгүй. Linux0600 secret source files уншихад Compose container UID/GID-г own non-root host uid/gid-т тааруулна: `export COURSE_CONTAINER_UID="$(id -u)"` ба GID адил. Windows chmod нь Linux ACL биш; Desktop file-sharing access actual runtime gate. Нууцыг777 болгож засахгүй. `Dockerfile.dockerignore` нь build context-ийг зөвхөн хэрэгтэй lock/auth/runtime source-оор whitelist хийнэ; secret/venv/node_modules/QA datadir image/builder-т орохгүй.

DB bootstrap admin тусдаа; app `course_app` нь accounts/cards дээр SELECT, sessions/attempts дээр SELECT/INSERT/UPDATE/DELETE эрхтэй. Account/card provisioning DML, schema CREATE ба admin SET ROLE хориотой; `db` host port байхгүй. Migrate web-ээс өмнө completed-successfully. Web non-root, read-only FS, cap_drop, no-new-privileges; local publish127.0.0.1:8189. Private DB `db:5432`; main Windows5432-тэй холихгүй. `--no-proxy-headers` нь direct peer policy.

Энд Docker CLI config/source static шалгасан. Engine missing pipe тул pull/build/up/restart/volume runtime **pending**; зөвхөн тэр шалтгаанаар Docker/WSL/global install/reset хийгээгүй. Ердийн stop `docker compose -f compose.yml down`; `-v` нэмж өгөгдөл устгахгүй. Backup→new target restore-ийн PowerShell-safe commands C11-05-д бий.

## CI blueprint

`ci.example.yml` нь hosted workflow болгон байршуулж/push/run хийгдээгүй. Шинэ PostgreSQL18 service + synthetic CI-only `COURSE_CI_DB_PASSWORD` secret шаарддаг; trust/default-password fallback байхгүй. Existing Python/npm locks, pip check, React coverage/build, Chromium install, required migration/DB/browser/failure/restore rehearsal. DB URL үгүй бол required gate fail; skip-ээр release зөвшөөрөхгүй. Fork secret access байхгүй үед hosted successful run гэж бичихгүй. Нийтлэх/deploy step байхгүй.

CI archive нь runner-ийн `/usr/bin` client-д найдахгүй: workflow-ийн `${{ job.services.db.id }}`-г trusted env болгон дамжуулж, full container ID + running `postgres:18` image + dump/restore client major18-г шалгана. Өөрийн service-ийн secret-ийг fixed container shell дотроо environment-ээс уншина; secret утгыг command аргумент/terminal-д хэвлэхгүй. Custom archive-г container файлд бичээд `docker cp`-оор private local artifact болгон хуулна; шинэ target-д restore хийнэ. Буруу ID/image/client major, дутуу trusted CI context-д fail; Linux host client fallback байхгүй. Энэ boundary-ийн RED→GREEN10 unit case pass нь hosted Docker runtime-ийн нотолгоо биш. Локал Windows QA нь explicit installed18.6 path/version probe хэрэглэнэ.

Материалын ажил нь learner progress биш. Exact source/date/runtime boundaries нь гурван хичээл/report-д байна.
