# A02 — CSV, SQL staging, bounded batch replay ба тусдаа restore

Энэ бол жинхэнэ локал CSV уншилт ба SQLite memory DB-ийн transaction/backup demo.
Remote API/PostgreSQL/queue/worker/streaming job хэрэгжүүлээгүй.
Хичээл: [A02-01](../../lessons/A02/A02-01.md), [A02-02](../../lessons/A02/A02-02.md), [A02-03](../../lessons/A02/A02-03.md).

- `source.csv`: зохиомол a=10, b=-2, a=10; эх файл өөрчлөгдөхгүй.
- `extract_source.py`: тогтсон UTF-8 CSV header; parsed canonical rows; malformed row-г JSON-safe raw_fields болгон хадгална.
- `pipeline.py`: source/digest manifest, staging, target, rejected, checkpoint нэг transaction-д.
- `test_*.py`: extraction, rejection, replay, changed source, version, rollback, constraint, CLI, тусдаа restore.

Repo root-оос:

```powershell
& C:\Python314\python.exe -X utf8 learning/examples/A02/extract_source.py
& C:\Python314\python.exe -X utf8 learning/examples/A02/pipeline.py
& C:\Python314\python.exe -X utf8 -m unittest discover -s learning/examples/A02 -p 'test_*.py'
```

2026-11-06, Python 3.14.3: ажилласан; 12 тест OK.
CSV → staged=3, target rows=1, sum=10, rejected=1, checkpoint=3.
Commit өмнө зориуд тасалбал бүгд 0; replay-ийн дараа тогтмол үр дүн; тусдаа restore matches=True.
Restore дараа primary key constraint хэвээр байсныг шалгасан.
Extra CSV column нь None key үүсгээд canonical sorting эвдэж байсныг шинэ унасан тест илрүүлсэн.
Malformed fields-ийг pair tuple-д хадгалж unexpected-fields rejection болгоод зассан.

**Бүх passed rows нэг bounded transaction-д commit болно.**
Алдаа гарвал бүх batch rollback; checkpoint persisted mid-stream progress биш.
Бодит disk restart/chunk resume/worker lease тусдаа хэрэгжүүлэлт ба тест шаарддаг.
`fingerprint` нь parsed rows-ийн canonical JSON hash, raw source bytes checksum биш.
Report-ийн checkpoint нь source position-уудын нийлбэр; олон file дамнасан resume cursor биш.
Target-ийн ижил ID/ижил amount давхардлыг үл нэмнэ; өөр amount бол conflict rejection.
Зөвхөн schema v1 дэмжинэ; v2 adaptation/retirement-ийг lesson-д тодорхой жишээгээр төлөвлөсөн, кодлоогүй.
DB гурван connection бүгд memory-д; process дуусахад арилна. Үндсэн сан/file/volume өөрчлөхгүй.

Бодит gate-д source completeness, API pagination, persisted checkpoint, PostgreSQL isolation/constraint, data-quality alert орно.
Dump-аа тусдаа DB-д restore хийж count/sum/constraint/metadata/replay/permission тулгах шаардлага үлдэнэ.
Энэ prototype-ийн тестүүд суралцагчийн executable source ≥80% coverage ба mandatory cases-ийг орлохгүй.
Хэмжсэн coverage/орчныг [BUILD_STATUS](../../BUILD_STATUS.md)-аас тулга; шинэ dependency хэрэггүй.
