# 06 — Контейнер солигдоход өгөгдөл үлдэх ба нөөцөөс сэргээх

[Модулийн нүүр](README.md) · [Өмнөх: Compose](05-docker-compose.md)

**Нэмэлт лаборатори · 2026-11-12.** PostgreSQL18 official image-ийн mount зөрүү, persistence/restore-ийн нотолгоо дутсан олдворыг нөхнө. Доорх нь багшийн шинэ зохиомол жишээ; суралцагчийн хийсэн ажил биш. Нэгжийн цагийг урьдчилан таазлахгүй. 10 цаг/долоо хоног нь зөвхөн суултыг календарьд хуваарилна.

## 1. Зорилго — яг юуг шалгах вэ?

Номын тэмдэглэлийн хоёр мөрийг PostgreSQL-д хадгаллаа гэж бодъё. Түүнийг ажиллуулж буй контейнерийг шинээр үүсгэхэд мөрүүд байх ёстой. Гэхдээ нэг өдөр өгөгдлийн volume өөрөө гэмтвэл контейнерийг дахин үүсгэхэд хангалтгүй. Тэр үед өмнө нь тусад нь гаргасан archive-аас өөр volume-д сэргээж чаддаг байх хэрэгтэй.

| Бодит объект | Үүрэг | Энэ ажилд яаж ялгах вэ? |
| --- | --- | --- |
| `db` контейнер | PostgreSQL процесс ажиллуулна | Контейнерийн ID солигдоно |
| `dbdata` named volume | PostgreSQL-ийн өгөгдлийн файлуудыг хадгална | Контейнер шинээр үүссэн ч mount-ийн volume хэвээр |
| `notes.dump` archive | Нэг сангийн тухайн мөчийн schema/өгөгдлийг логик хэлбэрээр агуулна | Контейнерээс host-ийн `backups/` руу хуулна |
| `recovered` контейнер, `restoredata` volume | Archive-аас тусдаа санд сэргээнэ | `dbdata`-г огт mount хийхгүй |

Оролт нь хоёр зохиомол тэмдэглэл. Үйлдэл нь хадгалах → контейнерийг recreate хийх → агуулгыг шалгах → archive гаргах → өөр volume-д restore хийх. Гаралт нь сэргэсэн **яг агуулга**, schema-ийн чухал нөхцөл, дахин бичих боломж, алхам бүрийн нотолгоо байна.

Named volume нь container устах эрсдэлийг багасгана. Нэг host-ийн disk loss, сангийн буруу `DELETE`, эсвэл volume corruption-оос өөрөө нөөц болдоггүй. Энд host дээрх archive нь container-оос тусдаа; **өөр төхөөрөмж/байршлын disaster backup биш**. Хоёр volume нэг Docker host дээр байгаа нь хоёр failure domain гэсэн үг биш.

## 2. Эхлэх чадвар ба ажиллуулах хаалга

Өмнөх 03/05-ын image/container/volume, Compose service-ийн утгыг тайлбарлаж, SQL-ийн `CREATE TABLE`, `INSERT`, `SELECT`, primary key ба constraint-ийг уншиж чадна. Мэдэхгүй бол эхлээд хоёр мөртэй хүснэгтээр тэр хэсгийг нөхнө. Database admin-ийн бүтэн курс урьдчилан шаардахгүй.

PowerShell-д:

```powershell
docker version
docker compose version
```

`docker version`-ийн **Client ба Server** хэсэг хоёул амжилттай байх ёстой. `dockerDesktopLinuxEngine` pipe байхгүй эсвэл daemon connection алдаатай бол runtime хэсгийг эхлүүлэхгүй. Хүлээх гаралтыг цаасан дээр таамаглаж болно; үүнийг persistence/restore ажилласан нотолгоо гэж тэмдэглэхгүй. Энэ хичээл WSL идэвхжүүлэх, Docker reset хийх, үндсэн тохиргоо өөрчлөх заавар агуулаагүй.

Багшийн орчны 2026-11-12 шалгалт: Docker CLI 29.8.2 танигдсан; `desktop-linux` Server pipe байхгүй. Иймээс энэ файл дахь контейнер, SQL, backup/restore командыг **одоогоор Docker дээр гүйцэтгэж батлаагүй**. Доорх гаралт нь шалгах хүлээлт юм. Дараа нь ажиллуулахдаа орчин/огноо/бодит гаралтыг тусад нь хадгална.

## 3. Тусгаарласан сургалтын орчин

Энэ жишээнд host-ийн 5432 портыг publish хийхгүй. Хэрэглэгчийн үндсэн PostgreSQL, хуучин `mydb-data`, бусдын Compose project-ийг ашиглахгүй. Шинэ project ID бүр өөр volume үүсгэнэ.

Repository-ийн root-д PowerShell нээгээд энэ setup-ийг нэг удаа ажиллуулна:

```powershell
$cloudLabProject = 'cloud03-' + [guid]::NewGuid().ToString('N').Substring(0, 12)
$cloudLabRoot = Join-Path (Get-Location) ('practice/cloud03-persistence/' + $cloudLabProject)
if (Test-Path -LiteralPath $cloudLabRoot) { throw 'Шинэ хоосон хавтас шаардлагатай.' }
New-Item -ItemType Directory -Path $cloudLabRoot | Out-Null
New-Item -ItemType Directory -Path (Join-Path $cloudLabRoot '.secrets') | Out-Null
New-Item -ItemType Directory -Path (Join-Path $cloudLabRoot 'backups') | Out-Null
$cloudLabCompose = Join-Path $cloudLabRoot 'compose.yaml'
$cloudLabSecretBytes = New-Object byte[] 32
$cloudLabRng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$cloudLabRng.GetBytes($cloudLabSecretBytes)
$cloudLabRng.Dispose()
$cloudLabSecretPath = Join-Path $cloudLabRoot '.secrets/db-password.txt'
[System.IO.File]::WriteAllText(
    $cloudLabSecretPath,
    [Convert]::ToBase64String($cloudLabSecretBytes),
    (New-Object System.Text.UTF8Encoding($false))
)
@('.secrets/', 'backups/') | Set-Content -LiteralPath (Join-Path $cloudLabRoot '.gitignore')
$cloudLabProject
$cloudLabRoot
```

`$cloudLabRoot` нь суралцагчийн ажлын хавтас, `$cloudLabProject` нь Docker доторх тусгаар project-ийн нэр. Үүссэн нууц утгыг дэлгэц/чат/Git-д гаргахгүй. `.gitignore` нь өмнө нийтэлсэн secret-ийг устгадаг хамгаалалт биш. Файлд суурилсан local secret нь host-ийн filesystem permission-оос мөн хамаарна.

Хөдөлгүүр ажиллаж байгаа үед official image-ийг авч, энэ лабораторийн турш ижил digest ашиглана:

```powershell
docker pull postgres:18
if ($LASTEXITCODE -ne 0) { throw 'Image таталт амжилтгүй.' }
$cloudLabImage = [string](docker image inspect postgres:18 --format '{{index .RepoDigests 0}}')
if ($LASTEXITCODE -ne 0 -or $cloudLabImage -notmatch '@sha256:[0-9a-f]{64}$') {
    throw 'Official image-ийн digest-ийг баталгаажуулж чадсангүй.'
}
$env:CLOUD03_PG_IMAGE = $cloudLabImage.Trim()
$cloudLabImage
```

Tag `18` дараа нь өөр patch image зааж болно. Digest нь энэ удаа яг аль artifact хэрэглэснийг тогтооно; эмзэг байдалгүй гэсэн гэрчилгээ биш. Хуучин өгөгдөлтэй volume-ийг өөр major image-д холбож upgrade туршихгүй.

`$cloudLabCompose` замд `compose.yaml` үүсгээд дараахыг хадгал:

```yaml
services:
  db:
    image: ${CLOUD03_PG_IMAGE:?Set the verified image digest first}
    environment:
      POSTGRES_USER: cloud03_owner
      POSTGRES_DB: cloud03_demo
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets:
      - db_password
    volumes:
      - dbdata:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U cloud03_owner -d cloud03_demo"]
      interval: 2s
      timeout: 3s
      retries: 20
      start_period: 5s

  recovered:
    image: ${CLOUD03_PG_IMAGE:?Set the verified image digest first}
    environment:
      POSTGRES_USER: cloud03_owner
      POSTGRES_DB: cloud03_recovered
      POSTGRES_PASSWORD_FILE: /run/secrets/db_password
    secrets:
      - db_password
    volumes:
      - restoredata:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U cloud03_owner -d cloud03_recovered"]
      interval: 2s
      timeout: 3s
      retries: 20
      start_period: 5s

volumes:
  dbdata:
  restoredata:

secrets:
  db_password:
    file: ./.secrets/db-password.txt
```

Хоёр service ижил image, ижил сургалтын нууц хэрэглэсэн ч **өөр volume, өөр database**-тай. `POSTGRES_USER` initialization үед superuser үүсгэдэг тул `cloud03_owner` нь энэ тусгаар лабораторийн admin; production аппын role-ийн жишээ биш. Unix socket-оор `docker compose exec` дотроос хандах нь гаднаас password authentication ажиллаж байгааг шалгахгүй.

### PostgreSQL18-д яагаад mount-ийн зам ийм вэ?

`PGDATA` бол серверийн өгөгдлийн дэд хавтас. 18 official image-ийн default нь `/var/lib/postgresql/18/docker`. Volume-ийг түүний эцэг `/var/lib/postgresql` дээр mount хийнэ. Хэрэв 17-ийн `/var/lib/postgresql/data` жишээг зөвхөн image tag-ийг 18 болгож хуулбал хүссэн volume ба бодит data directory давхцахгүй. Startup татгалзах эсвэл өгөгдөл өөр volume-д очих эрсдэлтэй; таамгаар “хадгалагдсан” гэж дүгнэхгүй.

Дараах helper нь зөвхөн энэ project/file-ийг сонгож, Docker командын nonzero exit-ийг зогсоох алдаа болгоно. Шинэ Docker боломж биш; дараагийн урт командыг товчилж байна:

```powershell
function Invoke-Cloud03Compose {
    & docker compose --project-name $cloudLabProject --file $cloudLabCompose @args
    if ($LASTEXITCODE -ne 0) { throw 'Cloud03 Compose команд амжилтгүй; өмнөх алдааг шалга.' }
}
Invoke-Cloud03Compose config --quiet
Invoke-Cloud03Compose up -d --wait --wait-timeout 60 db
Invoke-Cloud03Compose exec -T db psql -X -U cloud03_owner -d cloud03_demo -At -v ON_ERROR_STOP=1 -c 'SHOW data_directory;'
$cloudLabBefore = [string](Invoke-Cloud03Compose ps -q db)
docker inspect $cloudLabBefore.Trim() --format '{{json .Mounts}}'
if ($LASTEXITCODE -ne 0) { throw 'Mount inspection амжилтгүй.' }
```

`SHOW`-ийн хүлээлт `/var/lib/postgresql/18/docker`; `Mounts` дотор named volume-ийн destination `/var/lib/postgresql`. `pg_isready` нь сервер холболт авах эсэхийг л шалгана; зөв хүснэгт/өгөгдөл/эрх байгааг дангаараа батлахгүй. `--wait-timeout 60` бол readiness шалгалтын timeout; суралцах хугацааны cap биш.

## 4. Багшийн worked example: хоёр мөр → шинэ контейнер

Энэ хэсгийн schema/мөрүүд нь багшийн бүрэн ажиллах жишээ. Төгсгөлийн өөрийн ажил нь өөр бүтэцтэй тул үүнийг шууд хуулснаар independent болохгүй.

```powershell
$cloudLabSeedSql = "CREATE TABLE notes (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, title text NOT NULL CHECK (length(title) > 0)); INSERT INTO notes (title) VALUES ('Flow notes'), ('Backup notes');"
Invoke-Cloud03Compose exec -T db psql -X -U cloud03_owner -d cloud03_demo -v ON_ERROR_STOP=1 -c $cloudLabSeedSql
$cloudLabReadSql = "SELECT string_agg(id::text || ':' || title, '|' ORDER BY id) FROM notes;"
$cloudLabExpected = '1:Flow notes|2:Backup notes'
$cloudLabActual = ([string](Invoke-Cloud03Compose exec -T db psql -X -qAt -U cloud03_owner -d cloud03_demo -v ON_ERROR_STOP=1 -c $cloudLabReadSql)).Trim()
if ($cloudLabActual -ne $cloudLabExpected) { throw 'Эхний агуулга хүлээлттэй таарсангүй.' }
$cloudLabActual
```

Зөвхөн `count(*) = 2` гэвэл буруу хоёр мөрийг анзаарахгүй. Энд ID ба title-ийг ID-аар тогтмол эрэмбэлж нэг мөр болгож тулгасан. Бодит том санд бүх өгөгдлийг чат/лог руу гаргахын оронд шаардлагад тохирсон count, invariant, checksum, түүврийн шалгалт сонгоно.

Одоо **volume-ийг үлдээгээд** контейнерийг шинээр үүсгэнэ. Ажиллуулахаас өмнө аль ID солигдох, аль өгөгдөл хэвээр байхыг бич:

```powershell
Invoke-Cloud03Compose up -d --wait --wait-timeout 60 --force-recreate --pull never db
$cloudLabAfter = ([string](Invoke-Cloud03Compose ps -q db)).Trim()
if ($cloudLabAfter -eq $cloudLabBefore.Trim()) { throw 'Контейнерийн ID солигдоогүй.' }
docker inspect $cloudLabAfter --format '{{json .Mounts}}'
if ($LASTEXITCODE -ne 0) { throw 'Recreate-ийн дараах mount-ийг шалгасангүй.' }
$cloudLabActual = ([string](Invoke-Cloud03Compose exec -T db psql -X -qAt -U cloud03_owner -d cloud03_demo -v ON_ERROR_STOP=1 -c $cloudLabReadSql)).Trim()
if ($cloudLabActual -ne $cloudLabExpected) { throw 'Recreate-ийн дараах өгөгдөл зөрөв.' }
$cloudLabActual
```

Recreate-ийн өмнө/дараах `Mounts`-ийн volume `Name` ижил, destination нь `/var/lib/postgresql` хэвээр гэдгийг мөн тулгаж тэмдэглэ. Container ID солигдсон, mount хадгалагдсан, агуулга таарсан гурван нотолгоог хамтад нь уншина. Disk failure тэссэн, backup зөв, production upgrade аюулгүй гэсэн дүгнэлт эндээс гарахгүй.

## 5. Archive-ийг контейнерээс тусад нь гаргах

`pg_dump` нь ажиллаж буй нэг database-ийн логик snapshot гаргана. `-Fc` нь `pg_restore`-оор унших custom archive, `-f` нь archive файл бичих зам. `/tmp/notes.dump` контейнерийн writable layer дээр байгаа учраас тэр файл дангаараа гадаад нөөц биш; дараа нь host руу хуулна.

```powershell
Invoke-Cloud03Compose exec -T db pg_dump -U cloud03_owner -d cloud03_demo -Fc --no-owner --no-privileges -f /tmp/notes.dump
$cloudLabArchive = Join-Path $cloudLabRoot 'backups/notes.dump'
Invoke-Cloud03Compose cp db:/tmp/notes.dump $cloudLabArchive
if ((Get-Item -LiteralPath $cloudLabArchive).Length -le 0) { throw 'Archive хоосон.' }
Get-FileHash -Algorithm SHA256 -LiteralPath $cloudLabArchive
Invoke-Cloud03Compose exec -T db pg_restore --list /tmp/notes.dump
```

Binary archive-ийг PowerShell-ийн `>`/text pipeline-аар дамжуулалгүй `-f` ба `compose cp` хэрэглэсэн. Файл хоосон биш, hash гарсан, archive list уншигдсан нь хэрэгтэй эхний шалгалт; database-ийг сэргээж болохыг хараахан батлахгүй.

Энд `--no-owner --no-privileges` хэрэглэсэн учраас production role/password/ownership/grant-уудыг бүрэн сэргээнэ гэж хэлэхгүй. Нэг database-ийн dump нь cluster-ийн бүх role, бусад database, external service, image/config/secret-ийн нөөц биш. Зөвхөн өөрийн үүсгэсэн trusted archive-ийг энэ жишээнд restore хийнэ: dump дотор гүйцэтгэгдэх SQL object байж болно.

## 6. Шинэ volume-д сэргээж агуулгыг тулгах

`recovered` service-ийг одоо анх удаа асаана. `dbdata`-г mount хийгээгүй учраас өгөгдөл гарвал archive-аас ирсэн байх ёстой. `Mounts`-ийн volume `Name` нь source-оос өөр, destination нь `/var/lib/postgresql` мөн гэдгийг тулгаад, `notes` table байхгүйг шалга:

```powershell
Invoke-Cloud03Compose up -d --wait --wait-timeout 60 recovered
$cloudLabRecoveredId = ([string](Invoke-Cloud03Compose ps -q recovered)).Trim()
docker inspect $cloudLabRecoveredId --format '{{json .Mounts}}'
if ($LASTEXITCODE -ne 0) { throw 'Restore target-ийн mount-ийг шалгасангүй.' }
$cloudLabEmptySql = "SELECT count(*) FROM pg_tables WHERE schemaname = 'public' AND tablename = 'notes';"
$cloudLabEmpty = ([string](Invoke-Cloud03Compose exec -T recovered psql -X -qAt -U cloud03_owner -d cloud03_recovered -v ON_ERROR_STOP=1 -c $cloudLabEmptySql)).Trim()
if ($cloudLabEmpty -ne '0') { throw 'Target нь шинэ хоосон сан биш; restore-г зогсоов.' }
Invoke-Cloud03Compose cp $cloudLabArchive recovered:/tmp/notes.dump
Invoke-Cloud03Compose exec -T recovered pg_restore -U cloud03_owner -d cloud03_recovered --exit-on-error --single-transaction --no-owner --no-privileges /tmp/notes.dump
$cloudLabRestored = ([string](Invoke-Cloud03Compose exec -T recovered psql -X -qAt -U cloud03_owner -d cloud03_recovered -v ON_ERROR_STOP=1 -c $cloudLabReadSql)).Trim()
if ($cloudLabRestored -ne $cloudLabExpected) { throw 'Сэргээсэн агуулга эхтэй таарсангүй.' }
$cloudLabRestored
```

`--exit-on-error` алдааг чимээгүй үргэлжлүүлэхгүй. `--single-transaction` нь энэ жижиг сэргээх ажлын SQL-ийг нэг transaction-д хийж, дутуу restore үлдээхээс сэргийлнэ. Шинэ target хоосон эсэх дээр зогссон бол хуучин target-ийг `--clean`/`DROP`-оор хүчээр арилгаад үргэлжлүүлэхгүй. Яагаад хоосон биш, аль project/volume сонгосноо эхлээд тогтооно.

Сэргэсэн сан нь зөвхөн уншигдах биш, дараагийн бичилтийг зөв үргэлжлүүлэх ёстой. Identity sequence-ийн үргэлжлэл ба primary/check constraint байгаа эсэхийг тусад нь шалга:

```powershell
$cloudLabConstraintSql = "SELECT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'notes'::regclass AND contype = 'p') AND EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'notes'::regclass AND contype = 'c');"
$cloudLabConstraints = ([string](Invoke-Cloud03Compose exec -T recovered psql -X -qAt -U cloud03_owner -d cloud03_recovered -v ON_ERROR_STOP=1 -c $cloudLabConstraintSql)).Trim()
if ($cloudLabConstraints -ne 't') { throw 'Primary/check constraint дутуу.' }
$cloudLabNewId = ([string](Invoke-Cloud03Compose exec -T recovered psql -X -qAt -U cloud03_owner -d cloud03_recovered -v ON_ERROR_STOP=1 -c "INSERT INTO notes (title) VALUES ('After restore') RETURNING id;")).Trim()
if ($cloudLabNewId -ne '3') { throw 'Identity sequence-ийн үргэлжлэл зөрөв.' }
```

Constraint байгааг каталогт харсан нь бүх буруу оролт татгалзагдана гэсэн баталгаа биш. Дараагийн өөрийн ажилд зориуд буруу оролт өгч **ямар SQL алдаа, ямар өөрчлөгдөөгүй төлөв** үлдсэнийг нотолно.

Дуусгаад зөвхөн энэ project-ийн контейнер/network-ийг зогсоож устгана; named volume ба host-ийн archive-ийг үлдээнэ:

```powershell
Invoke-Cloud03Compose down
Get-FileHash -Algorithm SHA256 -LiteralPath $cloudLabArchive
```

Энэ дадлагад `down -v`, volume prune, system prune хэрэглэхгүй. Сэргээх нотолгоог хянасны дараа лабораторийн volume-уудыг цэвэрлэх бол эхлээд project label, яг нэр, шаардлагатай нөөцөө тулгасан тусдаа maintenance ажил болгоно. Root/өөр project-ийн өгөгдөл устгах нь эндхийн шаардлага биш.

## 7. Дадлага ба өөрийгөө шалгах — хариуг энд өгөөгүй

Шинэ тусгаар project үүсгэ. Энэ удаа `books` ба `loans` гэсэн хоёр холбоотой хүснэгт зохио. `loans` нь байгаа номд л холбогдох foreign key, зээлэх хүний хоосон биш нэртэй байна. Дор хаяж гурван ном, хоёр зээлэлттэй өөрийн зохиомол өгөгдөл хэрэглэ.

1. Recreate-ийн өмнө ямар өгөгдөл, relation, constraint үлдэхийг урьдчилан бич. Mount/data directory/ID-ийг нотол.
2. Archive гаргаж host руу тусад нь хуул. Backup авсны дараа source санд нэг шинэ зээлэлт нэм.
3. Өөр volume дахь хоосон database-д archive-аас restore хий. Backup-ийн дараах мөр байхгүйг тайлбарла; source-ийн өнөөгийн row count-тай сохроор адилтгахгүй.
4. Content/foreign-key холбоо/identity-г шалга. Байхгүй номд зээлэлт нэмэхэд ямар алдаагаар татгалзаж, хэдэн мөр үлдсэнийг нотол. Алдааны текстийг production secret-тэй хольж хадгалахгүй.
5. Source унтарсан гэж төсөөлөөд archive, image digest, config/secret байхгүй үед юуг сэргээж чадах/чадахгүйг ялга. One-host restore нь host-loss backup баталгаа болохгүйг хэл.

**Hint 1:** recreate нь container ID-ийг, restore нь target volume/database-ийг өөрчилнө. Эдгээрийг тус тусын нотолгоогоор шалга.

**Hint 2:** бүх мөрийн count адил байх нь хангалтгүй; primary key, title/name, relation ба backup авсан мөчийн хязгаарыг хамт тулга.

**Hint 3:** foreign key алдаа гарсан нь зөв negative result байж болно. Алдаа гарах ёстой кейс ба environment холбогдохгүй алдааг ялга.

Багш суралцагчийн хүснэгт/SQL/шинэ case-ийн шийдлийг оролдлогоос өмнө бичихгүй. Бүрэн шийдэл хүссэн бол тусламж авсныг ялгаж өгнө.

## 8. Үнэлгээ, суултын хил, хадгалах нотолгоо

| Суулт | Унших/хийх хүрээ | Гаралт ба зогсох шалгуур |
| --- | --- | --- |
| 1 · Объект ба setup | 1–3 | Container/volume/archive/restore target-ийг өөрийн үгээр ялгасан; daemon/mount хаалга эсвэл яг blocker тодорхой |
| 2 · Persistence | 4 | ID солигдсон, mount хэвээр, яг хоёр мөр recreate-ийн дараа таарсан бодит гаралт |
| 3 · Backup/restore | 5–6 | Host archive hash, fresh target, restore exit, content/constraint/sequence шалгалтын гаралт |
| 4 · Бие даан шилжүүлэх | 7 | Хоёр table/foreign key, backup-point ба шинэ мөрийн ялгаа, negative case, өөр нөхцөлд хамгаалалт |

Энэ хүснэгт нь дөрвөн хатуу уулзалтаар дуусгах cap биш; гацсан bridge, feedback эсвэл runtime орчноор суулт нэмнэ. Дараагийн удаа container vs volume vs archive-ийг тэмдэглэлгүй сэргээнэ. Хожмын шинэ case-д backup дараах write эсвэл target буруу mount-тай нөхцөлийг тайлбарлуулна; бодит дараах нотолгоогүйгээр retained гэж бүртгэхгүй.

Тэнцэх зайлшгүй нөхцөл: зөв mount ба source/target тусгаарлалт; recreate-ийн агуулга; тусдаа archive; **хоосон өөр volume** дахь restore; агуулга/constraint/identity ба negative result; backup-point хязгаар; ажиллуулаагүй/failed алхмыг нуухгүй байх. Хугацаа эсвэл хуудас дууссанаар тэнцүүлэхгүй.

Ажлын тэмдэглэлд project/path, огноо, Docker Client/Server/Compose хувилбар, image digest, source/target mount, SQL хүлээлт/бодит үр дүн, archive hash, алдааны кейс, авсан hint, үлдсэн хилээ бич. Нууц файл/утгыг хавсаргахгүй. Багшийн жишээ ажиллуулсан нь өөрийн шинэ ажлыг independent хийсэн гэсэн үг биш; энэ материалыг бэлтгэсэн явдлаар root PROGRESS-д ахиц нэмэхгүй.

## 9. Дүгнэлт ба эхийн шалгалтын хил

Контейнер дахин үүсгэхэд өгөгдөл үлдсэнийг шинэ ID, ижил volume, таарсан SQL агуулга гурваар шалгана. Нөөцийг сэргээж болох эсэхийг archive файл байгаагаар дүгнэхгүй: өөр volume дахь хоосон санд restore хийж, backup авсан мөчийн агуулга, constraint ба дараагийн identity утгыг тулгана. Энэ хоёр шалгалт өөр failure-г хамардаг.

2026-11-12-нд одоо нээж шалгасан, дарааллаар нь өөрчилж хэрэглэсэн эхүүд:

- [PostgreSQL official image](https://hub.docker.com/_/postgres) — `PGDATA`, `POSTGRES_USER`, `_FILE`, initialization sections. 18+ mount өөрчлөлт ба lab admin-ийн эрхийг тулгасан.
- [Docker volumes](https://docs.docker.com/engine/storage/volumes/) — named volume lifecycle, backup/restore. Манай хоёр volume/нэг archive-ийн жишээг шинээр зохиосон.
- [Compose up](https://docs.docker.com/reference/cli/docker/compose/up/) — `--force-recreate`, mounted-volume preservation, `--wait`, `--pull`; [Compose cp](https://docs.docker.com/reference/cli/docker/compose/cp/) — service container ба local file copy.
- [PostgreSQL18 SQL Dump](https://www.postgresql.org/docs/18/backup-dump.html) — нэг database-ийн consistent snapshot ба format-ийн ялгаа; [pg_restore](https://www.postgresql.org/docs/18/app-pgrestore.html) — archive restore, error/transaction, trusted-source boundary.
- Context7 `/docker/docs` — `compose down` default named-volume preservation ба secrets. Official source холбоосыг давхар тулгасан. `pg_dump` CLI reference URL шууд fetch хийхэд timeout/cache алдаатай байсан; SQL Dump ба `pg_restore`-ийн нээгдсэн хэсэгт тулгасан, нээгдээгүй хуудсыг verified гэж хэлээгүй.

2026-11-12 статик QA: PowerShell-ийн 10 code block AST parser-аар алдаагүй; YAML нь тусгаар temporary файл, synthetic digest/secret placeholder-тай `docker compose config --quiet` шалгалтад exit 0 өгсөн. Temporary fixture-ийг дараа нь арилгасан; image татаж, контейнер асаагаагүй.

Статик шалгалт ба Docker runtime тусдаа. YAML/PowerShell-ийн бүтэц зөв байлаа ч daemon, PostgreSQL initialization, data persistence, `pg_dump`/`pg_restore`-ийн бодит гаралтыг орлуулахгүй. `pg_dump --help`/`pg_restore --help`, image digest, CLI/server хувилбарыг ажиллуулах орчинд дахин тулгана. Бодит run хийгдэх хүртэл Docker runtime шалгуур хүлээгдсэн байна.

➡️ Дараагийн модуль: [Kubernetes-ийн ойлголт ба архитектур](../04-orchestration-kubernetes/README.md)
