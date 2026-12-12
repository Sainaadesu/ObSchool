# C11 · Health, Compose, CI, restore-ийн бэлтгэл

Health нь Python stdlib fixture; Compose-ийн DB нь volume харуулах тусдаа service, web түүнтэй холбогдоогүй. Эдгээр нь W3-ийн бэлэн production deployment биш.

## Шууд ажиллах localhost smoke

```powershell
& C:\Python314\python.exe -X utf8 learning/examples/C11/smoke.py
```

Python3.14.3 дээр live200, ready200/not-ready503, missing404-ийг шалгаж `PASS: live, ready, not-ready, 404; processes stopped` гарсан. Smoke нь зөвхөн loopback дээр OS-ийн сонгосон ephemeral port-ыг child-оос авч хэрэглэнэ; parent-ийн COURSE_HOST-ийг өвлөж public bind хийхгүй. HTTPError response-ийг ч хааж, өөрийн process-уудыг зогсооно.
Гараар ажиллуулахад `health.py` нь loopback8181 сонсоно. Query/credential-ийг log-д оруулахгүй. Ready нь flag; бодит DB health биш.

`python -m unittest discover -s learning/examples/C11 -p test_smoke.py -v` командаар **5 тест pass**: ResourceWarning-гүй CLI, parent env өөрчлөхгүй loopback/ephemeral child, бодит HTTP-ийн200/503/404, entrypoint-ийн bound port/KeyboardInterrupt cleanup, parent-ийн буруу HTTP proxy-оос үл хамаарах локал probe. Coverage-ийн бодит хүрээ/дүнг [BUILD_STATUS](../../BUILD_STATUS.md)-д нэгтгэсэн. Child process-ийг force-stop хийх coverage өөрөө flush хийхгүй тул handler-ийг мөн process доторх бодит HTTP тестээр шалгасан. Шалгаагүй timeout/алдагдсан startup/kill fallback-ийн зам үлдсэн; 100% бүтэн систем гэж үзэхгүй.

## Docker хэрэгтэй үед

Compose Linux engine шаардлагатай. Бэлтгэлд `docker compose ... config --quiet` pass; Linux engine pipe олдоогүй тул build/up/restart/volume runtime шалгаагүй.
Хэрэглэхээр бол зөвхөн demo secret-ээ local ignored файлд үүсгэ; энэ утгыг source/log/chat-д бүү хэвлэ:

```powershell
$taskBytes=[byte[]]::new(32)
$taskRng=[System.Security.Cryptography.RandomNumberGenerator]::Create()
$taskRng.GetBytes($taskBytes)
$taskRng.Dispose()
[Convert]::ToBase64String($taskBytes) | Set-Content -LiteralPath learning/examples/C11/course-db-password.txt -Encoding ascii
docker compose -f learning/examples/C11/compose.yml config --quiet
docker compose -f learning/examples/C11/compose.yml up --build -d
docker compose -f learning/examples/C11/compose.yml ps
```

`course-db-password.txt` gitignore/dockerignore-д орсон; local file permission ба secret-ийн lifecycle-ийг өөрөө хариуцна. `POSTGRES_USER=course_demo` нь image bootstrap admin; app-ийн production limited role гэж үзэхгүй. Web non-root бөгөөд host порт loopback-only; DB host port гаргаагүй.
`course_data` volume-ийг хадгалж stop хийхэд `docker compose ... down`; ердийн stop-д `-v` нэмж data устгахгүй. Энэ fixture-ийн DB-г C05/C08 student cluster-тэй холихгүй.

## CI ба backup-ийн хил

`ci.example.yml` нь sample; repo-ийн `.github/workflows/` дотор өөрийн зорилгод тааруулж байж hosted CI болно. Python-only sample-д PostgreSQL service/URL байхгүй тул real-DB тест skip; бүтэн database CI gate биш.
Бодит W3-д тусдаа temporary DB integration job, frontend typecheck/test/build/E2E ба зөвшөөрлийн gate нэмнэ. Энэ багцыг нийтлэх/PR үүсгэх/secret байршуулах ажил хийгдээгүй.
Restore-ийн student setup: [C05 README](../C05/README.md); яг алхам/target хамгаалалт: [C11-03](../../lessons/C11/C11-03.md).
Бодит QA-д PostgreSQL18.6-ийн шинэ course_c08_restore-д source-ийн1 мөр/pages2, exact row hash, CHECK/NOT NULL/PK/UNIQUE, identity5/true таарсан. Энэ нь өөрийн W3/production restore биш.
Linux/systemd, Docker daemon, public DNS/TLS/proxy, hosted CI/cloud, бодит incident/load энэ бэлтгэлийн runtime нотолгоонд байхгүй. Хичээлийн command ба архитектурын тайлбар бий; сурах үед өөрийн орчинд батална.

Хичээл: [C11-01](../../lessons/C11/C11-01.md), [C11-02](../../lessons/C11/C11-02.md), [C11-03](../../lessons/C11/C11-03.md).

## C11-04 — агуулгын нэмэлт гүүр

[Хичээл](../../lessons/C11/C11-04.md) · [Шинэ ажиллах жишээ](quality-bridge/README.md). Бодит ажиллуулсан хүрээ, source/coverage ба pending Linux/Docker/hosted CI-г тус README/report-оос тулга.

## C11-05 — агуулгын нэмэлт гүүр

[Хичээл](../../lessons/C11/C11-05.md) · [Шинэ ажиллах жишээ](quality-bridge/README.md). Бодит ажиллуулсан хүрээ, source/coverage ба pending Linux/Docker/hosted CI-г тус README/report-оос тулга.
