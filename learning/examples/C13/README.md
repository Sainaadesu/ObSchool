# C13 — W5-ийн шаардлага ба review-ийн загвар

Энэ хавтас W5-ийн бүтэн app/шийдэл агуулахгүй.
[W5_TEMPLATES.md](W5_TEMPLATES.md) нь суралцагч өөрийн асуудал/нотолгоогоор бөглөх баримт.
[review_case.py](review_case.py) нь acceptance-ийн таван талбар байгаа эсэхийг л шалгана.
«works well» гэсэн муу шалгуур бичсэн ч талбарын presence-ээр утгын чанар батлагдахгүй.

Хичээл: [C13-01](../../lessons/C13/C13-01.md), [C13-02](../../lessons/C13/C13-02.md), [C13-03](../../lessons/C13/C13-03.md).
Repo root-оос:

```powershell
& C:\Python314\python.exe -X utf8 learning/examples/C13/review_case.py
& C:\Python314\python.exe -X utf8 -m unittest discover -s learning/examples/C13 -p 'test_*.py'
```

2026-11-06, Python 3.14.3: missing given/when/failure гэж demo гаргасан; 4 тест OK.
Тестэд бүрэн criterion, missing/blank/wrong type, CLI-ийн honest review status орсон.
Код нь ямар ч remote issue/PR үүсгэхгүй, файл засахгүй, хэрэглэгчид message илгээхгүй.
Бодит хэрэглэгч, хүнээр README дагуулсан rehearsal, human review энэ бэлтгэлд хийгдээгүй.
AI review нь хүний хамтын ажил болсон гэсэн нотолгоо биш.

Суралцагчийн өөрийн ажил `practice/W5/` эсвэл checkpoint-д нэрлэсэн repo-д байна.
40–60 цагийн scope, нэг гол domain rule, нэг бүтэн урсгал, өөрчлөгдсөн шаардлагаа өөрөө сонго.
Runtime/test/runbook/demo, source/license/attribution, assisted/independent нотолгоог ялга.
Хуучин бүртгэлийн жишээг хуулж бие даасан W5 гэж тооцохгүй.
Prototype checker-ийн ногоон тест нь W5-ийн unit/integration/E2E, ≥80% coverage, permission/integrity gate-ийг орлохгүй.
Хэмжсэн хүрээ ба бэлэн байдлыг [BUILD_STATUS](../../BUILD_STATUS.md)-аас тулга.
