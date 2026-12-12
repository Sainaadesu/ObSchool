# A04 — W6 release evidence ба failure drill-ийн загвар

Энэ хавтас W6 capstone-ийн full solution биш.
[W6_TEMPLATES.md](W6_TEMPLATES.md) нь хэрэгцээ/design, metric, CI/release, runbook, review-д бөглөх загвар.
[release_gate.py](release_gate.py) нь synthetic latency percentile ба missing evidence шалгах жижиг функц.
Хичээл: [A04-01](../../lessons/A04/A04-01.md), [A04-02](../../lessons/A04/A04-02.md), [A04-03](../../lessons/A04/A04-03.md).

Repo root-оос:

```powershell
& C:\Python314\python.exe -X utf8 learning/examples/A04/release_gate.py
& C:\Python314\python.exe -X utf8 -m unittest discover -s learning/examples/A04 -p 'test_*.py'
```

2026-11-06, Python 3.14.3: synthetic mean=109ms, nearest-rank p95=1000ms; 9 тест OK.
Нэмэлт boundary шалгалтыг эхлээд унагаад NaN/Infinity/bool/text/сөрөг observation, буруу fraction/target-ийг ил алдаа болгох validation нэмсэн. `percentile()` зөвхөн хоосон бус list/tuple дахь finite int/float утга авна; timeout/дутуу хэмжилтийг 0 гэж солихгүй.
20 хугацаа нь кодод бичсэн зохиомол тоо; ямар ч бодит HTTP/DB load generate/measure хийгээгүй.
Gate-ийн True утгууд ард бодит evidence байгааг өөрөө батлахгүй.
Scalar coverage field нь W6-ийн шаардлагатай line/branch/function/statement coverage тайлангийн орлуулга биш.
Gate нь coverage range ба missing evidence үзүүлэх prototype; actual release automation биш.

Суралцагч `practice/W6/` эсвэл checkpoint repo-д өөрийн 60–90 цагийн бүтээл гаргана.
Зайлшгүй: data flow/reconciliation, two-user permission, concurrency/replay, tests/coverage, failure/restore, runbook.
AI зөвхөн хэмжсэн ашигтай үед үлдэнэ; baseline/prototype comparison-оор decline AI хийж болно.
Өөрийн commit/config/commands/raw load results, CI run, review, шинэ requirement-ийн тайлбарыг тусад нь бүрдүүл.
Хүний review/real users/live CI/API/cloud/public publish хийгдээгүй бол `not performed` гэж бич.
Зохиомол template бөглөсөн нь бодит хэрэглэгч, production load, cloud deployment болсон гэсэн үг биш.
Ногоон prototype тест learner-ийн ≥80% source coverage, mandatory permission/data integrity gate-ийг орлохгүй.
Хэмжсэн хүрээг [BUILD_STATUS](../../BUILD_STATUS.md)-аас тулга; энд шинэ dependency шаардахгүй.

## A04-04 — агуулгын нэмэлт гүүр

[Хичээл](../../lessons/A04/A04-04.md) · [Ажиллах шинэ жишээ](quality-bridge/README.md). Бодит loopback HTTP raw latency/error/throughput ба business correctness-ийг ялгах. Runtime/орчны шалгасан хүрээг тус жишээний README-ээс тулга.
