# A01 · Хоёр бодит PostgreSQL connection, нэг суудал

Энэ нь AI-ийн бэлтгэсэн зохиомол арга хэмжээний **ажилладаг сургалтын жишээ**. Суралцагчийн W5/W6-ийн шийдэл, authentication/API эсвэл production booking service биш.
Хичээл: [A01-04](../../../lessons/A01/A01-04.md). Өмнөх [Python симуляц](../README.md)-ийг өөрчлөхгүй; түүний загварыг бодит DB transaction-тай харьцуулна.

## Оролт → ажиллагаа → үр дүн

`school-a` сургуулийн `talk` уулзалтад нэг суудал үлдсэн. `reader-a` ба `reader-b` хоёр тусдаа DB connection-оор хүсэлт гаргана.

- Буруу замд хоёр connection `remaining=1` уншсан хойно үргэлжлүүлэх хаалт нээнэ. Хоёр баталгаа үүсэхэд эцсийн тоо `0` хэвээр байна.
- Зөв замд нөөцийг `remaining >= quantity` нөхцөлтэй нэг `UPDATE`-аар багасгана. Яг нэг `confirmed`, нөгөө нь `sold_out`.
- `(tenant, user, key)` нь өмнөх хүсэлтийг танина. Event ба quantity нь хүсэлтийн утга; ижил key, өөр утга бол `Conflict`. Ижил хүсэлт дахин ирэхэд өмнөх receipt-ийг буцаана.
- Seat өөрчлөлт ба receipt нэг transaction-д commit хийнэ. Түр `pending` нь transaction доторх claim; жишээний үйлдэл түүнийг эцсийн үр дүнгүй commit хийх замгүй. Хүснэгтэд дурын SQL бичих эрхтэй хүн энэ application дүрмийг зөрчиж чадна.
- Бодит `40001` ба `40P01` abort-ийг тусад нь зориуд үүсгэж, **шинэ connection дээр бүх transaction** дахин ажилласныг backend PID/read trace-аар харуулна.

## Файлууд

| Файл | Үүрэг |
| --- | --- |
| [booking_db.py](booking_db.py) | Баталгаажуулсан immutable Request/Receipt; connection guard; атомик захиалга; хязгаартай transaction retry |
| [001_fixture.sql](001_fixture.sql) | Зөвхөн шинэ `a01_bridge` schema; events, receipts, буруу замын баталгаа, counter |
| [lab_scenarios.py](lab_scenarios.py) | Хоёр connection-ий зориудын дараалал: bad/good/same-key/serialization/deadlock |
| [test_booking_db.py](test_booking_db.py) | Unit: оролт, DSN, retry budget/төрөл, transaction бүр шинэ connection |
| [test_postgres.py](test_postgres.py) | Бодит PostgreSQL integration: oversell, replay/conflict/scope, rollback, serialization/deadlock |
| [qa_cluster.py](qa_cluster.py) | Windows дээр шинэ тусгаарласан cluster үүсгэх → бүх тест → тайлан → зөвхөн өөрийн cluster stop |

## Локал ажиллуулах

Эхлээд файлуудыг унш. Жишээний runner нь тогтсон **127.0.0.1:55457**, шинэ random `.qa/<run>/data`, `course_a01_quality` database, `a01_student` limited role ашигладаг. Энэ port эзлэгдсэн бол ажил эхлэхгүй. `hostaddr` мөн loopback; main port `5432`, remote/localhost/service/options/password агуулсан дурын DSN-ийг app зөвшөөрөхгүй. Schema/table нэрс тогтсон, хүсэлтийн утга SQL parameter-ээр дамжина.

Одоогийн workspace-д суусан PG18 болон C08-ын тусгаарласан Psycopg/coverage орчныг ашиглана; бүх stack давхар суулгахгүй. Root PowerShell-оос:

```powershell
& 'C:\Program Files\PostgreSQL\18\bin\postgres.exe' --version
& .\learning\examples\C08\.venv\Scripts\python.exe -X utf8 -m unittest discover -s .\learning\examples\A01\quality-bridge -p test_booking_db.py
& .\learning\examples\C08\.venv\Scripts\python.exe -X utf8 .\learning\examples\A01\quality-bridge\qa_cluster.py
```

`qa_cluster.py` нь Windows PG18 binaries-ийн замыг тодорхой заасан. Өөр компьютерт энэ зам/орчин байхгүй бол [C05-ын тусгаарласан орчны заавар](../../C05/README.md)-аар шинэ сургалтын орчин бэлтгэнэ. Main service рүү нэр/port сольж холбохгүй. Шинэ өөрийн орчны замыг тохируулсны дараа runner-ийн guard ба bootstrap хоёрыг **хамт** шинэчилж review хийнэ.

Runner password-уудыг process дотор random үүсгэнэ. Bootstrap admin password-ийг зөвхөн түр `--pwfile`-д өгөөд `initdb`-ийн дараа арилгана. Student password тухайн process/child process-ийн environment-д түр байна; history/командын argument/тайланд хэвлэхгүй. OS-ийн тухайн хэрэглэгчийн эрхтэй процессоос бүх нууцыг хамгаалсан гэсэн баталгаа биш. DB-ийн login нь сургалтын limited role; жинхэнэ аппын хэрэглэгчийн authentication биш.

Server шинээр үүссэн process мөн эсэхийг `postmaster.pid`, Popen PID, `SHOW data_directory`-аар тулгасны **дараа** role/DB үүсгэнэ. Тест зөвхөн тэр шинэ DB-д fixture хүснэгтүүдийг цэвэрлэдэг. Main Windows service болон learner practice-д хүрэхгүй. Дуусахад яг өөрийн datadir-ийг `pg_ctl ... stop -m fast` хийнэ; datadir/log-ийг устгахгүй. Нууц random credential-ийг тайланд хадгалахгүй тул хуучин QA cluster-ийг автоматаар дахин ашиглахгүй.

`A01_TEST_DSN` байхгүй үед `test_postgres.py` **алдаатай дуусна**. Unit-only шалгалтыг DB concurrency PASS гэж нэрлэхгүй. Docker/cloud шаардлагагүй.

## Ажилласан үр дүн — 2026-11-12

Python 3.14.3, Psycopg 3.3.8, PostgreSQL 18.6, coverage.py 7.17.2 дээр шинэ SCRAM cluster ашиглаж **14 тест давсан**. [Нууцгүй runtime тайлан](qa-result.json) ба [coverage](coverage-results.json) нь тухайн run-ийн бодит нотолгоо. Backend PID, аль хүсэлт түрүүлэх, хугацаа өөр run-д өөрчлөгдөнө.

| Кейс | Шалгасан үр дүн |
| --- | --- |
| Хоёул 1 уншсан буруу зам | Хоёр өөр PID; `remaining=0`, confirmations `2` |
| Хоёр өөр хүсэлт | Хоёр connection BEGIN хийсний дараа зэрэг үргэлжилнэ; нэг confirmed, нэг sold_out; remaining `0` |
| Ижил scoped key зэрэг дахих | Ижил хоёр receipt, хадгалсан receipt `1`, нөлөө `1` |
| Commit болсон үр дүнг дараа нь дахин авах | Шинэ connection өмнөх receipt-ийг авсан; network тасралт өөрөө үүсгээгүй |
| Ижил key, өөр event/quantity | Conflict; seat дахин багасахгүй |
| Өөр user/tenant | Тусдаа key scope; tenant-ийн нөөц тусдаа |
| Seat update дараа receipt update алдах | Зориудын DB trigger-ийн алдаагаар хоёулаа rollback; remaining `1`, receipt `0` |
| Serializable counter | Бодит `40001`, retry нь хуучин `0`-ийг ашиглаагүй, шинээр `1` уншаад final `2` |
| Эсрэг lock дараалал | Бодит `40P01`, нэг victim rollback; бүтэн retry дараа counter `[2,2]` |

Coverage-ийн executable scope нь `booking_db.py` ба `lab_scenarios.py` бүх эх. SQL-ийн behavior-ийг бодит integration тестээр шалгасан. Test/bootstrap administration, стандарт сан/Psycopg dependency нь coverage denominator биш. Тайланд statement/line болон branch-ийг хэмжинэ; function-call coverage-ийг тусдаа хэмжээгүй. Хувь нь зайлшгүй өгөгдлийн кейсүүдийг орлохгүй.

## Загварын хил

`Request.user/tenant` нь зохиомол, урьдчилан баталгаажсан identity гэж үзсэн. Browser-ийн дурын user/tenant-ийг бодит service шууд итгэж болохгүй; эрхийг request бүрд server талд тусад нь шалгана.
Receipt нь хадгалах хугацаанд л dedupe хийнэ; энэ жишээ receipt устгах автомат хугацаагүй. Sold-out receipt мөн хуучин шийдвэрээ буцаана: дараа суудал нэмэгдвэл шинэ үйлдэлд **шинэ key** хэрэгтэй. `remaining_at_decision` нь одоогийн үлдэгдлийн query биш.
Network timeout/connection loss нь commit болсон эсэх нь тодорхойгүй байж болно. `OperationalError`-ийг энэ generic retry автоматаар давтахгүй; caller өмнөх scoped key-ээр receipt-ийг дахин шалгах урсгал шийднэ. Яг ямар нэгтгэсэн домэйн дүрэмтэйгээс хамаарч unique violation-ийн retry тусгай үндэслэл шаардаж болно; энэ lab зөвхөн хоёр abort code-ийг автоматаар retry хийнэ.
Нэг нөөцийн атомик update нь олон event/олон мөрийн бүх invariant-ийг хамгаалах амлалт биш. Server restart/process kill, HTTP response таслалт, live олон worker deployment, high-load fairness, replica/failover, offsite restore туршаагүй. Network call/email-ийг transaction callback дотор хийдэггүй: retry нь гаднын нөлөөг давтаж болох учир тусдаа durable ажлын загвар шаардлагатай үед судална.
