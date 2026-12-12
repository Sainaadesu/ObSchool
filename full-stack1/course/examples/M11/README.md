# M11 local operations fixture

P2-ийн бэлэн апп биш. Docker/public hosting/CI/auth-flow-ийг хийсэн гэж дүгнэхгүй. Бодитоор ажиллуулахад M07-ийн marker-тай **тусгаарласан** PostgreSQL18.6 cluster 127.0.0.1:55437 ассан байна. Одоо байгаа5432 cluster/data-г ашиглахгүй.

## Команд

Үндсэн хавтаснаас:

```powershell
npm.cmd ci --prefix .\course\examples\M11 --ignore-scripts --cache .\course\examples\M11\.npm-cache
npm.cmd run verify --prefix .\course\examples\M11
```

Node24.13.1/npm11.8.0/pg8.16.3 дээр шалгасан. `guard-check.mjs` нь network-гүй URL/PG env regression; дараа actual backup/restore; дараа local operational checks ажиллана.

M07 cluster-ийг асаах setup/foreground fallback/stop: [M07 README](../M07/README.md). `M11_PG_BIN` default `C:\Program Files\PostgreSQL\18\bin`; `M11_OPENSSL` default `C:\Users\sotgo\miniconda3\Library\bin\openssl.exe`. Өөр машинд эдгээр **tool path**-ийг тааруул; нууц утга биш. OpenSSL config-ийг output дотор explicit үүсгэж inherited буруу OPENSSL_CONF-оос хамаарахгүй.

Гар ажиллагааны mini server:

```powershell
$env:DATABASE_URL = 'postgresql://course_student@127.0.0.1:55437/fullstack_m11_source'
$env:PORT = '4211'
$env:M11_ARTIFACT = 'v1'
npm.cmd start --prefix .\course\examples\M11
```

Хаягууд `/healthz`, `/readyz`, `/api/version`. Өөрийн terminal-д Ctrl+C зогсооно. `M11_ARTIFACT=v2` нь дараагийн process эхлэхэд `releases/v2.mjs`-ийн өөр implementation хэрэглэнэ. v1 буцаахад message/extra field-ийн behavior буцна. Энэ нь production artifact promotion-ийн оронд тавихгүй жижиг code-variant дасгал.

## Restore ба хамгаалсан target

`backup-restore.mjs` нь M07 marker-ийн absolute data_directory-г live cluster-тай тулгаж, зөвхөн `fullstack_m11_source`, `fullstack_m11_restore` DB-г `course_student`-ийн эзэмшилд үүсгэнэ. Unknown data-тай/marker-гүй ийм нэртэй DB-г adopt хийхгүй.

Зөвхөн source DB-ийн `m11_demo` dummy schema-г reset хийж2 goal,1 dummy session expiry, schema_version1 үүсгэнэ. pg_dump custom archive, hash авсны дараа source-ийн нэг goal-г зориуд устгаж, archive-г **өөр restore DB**-д сэргээнэ. Exact goal/session rows, title constraint, identity next3, compatible nullable description migration шалгана. Source1 мөр, backup/restore2 мөр гэдэг нь snapshot-ийг баталдаг. M07 schema/data-д хүрэхгүй.

Raw URI query/fragment/password/өөр scheme-г хүлээн авахгүй; explicit fixed pg options хэрэглэнэ. pg_dump/pg_restore-д host/port/user/database тусдаа flags, no-password, PGHOSTADDR/PGSERVICE/PGOPTIONS override-г цэвэрлэсэн child env. Guard regression нь malicious URL-г network-ээс өмнө татгалзаж final connection parameters-ийг шалгана.

Dump/key/cert нь зөвхөн `output/`; .gitignore ба .dockerignore-д хасагдсан. SHA256 нь integrity check; encryption/authenticity биш. Dump нь өөрийн trusted fixture-ээс үүссэн. Production data/role/PITR/offsite retention-г энэ жишээ шийдсэн гэж үзэхгүй.

## Бодит шалгалтын хүрээ

- Backup/restore: PostgreSQL18.6 pg_dump/pg_restore,2 exact goal rows+1 session expiry row; constraint, nextidentity3; hash unchanged; additive migration хуучин SELECT-тэй нийцсэн.
- Ops5 бүлэг: real DB readiness200; request ID/log redaction; simulated dependency failure health200/ready503/genericbody; local TLS explicit test CA+hostname verification ба нэг-origin static/API proxy; inflight drain→pool.end; v2→v1 module behavior rollback/restart DB row хэвээр.
- TLS self-signed key/cert-г нэг өдрийн хугацаатай workspace-д үүсгэсэн. Global trust store, NODE_TLS_REJECT_UNAUTHORIZED, DNS, browser certificate setting өөрчлөөгүй.
- Shutdown function-ийг шууд дуудаж шалгасан; бүх OS/provider termination signal-ийн тест биш.

DockerCLI29.8.2 installed ч DockerDesktopLinuxEngine pipe absent. Docker build/container/volume, Caddy process/config validation, external DNS/public TLS, live CI, P2 register/login/task/logout UI-г ажиллуулаагүй. Хичээл/checkpoint-д эдгээрийг суралцагчийн бие даасан нотолгоо гэж тусад нь шаардсан.

Dockerfile нь Node24-bookworm-slim, non-root node user, lockfile install, .env/key/output-гүй context. Tag mutable тул бодит build хийсэн үед image identity бүртгэнэ. Caddyfile.example нь VPS same-origin routing загвар; managed provider өөрийн edge-ийг өгвөл давхар Caddy заавал хэрэггүй.

Шалгасан эхүүд: [Node24 HTTP](https://nodejs.org/docs/latest-v24.x/api/http.html), [Docker concepts](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/), [Caddy HTTPS](https://caddyserver.com/docs/automatic-https), [PostgreSQL pg_dump](https://www.postgresql.org/docs/18/app-pgdump.html), [pg_restore](https://www.postgresql.org/docs/18/app-pgrestore.html). Огноо2026-10-30; version-sensitive/provider commands-ийг хэрэглэх өдөр дахин тулгана.
