# PAR · Бодит process pool ба хязгаарласан benchmark

[Курс](../README.md). `parallel_words.py`-ийн contract:input нь string-үүд,tokenization нь whitespace `split`,case-sensitive. Worker-ийн result parent-д immutable merge хийнэ.0..4 биш **1..4workers**,positive integer chunk size. Shared counter ашиглаагүй.

Working directory:энэ хавтас. Windows spawn-д module top-level function болон main guard чухал.

```powershell
C:\Python314\python.exe -X utf8 -m unittest -v test_parallel_words.py
C:\Python314\python.exe -X utf8 benchmark.py
```

Actual tests:empty/uneven chunks,serial/parallel equality,real2 worker call,worker TypeError propagation,pool cleanup-ийн дараах дахин run. Unit test worker function-ийг parent-д мөн шууд шалгасан. Coverage-ийн worker доторх activity автоматаар instrument хийгдсэн гэж тайлагнахгүй;parent function tests ба integration call-ийн нийлсэн хүрээ.

Benchmark:128documents,тус бүр512 token;serial/1/2workers;process-д chunk8/32;config бүр3coldrun. Үр дүн бүр serial oracle-тай таарсан. Boundary нь input generation-гүй боловч pool start,serialization,count,merge,shutdown орсон end-to-end. Serial oracle-г л warm-up болгосон;process pool бүр cold эхэлдэг. Энэ нь steady-state hot-pool benchmark биш.

[Raw timings](../../../research-notes/finish-cs-benchmark-stdout.txt)-д Python/platform/input/config/repetition/seconds/correct багана бий. Жижиг synthetic workload-д process хувилбар serial-оос удаан байж болно;энэ нь зөв ажиглалт. Нэг төхөөрөмжийн дүнг all-CPU scalability claim болгохгүй. GPU/CUDAkernel,cache hardware counters,real shared-state stress run ажиллуулаагүй. PAR-04race нь deterministic handtrace;PAR-07GPU нь mechanism/timeline-ийн материал.
