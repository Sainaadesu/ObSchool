# A04 — Бодит HTTP хэмжилтийн багшийн гүүр

[Хичээл A04-04](../../../lessons/A04/A04-04.md). Энэ нь W6-ийн бэлэн шийдэл биш. Зохиомол үйлчилгээ рүү бодит TCP/HTTP хүсэлт илгээж, timing/status/errors-ийг тоолно. Үйлчилгээний өгөгдөл, business invariant нь сургалтын жижиг fixture; бодит аппын зөв ажиллагаа эсвэл production capacity батлаагүй.

## Ажиллуулах

Repo root-оос, Python 3.14-ийн standard library хангалттай:

```powershell
& C:\Python314\python.exe -X utf8 learning/examples/A04/quality-bridge/load_lab.py --requests 20 --workers 2
& C:\Python314\python.exe -X utf8 -m unittest discover -s learning/examples/A04/quality-bridge -p 'test_*.py'
```

Эхний команд өөрийн `127.0.0.1` ephemeral server-ийг асааж, `/summary` руу GET хийнэ; дараа нь server/thread/socket-оо хаана. Existing application/DB-д хүрэхгүй. `/slow` нь тогтмол бага delay, `/fail` нь 503, `/wrong` нь HTTP200 боловч count4 буцаана. Зөв contract-ийн count3-тай харьцуулах шалгалт нь HTTP status-аас тусдаа гэдгийг тест харуулдаг.

Өөрийн локал, зөвшөөрсөн, read-only endpoint-оо тусад нь ажиллуулсан үед л `--url http://127.0.0.1:PORT/path` өгнө. 1–100 хүсэлт, 1–8 worker, 0.05–2 секундийн socket operation timeout зөвшөөрнө. Энэ нь лабораторийн resource guard болохоос сургалтын цагийн cap биш. Remote/localhost/DNS нэр, userinfo, fragment, proxy, redirect, auth header, request body, retry дэмжихгүй. Query filter байж болно; URL-д secret бүү хий. Тайлангийн target нь зөвхөн origin; path/query-г орхино, command history/server log-ийн нууцлалыг үүгээр батлахгүй.

## Тайланг зөв унших

- `observations`: оролдлого бүрийн бодит `duration_ms`, HTTP status эсвэл transport/timeout/error төрөл.
- `all_attempts_ms`: амжилттай ба алдаатай бүх дууссан оролдлогын latency; `success_ms` нь зөвхөн 2xx/no-error.
- HTTPError дээр status failure илрэнгүүт body-г бүрэн уншихгүйгээр хаадаг. Тиймээс алдааны duration нь failure detection хүртэлх; бүх мөрийг full-body completion latency гэж ижилсүүлэхгүй.
- `completed_attempts_per_second` ба `successful_requests_per_second` тусдаа. Бүгд алдаа бол success distribution `null`; 0 мс гэж зохиохгүй.
- Worker завтай болохоор дараагийн хүсэлт эхэлдэг **closed-loop** workload. Client executor queue-д хүлээсэн хугацаа request latency-д ороогүй; бүх run-ийн throughput-д орсон.
- `timeout` нь blocking socket operation-ийнх; нийт ханын хугацааны hard deadline биш. Slow-drip body-ийн хугацааг бүрэн хязгаарлах хэрэгсэл биш. Зөвхөн өөрийн ойлгомжтой fixture/read-only тестэд хэрэглэнэ.
- 2xx нь payload/business rule/permission/data integrity зөв гэсэн баталгаа биш. `/wrong` кейс үүнийг зориуд харуулна.

## Бодит шалгалт

2026-11-12, Python3.14.3: **16 unittest PASS**; бодит loopback HTTP, 503/404, redirect-not-followed, хэт том response, timeout/transport mapping, URL/budget guard, percentile/error accounting, CLI fixture, 200-but-wrong-business-result, path/query-г тайланд хэвлэхгүй regression орсон.

Эхний RED: implementation байхгүй үед ModuleNotFoundError; GREEN дараа нь 11/14 тест. Шинэ fixture failure case эхлээд `errors=0` гэж унасан; endpoint behavior-ийг нэмээд 15 тест ногоон болсон. Бүтээлийн кодыг test expectation-д хуурамчаар тааруулалгүй, behavior-ийг хэрэгжүүлсэн.

`coverage.json` нь coverage.py7.17.2-аар зөвхөн `load_lab.py`-ийн line/branch-ийг хэмжсэн; vendor/tests/generated exclusion байхгүй (test file нь source scope-д ороогүй). Function coverage тусдаа гардаггүй. Exact хувийг JSON-оос тулга; ≥80%-ийг хангасан. QA tool тусдаа `learning/course-quality-review/.qa-venv`-д, global Python-д суулгаагүй.

`measured-demo.json` нь бодит 20 хүсэлтийн raw үр дүн. Хугацаа/port нь run бүрд өөр; нэг удаагийн fixture timing-ийг таны аппын SLA, DB хүчин чадал, production benchmark гэж хэрэглэхгүй. Тест/coverage нь domain invariant, permission, restore-ийн тусдаа сорилыг орлохгүй.
