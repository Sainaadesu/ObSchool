# C05 · Тусгаарласан PostgreSQL SQL/restore жишээнүүд

Эдгээр нь AI-ийн номын synthetic fixture, W2 импортын бэлэн шийдэл биш.
Бэлтгэх шалгалт **2026-11-06, PostgreSQL18.6, Python3.14.3, psycopg3.3.8**.
Бодит QA нь тусдаа local cluster, port55439, limited `lesson_student`, source `course_c05`, restore `course_c05_restore` байсан.
Үндсэн/хуучин database, learner practice-д хүрээгүй; QA server ажлын дараа зогссон.
Дараах командыг шууд main PostgreSQL service рүү шилжүүлж ажиллуулахгүй.

## Хоосон тусдаа орчин бэлтгэх

PostgreSQL18-ийн binaries байгаа бол ашигла; бүх stack/Docker давхар суулгах шаардлагагүй.
`C:\Program Files\PostgreSQL\18\bin` өөр байвал өөрийн баталсан замаар солино.
Эхлээд `postgres.exe --version`, `psql.exe --version`-ийг шалга.
Дараах bootstrap password-ийг PowerShell secure prompt-оор авч, `initdb --pwfile`-д түр файлаар дамжуулаад файлыг устгана. Windows-ийн `initdb -W` native console prompt-ийг captured stdin-ээр автоматжуулахад хүлээлт үүссэн тул энэ хувилбарыг хэрэглэнэ; password-ийг command argument/history-д хийхгүй.
Төслийн үндсэн хавтсаас PowerShell-д, `practice/C05/pgdata` байхгүй, port55441 чөлөөтэй гэдгийг шалгасны дараа:

```powershell
$coursePgBin = 'C:\Program Files\PostgreSQL\18\bin'
if (Test-Path -LiteralPath .\practice\C05\pgdata) { throw 'Choose a new empty training cluster path' }
New-Item -ItemType Directory -Force -Path .\practice\C05
$courseAdminSecure = Read-Host 'Шинэ course_admin password' -AsSecureString
$coursePasswordFile = Join-Path (Resolve-Path .\practice\C05).Path ('initdb-' + [guid]::NewGuid().ToString('N') + '.secret')
try {
    $coursePasswordText = [System.Net.NetworkCredential]::new('', $courseAdminSecure).Password
    [System.IO.File]::WriteAllText($coursePasswordFile, $coursePasswordText + "`n", [System.Text.UTF8Encoding]::new($false))
    & "$coursePgBin\initdb.exe" -D .\practice\C05\pgdata -U course_admin --pwfile=$coursePasswordFile --auth=scram-sha-256 --encoding=UTF8
    if ($LASTEXITCODE -ne 0) { throw 'initdb failed; do not continue' }
} finally {
    if (Test-Path -LiteralPath $coursePasswordFile) { Remove-Item -LiteralPath $coursePasswordFile -ErrorAction Stop }
    Remove-Variable coursePasswordText -ErrorAction SilentlyContinue
    $courseAdminSecure.Dispose()
}
& "$coursePgBin\pg_ctl.exe" -D .\practice\C05\pgdata -l .\practice\C05\postgres.log -o '-h 127.0.0.1 -p 55441' start
& "$coursePgBin\psql.exe" -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 55441 -U course_admin -d postgres -c 'CREATE ROLE lesson_student LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE;'
& "$coursePgBin\psql.exe" -X -h 127.0.0.1 -p 55441 -U course_admin -d postgres -c '\password lesson_student'
& "$coursePgBin\createdb.exe" -h 127.0.0.1 -p 55441 -U course_admin -O lesson_student course_c05
& "$coursePgBin\createdb.exe" -h 127.0.0.1 -p 55441 -U course_admin -O lesson_student course_c05_restore
& "$coursePgBin\createdb.exe" -h 127.0.0.1 -p 55441 -U course_admin -O lesson_student course_c08
```

`Read-Host -AsSecureString` ба `\password` өөрийн сонгосон нууцыг prompt-оор авна; нууцыг код/README/history-д бичихгүй. Түр файл/PGPASSWORD ашиглах үед нууц процесс дотор plaintext болдгийг ялга; prompt нуусан нь бүх OS-level хандалтыг хамгаалсан гэсэн үг биш.
Дээрх командыг нэг нэгээр ажиллуулж `$LASTEXITCODE`-ийг шалга. Nonzero бол дараагийн мөрийг ажиллуулахгүй; existing нэр/port-ийг устгаж эсвэл server kill хийж нуухгүй.
Бүх database нэр нь энэ шинээр үүсгэсэн cluster дотор; нэгэнт байгаа үндсэн service дээр ийм нэр үүсгэхгүй.
`lesson_student` superuser биш; зөвхөн өөрийн сургалтын database-ийн owner.
Cluster admin account нь bootstrap-д л; query fixture-үүд limited role-оор ажиллана.
Local loopback authentication ч жинхэнэ production permission architecture биш.

## pg_ctl-ийн тусгай орчны fallback

Хэрэв initdb **амжилттай дууссан** боловч pg_ctl Windows restricted-token error87 өгвөл автоматаар data устгахгүй. Өөрийн cluster-ийг foreground-д ажиллуулж болно.
Эхний PowerShell terminal-д, төслийн үндсэн хавтсаас:

```powershell
& 'C:\Program Files\PostgreSQL\18\bin\postgres.exe' -D .\practice\C05\pgdata -h 127.0.0.1 -p 55441
```

`ready to accept connections` хариу ирсний дараа **хоёр дахь terminal**-д дээрх psql/createdb bootstrap командыг ажиллуул; `$coursePgBin`-ийг тэр terminal-д дахин онооно. Initdb өөрөө nonzero болсон, эсвэл танихгүй datadir байгаа үед энэ fallback-аар хүчээр үргэлжлүүлэхгүй. Бэлтгэлийн QA-д direct foreground startup ажилласан боловч энэ password-prompt cluster-ийн бүх интерактив алхмыг шинээр гүйцэтгээгүй.
`course_c08` нь дараагийн API fixture-ийн шинэ сан; `course_c08_restore`-ийг C11 дээр хэрэгтэй үед шинээр үүсгэнэ.

## Session-ийн password ба Python dependency

psql prompt-оор password асуухад оруулж болно.
Python/pg_dump/pg_restore-д нэг session-ийн password хэрэгтэй бол дэлгэц/файлд хэвлэхгүй:

```powershell
$courseDbSecure = Read-Host 'lesson_student password' -AsSecureString
$env:PGPASSWORD = [System.Net.NetworkCredential]::new('', $courseDbSecure).Password
$env:PGCLIENTENCODING = 'UTF8'
& 'C:\Python314\python.exe' -m venv .\practice\C05\.venv
& .\practice\C05\.venv\Scripts\python.exe -m pip install -r .\learning\examples\C05\requirements.txt
```

PGPASSWORD нь process env-д түр plaintext болно; түүнийг log/AI prompt/repo-д оруулахгүй, дуусахад арилгана.
Бэлтгэх runtime нь C08-ын аль хэдийн тусгаарласан psycopg3.3.8 орчныг зөвхөн ажиллуулахад ашигласан; global package нэмээгүй.

## TEMP SQL ба binding шалгалт

Root-оос дараах нэг командыг `01_queries.sql`, `02_integrity.sql`, `03_plan.sql` тус бүрд filename сольж ажиллуул:

```powershell
& "$coursePgBin\psql.exe" -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 55441 -U lesson_student -d course_c05 -f .\learning\examples\C05\01_queries.sql
$env:COURSE_TEST_DSN = 'host=127.0.0.1 port=55441 dbname=course_c05 user=lesson_student'
& .\practice\C05\.venv\Scripts\python.exe .\learning\examples\C05\parameterized.py
Remove-Item Env:COURSE_TEST_DSN
```

Бодитоор ажилласан 3 SQL script:

- 01: filter2 ном; group Түүх1/2, Шинжлэх ухаан1/3, Хоосон0/0; NULL shelf Өгүүллэг.
- 02: duplicate/FK/negative гурван rejection PASS; SAVEPOINT rollback preserved=`t`.
- 03: TEMP10000 мөр; id query Index Scan actual rows1; title query Seq Scan. Plan/time өөрчлөгдөж болно.
- Parameterized: `PASS: punctuation remained data`; SQL-тэй төстэй текст өгөгдөл хэвээр, TEMP/rollback.

Эдгээр script session-ийн TEMP хүснэгт ашигладаг; хуучин table-ийг reset хийхгүй.

## Migration + dump + тусдаа restore

Зөвхөн source course_c05-д `c05_backup_fixture` schema байхгүй, target course_c05_restore хоосон үед:

```powershell
& "$coursePgBin\psql.exe" -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 55441 -U lesson_student -d course_c05 -f .\learning\examples\C05\04_backup_fixture.sql
& "$coursePgBin\pg_dump.exe" -h 127.0.0.1 -p 55441 -U lesson_student -d course_c05 --format=custom --schema=c05_backup_fixture --file=practice/C05/backup-demo.dump
& "$coursePgBin\pg_restore.exe" -h 127.0.0.1 -p 55441 -U lesson_student -d course_c05_restore --no-owner --no-privileges --exit-on-error practice/C05/backup-demo.dump
& "$coursePgBin\psql.exe" -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 55441 -U lesson_student -d course_c05_restore -f .\learning\examples\C05\05_restore_verify.sql
Get-FileHash -Algorithm SHA256 -LiteralPath .\practice\C05\backup-demo.dump
```

Нэг команд nonzero болсон бол дараагийнхыг ажиллуулахгүй; файл байгаа эсэх/connection database нэрээ шалга.
04 schema үүсгээд3 мөр бичнэ; additive edition migration хуучин3 мөрийг хадгална.
04 дахин ажиллахад schema exists алдаа өгнө; хуучныг дарж солихгүй.
05 зөвхөн target нэрийг зөвшөөрч rows3/sum5/minedition1, restored UNIQUE/CHECK хоригийг шалгана.
**5 SQL script бүгд ажилласан; custom dump/restore PASS**, source ба target утга/constraint таарсан.
Үүссэн QA archive `backup-demo.dump`2510byte; SHA256 `A3407D2B622668BD971CAFA7B6A5F75A616C24407E884A9DB6A1D7591695C749`.
Энэ archive нь зөвхөн synthetic schema; дахин dump хийхэд metadata/hash өөр байж болно.
Cross-version restore, offsite/encrypted backup, production disaster recovery, concurrency race энэ удаа шалгаагүй.

## Дуусгах

```powershell
Remove-Item Env:PGPASSWORD
& "$coursePgBin\pg_ctl.exe" -D .\practice\C05\pgdata stop -m fast
```

Зөвхөн өөрийн шинээр үүсгэсэн datadir-ийг stop хийнэ; Windows-ийн main service эсвэл өөр cluster-ийг зогсоохгүй.
Өгөгдлийн хавтас/backup-ийг автоматаар устгахгүй; дахин хэрэглэх/сэргээх нотолгоо хэвээр.
## Шинэ цэвэр орчны шалгалт — 2026-11-07

Өмнөх55439 cluster-ийг ашиглалгүй шинэ ignored QA datadir, loopback55443, `initdb --pwfile --auth=scram-sha-256`-аар эхэлсэн. Нууц файлыг initdb-ийн дараа устгасан; password-ийг хэвлээгүй. Native console prompt-уудыг хүн удирдаж үзсэн гэж мэдэгдээгүй: QA-д role password-ийг Psycopg-ийн SQL literal adaptation-аар тохируулсан.
Хязгаарлагдсан role-ийн NOSUPERUSER/NOCREATEDB/NOCREATEROLE батлагдсан; буруу password татгалзсан. Шинээр үүсгэсэн course_c05/course_c05_restore дээр дээрх5 SQL, custom dump ба restore pass. Student-ийн practice datadir, үндсэн service өөрчлөгдөөгүй. [Нууцгүй орчны тайлан](../../environment_checks.json)-д бодит mode ба хүрээ бий.

2026-11-07-нд [PostgreSQL initdb — pwfile/auth](https://www.postgresql.org/docs/18/app-initdb.html), [PowerShell Read-Host — AsSecureString](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/read-host)-ийг нээж prompt → түр файл → initdb → cleanup холбоог тулгасан. Автомат QA нь random password + түр pwfile хэрэглэсэн; хүнээр ажиллуулсан interactive prompt-ийн нотолгоо биш.

Дэлгэрэнгүй утга ба unsolved ажил: [C05-01](../../lessons/C05/C05-01.md), [C05-02](../../lessons/C05/C05-02.md), [C05-03](../../lessons/C05/C05-03.md).
