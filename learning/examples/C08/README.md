# C08 · Python API, SQL, token-ийн тусдаа жишээнүүд

Энд `api.py` нь үнэ тооцох API, `db_demo.py` нь SQL transaction/idempotency, `tokens.py` нь auth primitives. Гурвыг өөрчлөлтгүй асаагаад бүрэн W3 автоматаар холбогдохгүй. Өөрийн W3-ыг дараа нь `practice/`-д бүтээнэ.

## Зөвхөн энэ модулийн орчин

Root-оос, шинэ орчинд:

```powershell
& C:\Python314\python.exe -m venv learning/examples/C08/.venv
& learning/examples/C08/.venv/Scripts/python.exe -m pip install -r learning/examples/C08/requirements.lock
& learning/examples/C08/.venv/Scripts/python.exe -m pip check
```

Энэ компьютерт isolated env бэлтгэгдсэн; global Python-д суулгаагүй. `requirements.lock` нь бодитоор хэрэглэсэн хувилбарууд. Starlette-ийн шинэ TestClient-д httpx2 шаардлагатай хувилбарыг нэмснээр өмнөх deprecation warning арилсан. Бэлтгэлд pip check цэвэр.

```powershell
& learning/examples/C08/.venv/Scripts/python.exe -m uvicorn api:app --app-dir learning/examples/C08 --host 127.0.0.1 --port 8188
```

`http://127.0.0.1:8188/docs` дээр POST `/quote`-д `{"pages":2}` өгвөл amount200; 0/101/text/bool буруу input422; `/printers/2`404. Энэ API нь дан тооцоо, DB хадгалдаггүй. Terminal-ийн өөрийн process-ийг Ctrl+C-ээр зогсооно.

```powershell
& learning/examples/C08/.venv/Scripts/python.exe -m pytest learning/examples/C08/test_api.py learning/examples/C08/test_tokens.py -q
```

**5 тест pass**: API boundary/error, password verify, хоёр хэрэглэгчийн token, signature/claim/expiry/revocation. Тестүүд random key үүсгэдэг; repo-д production key байхгүй. RAM revocation нь restart, олон worker, зэрэг logout-ийн зөв ажиллагааны баталгаа биш. Бодит W3-д атомик persistent revoke/session store хэрэгтэй.

Бүх өөрийн executable source-ийг хамруулах нэмэлт шалгалт, **C08 хавтсанд**:

```powershell
& .\.venv\Scripts\python.exe -m coverage run -m pytest -q
& .\.venv\Scripts\python.exe -m coverage report
```

DB URL өгөөгүй орчинд **10 pass, 1 DB skip**. Нэмэлт 5 кейс нь parameter binding, driver алдаа transaction context ба caller-д хүрэх, CLI replay/conflict болон буруу DB-д бичихээс өмнө зогсох гэрээг mock driver-аар шалгана. `.coveragerc` нь `api.py`, `db_demo.py`, `tokens.py` гурвыг бүгдийг хамарна: 51/51 statement, 6/6 branch буюу100%. Mock contract шалгалт бодит SQL engine-ийн шалгалтыг орлохгүй; бодит PostgreSQL үр дүнг доор тусад нь бүртгэсэн. `coverage-results.json` нь энэ локал хэмжилтийн тайлан.

## Бодит PostgreSQL хэсэг

Эхлээд [C05-ийн шинэ isolated cluster](../C05/README.md)-ийг бэлтгэ: student port55441, limited `lesson_student`, шинэ `course_c08`. Password-ийг тэндхийн secure prompt/session аргаар өг; URL/history/source-д бүү хий.
`001_print_jobs.sql`-ийг **шинэ хоосон course_c08**-д нэг удаа ажиллуул. Existing хүснэгтийг drop/reset хийхгүй.
Дараах PostgreSQL командыг root `C:\Users\sotgo\full-stack` хавтсаас ажиллуул; coverage-ийн C08 хавтсанд үлдсэн бол эхлээд root руу буц.

```powershell
$taskPgBin='C:\Program Files\PostgreSQL\18\bin'
& "$taskPgBin\psql.exe" -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 55441 -U lesson_student -d course_c08 -f learning/examples/C08/001_print_jobs.sql
if ($LASTEXITCODE -ne 0) { throw 'Schema initialization failed; do not reset an existing DB' }
$env:COURSE_C08_DB_URL='postgresql://lesson_student@127.0.0.1:55441/course_c08'
& learning/examples/C08/.venv/Scripts/python.exe -X utf8 learning/examples/C08/db_demo.py
& learning/examples/C08/.venv/Scripts/python.exe -m pytest learning/examples/C08/test_db.py -q
```

`PGPASSWORD` session env-ээс password авч болно; дуусахад `Remove-Item Env:PGPASSWORD` болон `Remove-Item Env:COURSE_C08_DB_URL` хийнэ.
Бэлтгэлийн QA нь **өөр 55439 cluster** байсан: migration pass, demo `pages2/same_resultTrue/conflict_rejectedTrue`, бодит rollback **1 тест pass**. Ижил key/өөр payload-д `None` буцсаныг API нь409 гэж гэрээндээ хөрвүүлнэ.
DB URL өгөөгүй бол тэр ганц DB тест **skip**; энэ нь pass эсвэл DB ажилласны баталгаа биш. Үндсэн DB/сургалтын хуучин data-г ашиглаагүй.
Production auth/login UI, rate limit, persistent multiworker revocation, TLS, public hosting энэ fixture-ийн баталсан хүрээнд орохгүй.

Хичээл: [C08-01](../../lessons/C08/C08-01.md), [C08-02](../../lessons/C08/C08-02.md), [C08-03](../../lessons/C08/C08-03.md).

## C08-04 — агуулгын нэмэлт гүүр

[Хичээл](../../lessons/C08/C08-04.md) · [Шинэ ажиллах жишээ](quality-bridge/README.md). Бодит ажиллуулсан хүрээ, source/coverage ба pending Linux/Docker/hosted CI-г тус README/report-оос тулга.
