# PAR-08 · Тооцооны бүтээл ба хамгаалалт

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **parallel бүтээлийн зөв байдал, performance ба өөрчилсөн нөхцөлийн тайланг нэгтгэн хамгаална**. Сууриа шалгах жижиг ажил: baseline, partition, merge, worker/resource contract-аа сэргээ. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Эцсийн бүтээл нь зөв serial програм, хоёр partition strategy, bounded process execution болон benchmark report-ийг нэгтгэнэ. Нэг шинэ хэмжээ/partition/precision нөхцөлд хуучин зөв байдал ба хурдны таамаг хэвээр эсэхийг шалгана. Correctness report ба performance report хоёр тусдаа шийдвэрт хариулдаг.

Contract нь normalization, output order, integer/float policy, empty input, uneven chunks, worker error, cleanup-г хамарна. Tests нь эхлээд correctness ба failure-ийг барина. Benchmark нь зөв ажилласан хувилбаруудын ижил boundary-г харьцуулна. Хурдны төлөө failed task-ийг чимээгүй алгассан implementation-ийг зөв гэж үзэхгүй.

Шинэ precision шаардлага floating-point reduction-ийн дарааллыг чухал болгож болно. Exact equality боломжгүй үед tolerance-аа домэйноос үндэслэж, absolute/relative error-ийг тодорхойл. Tolerance-г test pass болгохын тулд хэт томруулж болохгүй. Parent result merge сонгосон нь external file/DB side effect-ийн баталгаа биш.

## Багшийн алхамчилсан жишээ

Багш word count-аас average word length рүү өөрчилжээ. Worker зөвхөн mean буцаавал uneven chunks дээр PAR-02-ийн алдаа дахин гарна. Sum length ба count буцааж parent-д нэгтгэвэл шинэ requirement зөв болно. Benchmark шинэ merge metadata/serialization-ийг мөн хэмжих ёстой.

Report: exact input seed/file, runtime/machine, worker/chunk, raw times, correctness result, median speedup, тайлбарласан overhead, туршаагүй GPU/өөр төхөөрөмж гэсэн мөртэй. Өмнөх хуучин benchmark-ийг шинэ behavior-ийн үр дүн мэт бүү ашигла.

## Хязгаар ба түгээмэл алдаа

Coverage≥80% нь race-free/deadlock-free/scalability proof биш. Нэг machine-д хурдсаагүйгээс parallel computing ерөнхийдөө хэрэггүй гэж дүгнэхгүй.

## Чиглүүлэгтэй дадлага

Contract→test→output ба hypothesis→benchmark→decision гэсэн хоёр mapping байгуул. Хоосон/uneven/error/cleanup/precision зайлшгүй кейсийг шалга.

**Hint 1:** Хоёр хувилбар яг ижил normalization/output contract-тай эсэхийг тулга.

**Hint 2:** Шинэ requirement-д хуучин timer boundary зөв хэвээр эсэхийг шалга.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Багшийн mean жишээнээс өөр input skew, partition эсвэл precision шаардлага сонго. Correctness regression, actual repeated benchmark, шинэ decision ба хожмын race/transfer recall-тай хамгаал.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/PAR/PAR-08/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **serial/parallel equality,2 partition strategies, empty/uneven/failure/cleanup, repeated raw benchmark, new condition ба coverage/runtime scope**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «correctness ба performance report яагаад хоёр тусдаа дүгнэлттэй байж болох вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [OpenCilk concepts](https://www.opencilk.org/doc/tutorials/opencilk-concepts/) — Strands and knots; Work and span; Speedup and parallelism. 2026-11-12-нд нээж шалгасан хүрээ: dependency DAG, work/span-ийн текст; OpenCilk суулгаагүй.
- [Python3.14 concurrent.futures](https://docs.python.org/3.14/library/concurrent.futures.html) — Executor Objects; ProcessPoolExecutor; Future.result; shutdown. 2026-11-12-нд нээж шалгасан хүрээ: process-pool, map ба exception/resource contract; суусан Python3.14.3-ыг тусад нь шалгасан.
- [NVIDIA CUDA Best Practices](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html) — Assessing Your Application; Amdahl’s Law; Data Transfer Between Host and Device; Memory Optimizations. 2026-11-12-нд нээж шалгасан хүрээ: 13.5 баримтын хэмжилт, serial fraction ба transfer өртгийн хэсэг.
- [Python3.14 time](https://docs.python.org/3.14/library/time.html) — time.perf_counter; time.perf_counter_ns. 2026-11-12-нд нээж шалгасан хүрээ: elapsed monotonic performance counter; бодит benchmark boundary тусдаа.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд бодит ProcessPoolExecutor-ийн 2 worker integration, serial equality, empty/uneven partition, worker TypeError ба shutdown-ийн дараах дахин run шалгав. Serial/1/2 worker, chunk 8/32 гэсэн 15 cold benchmark run бүгд oracle-тай таарсан. Энэ нь нэг Windows CPU-ийн synthetic workload; GPU/kernel, hardware counter, бодит shared-state race stress, бүх төхөөрөмжийн scalability шалгаагүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [Курсийн төгсгөлийн шалгуур](../CHECKPOINT.md).
