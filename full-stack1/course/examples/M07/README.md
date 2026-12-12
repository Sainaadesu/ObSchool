# M07 — Тусгаарласан PostgreSQL/pg жишээ

Заасан schema/SQL/data-access-ийн жижиг жишээ; P2-ийн бүтэн шийдэл биш. Бодит хэрэглэгч/нууц/хуучин DB ашиглахгүй.

## Асаах ба эхний өгөгдөл

Шалгасан: Node v24.13.1, npm 11.8.0, PostgreSQL 18.6, pg 8.16.3. Binaries энэ компьютерт `C:\Program Files\PostgreSQL\18\bin`; өөр орчинд setup script-ийн `-PgBin`-ээр тааруул.

Үндсэн хавтаснаас:

```powershell
npm.cmd ci --prefix .\course\examples\M07 --ignore-scripts --cache .\course\examples\M07\.npm-cache
powershell -NoProfile -File .\course\examples\M07\setup-db.ps1
npm.cmd run db:prepare --prefix .\course\examples\M07
npm.cmd run demo --prefix .\course\examples\M07
```

Setup нь **шинэ course cluster** `course/examples/M07/.pgdata` дотор үүсгэж, marker шалгадаг; зөвхөн 127.0.0.1:55437 сонсоно. Одоо байгаа 5432 cluster/data/credential-д хүрэхгүй. Unknown/nonempty .pgdata-г автоматаар устгах/adopt хийхгүй.

Cluster bootstrap dummy superuser `course_admin`; аппын role `course_student` нь non-superuser, NOCREATEDB/NOCREATEROLE. Course fixture нь localhost trust authentication хэрэглэсэн тул нууц үггүй; production тохиргоо биш. `.pgdata`, logs, npm cache/node_modules Git-д орохгүй.

Managed Windows sandbox-д pg_ctl start дээр `could not create restricted token` 87/3 гарсан бол initdb амжилттай болсон эсэхийг шалга. Тусдаа terminal-д:

```powershell
powershell -NoProfile -File .\course\examples\M07\start-foreground.ps1
```

«ready to accept connections» гарч terminal ажиллаж байхад өөр terminal-д setup-db.ps1-г дахин ажиллуул: role/database bootstrap хийнэ. Дараа db:prepare. Энэ fallback нь `.pgdata` marker-тай ижил course cluster-ийг ижил хэрэглэгчийн орчинд ажиллуулна; administrator/service/global config өөрчлөхгүй.

Зогсоох:

```powershell
powershell -NoProfile -File .\course\examples\M07\stop-db.ps1
```

Энэ нь зөвхөн marker-тай course data directory-г `pg_ctl stop`-оор зогсооно. Бүх postgres process-ийг Kill хийхгүй. Сервер унтарсан бол дахин stop failed гэсэн гаралт шинэ process эхлүүлэх шалтгаан биш.

## Connection ба schema гэрээ

Demo: `postgresql://course_student@127.0.0.1:55437/fullstack_course`

Test: `postgresql://course_student@127.0.0.1:55437/fullstack_course_test`

`DATABASE_URL` нь demo/аппын Node config; `TEST_DATABASE_URL` нь verifier-д хэрэглэгдэнэ. Энэ fixture зөвхөн дээрх хоёр local URL-г хүлээн авна: unexpected scheme, query, hash, password-ийг татгалзаж, raw connectionString дамжуулахын оронд fixed pg options байгуулна. Ингэснээр query-ийн host/port override guard-ийг тойрохгүй. PGOPTIONS/PGHOST зэрэг environment-ийн нөлөөг explicit pg options болон libpq child env guard-аар хаана. Test reset нь бодит current_database/current_user/port-ийг бас шалгана. TEST URL-г demo/real DB рүү өөрчилж туршихгүй.

Setup хоёр DB үүсгэдэг; эхний `db:prepare` нь зөвхөн demo-д хүснэгт оруулна. Бие даасан SQL дадлагын өмнө test хүснэгтээ reset хийхгүй бэлтгэх, environment-ээ сэргээх яг команд [M07-02](../../lessons/M07/M07-02.md)-д бий. Тэнд public хүснэгтэд өөрийн түр мөрүүдээр BEGIN/ROLLBACK туршина. [M07-04](../../lessons/M07/M07-04.md)-ийн `m07_practice` нь өөрийн migration-ийн namespace: бүтэн хүснэгтийн нэр хэрэглэнэ; schema нь authorization биш.

Public schema:

- users: id integer identity PK, email not-null unique lower-case.
- projects: id integer identity PK, owner_id FK users, title, unique(id,owner_id).
- tasks: id integer identity PK, project_id, owner_id, title, done boolean, created_at timestamptz, due_at nullable timestamptz.
- tasks(project_id,owner_id) composite FK → projects(id,owner_id).
- No priority. API mapping: due_at → dueDate ISO UTC string/null.

Seed: users1,2,3; projects1(owner1),2(owner2); tasks1..3(owner1/project1), task4(owner2/project2). Owner1-ий dueDate: task1 `2026-10-28T10:00:00.000Z`, task2 `2026-10-27T10:00:00.000Z`, task3 null. Task2 done=true. Owner3 task-гүй. `prepare.mjs` migration history-тэй, хоёр дахин ажиллуулбал seed давхардахгүй.

## SQL ба автомат шалгалт

SQL файл ажиллуулах жишээ:

```powershell
. .\course\examples\M07\pg-env.ps1
Invoke-WithCoursePgEnvironment {
  & 'C:\Program Files\PostgreSQL\18\bin\psql.exe' -X -w -h 127.0.0.1 -p 55437 -U course_student -d fullstack_course -v ON_ERROR_STOP=1 -f .\course\examples\M07\03-queries.sql
}
npm.cmd run verify --prefix .\course\examples\M07
npm.cmd run measure --prefix .\course\examples\M07
```

01 нь table/column үзүүлнэ. 02 нь CRUD-ээ rollback хийнэ; identity sequence-д завсар гарч болно. 03 нь JOIN/count/NULL/overdue. 05-locking.sql бол хоёр terminal-д алхамчлан унших тайлбар; comment дахь condition нь executable IF биш.

`verify` **зөвхөн test DB-ийн public schema-г reset** хийнэ. M08/өөр тестийг энэ schema дээр зэрэг ажиллуулахгүй. 9 бүлэг: fresh migrations+idempotence; owner/constraints; injection-as-data/CRUD; rollback; JOIN/NULL; unsafe transaction oversell; atomic last-seat; SERIALIZABLE 40001 full retry; actual row-lock deadlock40P01 rollback.

`measure` test DB-ийн `m07_measure` schema-г дахин бэлтгэж 50,000 синтетик мөрд query/index before-after хэмжинэ; course demo tasks-ийг өөрчлөхгүй. Шалгасан нэг run: Limit/Sort/Seq Scan 2.529ms → Limit/Index Only Scan 0.034ms, ижил 20 мөр; дараагийн page20, нийт40 өөр ID. Энэ нь local observation; hardware/cache/load/statistics нөлөөлнө. Cost 897.38/75.95 нь ms биш.

Бодит шалгалт: дээрх npm командууд, 02-crud.sql, 03-queries.sql, demo-г PostgreSQL18.6 дээр ажиллуулсан; 02-ийн rollback дараа seed4 мөр, 03 count3/1/0, overdue1, deadline-null3 гарсан. Суралцагчийн own SQL/repository, production auth/security, public deployment, өндөр ачаалал энэ PASS-д хамрагдахгүй.
