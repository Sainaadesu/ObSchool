# C06 · Хүснэгт, статистик, давтагдах тайлан

AI-ийн synthetic worked examples; W2-оос гурван асуулттай learner тайлангийн шийдэл биш.
Бэлтгэх шалгалт **2026-11-06, Python3.14.3**, pandas3.1.1 зөвхөн `learning/examples/C06/.venv`-д суусан.
Transitive requirements: numpy2.5.4, python-dateutil4.0.0, tzdata2026.6; global Python өөрчлөөгүй.

Root-оос standard-library хэсэг:

```powershell
& 'C:\Python314\python.exe' .\learning\examples\C06\stats.py
& 'C:\Python314\python.exe' -X utf8 .\learning\examples\C06\report.py
& 'C:\Python314\python.exe' -m unittest discover -s .\learning\examples\C06 -p test_examples.py -v
```

Бодит гаралт: count5/mean10/median3/range36, P(late).30, P(late|rainy).50.
Report A5/B1, нэг # нэг ширхэг гэсэн text bar, input hash, group split PASS(no model trained).
**6 unittest method PASS**: statistics normal/single/empty, probability valid/zero/invalid, grouping valid/empty/negative/text, CLI тайлан/давтагдах гаралт.

Зөвхөн pandas хэрэгтэй үед тусдаа орчин бэлтгэ:

```powershell
& 'C:\Python314\python.exe' -m venv .\practice\C06\.venv
& .\practice\C06\.venv\Scripts\python.exe -m pip install -r .\learning\examples\C06\requirements.txt
& .\practice\C06\.venv\Scripts\python.exe -X utf8 .\learning\examples\C06\pandas_demo.py
& .\practice\C06\.venv\Scripts\python.exe -m unittest discover -s .\learning\examples\C06 -p test_pandas_demo.py -v
```

Бэлтгэхдээ ижил requirements-тай examples-ийн isolated орчноор ажиллуулсан.
Pandas бодит үр дүн: Түүх rows2/known1/sum2.0; Уран зохиол1/1/3.0; missing1/rows3; Улаанбаатар08:00+08:00.
**5 pandas unittest method PASS**: summary/source unchanged, count error, all-missing sum≠0, invalid key/conflicting duplicate/timezone/lookup key multiplicity, CLI denominator/timezone гаралт.
`summarize` нь raw dataframe-ийг inplace өөрчлөхгүй; exact duplicate нэг мөр л хасна.
`min_count=1` нь бүх unknown бүлгийг0 болгохгүй; unknown label-ийг чимээгүй хаяхгүй.
`.venv` ба `__pycache__` generated local files; эх материал/learner бие даасан ажил биш.
Энэ suite гаднын dataset/license/бодит population/causal claim/ML training/production plot export-г батлахгүй.
Text bar нь графикийн утга тайлбарлах жижиг механизм; тайлангийн publication-quality зураг бэлэн болсон гэж үзэхгүй.
Хичээл: [C06-01](../../lessons/C06/C06-01.md), [C06-02](../../lessons/C06/C06-02.md), [C06-03](../../lessons/C06/C06-03.md).

## C06-04 — агуулгын нэмэлт гүүр

[Хичээл](../../lessons/C06/C06-04.md) · [Ажиллах шинэ жишээ](quality-bridge/README.md). Нэг эхээс нэр/нэгж/n/missing тайлбартай хоёр график PNG/SVG экспортлох. Runtime/орчны шалгасан хүрээг тус жишээний README-ээс тулга.
