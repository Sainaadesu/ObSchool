# C03 · Тооллого, бүтэц, граф, хэмжилт

AI-ийн synthetic examples; W1 duplicate илрүүлэх бие даасан бүтээлийг хийсэн гэж үзэхгүй.
Бэлтгэх шалгалт: **2026-11-06, Python3.14.3**, dependency нэмээгүй.
Root-оос:

```powershell
& 'C:\Python314\python.exe' .\learning\examples\C03\counting.py
& 'C:\Python314\python.exe' -X utf8 .\learning\examples\C03\structures.py
& 'C:\Python314\python.exe' -X utf8 .\learning\examples\C03\graph.py
& 'C:\Python314\python.exe' -m unittest discover -s .\learning\examples\C03 -p test_examples.py -v
```

Бодит үр дүн: accepted2/total4/percent50; foundTrue/duplicateTrue; queue эхний/stack сүүлийн; recursive sum13.
BFS A,B,C,D; DFS reachable A,B,C,D; dependency order read,clean,report.
**7 unittest method PASS**: count/empty/invalid, search boundaries, duplicate methods, recursion, cycle/disconnected/unknown node, CLI гаралт ба benchmark-ийн шошго.
Timing нь хоёр duplicate аргыг 300 unique string input-д тус бүр10 удаа, repeat3 хэмжинэ.
Бэлтгэх нэг сорилд pairwise0.020488s, set0.000055s per10 runs; яг тоо орчноос өөрчлөгдөнө.
Аль ч timing-ийг зөв хариуны тестийн оронд хэрэглээгүй; тогтмол хурдны босго шаардахгүй.

`contains_sorted`-ийн caller эрэмбэтэй input хангана; эрэмбэгүйг дотор нь шалгадаггүй.
`sum_recursive` slicing нь O(n²) хүртэл нэмэлт хуулалттай; их data-д loop сонго.
BFS-ийн immutable copy нь textbook optimal хэрэгжүүлэлт биш; O(V+E) гэж энэ кодын timing-ийг тайлагнахгүй.
Queue-ийн зөвхөн өөрийн local state-ийг удирдана; caller-ийн collection-ийг өөрчлөхгүй.
Load test/production graph/машин хоорондын хурдны ерөнхий дүгнэлт хийгээгүй.
Хичээл: [C03-01](../../lessons/C03/C03-01.md), [C03-02](../../lessons/C03/C03-02.md), [C03-03](../../lessons/C03/C03-03.md).
