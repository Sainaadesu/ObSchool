# PAR-06 · Scalability, Amdahl, measurement

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **serial fraction-ийн speedup хилийг тооцож давтагдсан benchmark-ийг шударгаар тайлагнана**. Сууриа шалгах жижиг ажил: нийт10 секундын2 секунд нь заавал serial бол үлдсэн8 секундыг2 worker-д ideal хуваахад хэд болохыг бод. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Нийт хугацааны s хувь нь parallel болж чадахгүй, үлдсэн1−s нь P worker-д төгс хуваагдана гэсэн ideal model авъя. Normalized хугацаа s+(1−s)/P; speedup S(P)=1/[s+(1−s)/P]. Энэ нь fixed workload-ийн Amdahl загвар. s нь долоо хоногийн сурах цаг биш, serial runtime fraction юм.

s=.2,P=2 үед duration .6, speedup≈1.667. P→∞ үед speedup≤1/s=5. Гэвч serialization, contention, worker start нэмэгдвэл бодит speedup үүнээс бага байж болно. Input хэмжээ өөрчлөгдвөл s ч өөрчлөгдөж болно; нэг хэмжилтийн s бүх workload-д тогтмол биш.

Benchmark эхлээд output equality-г шалгаж, дараа1/2/боломжтой worker count-ийг олон давталтаар ижил input-д хэмжинэ. Raw times, machine/runtime/build, background load, warm-up, aggregation болон хэмжсэн boundary-г report-д хадгал. Хурдассангүй гэдэг зөв үр дүнг нуугаагүй тайлан нь буруу хурдны claim-ээс үнэ цэнтэй.

## Багшийн алхамчилсан жишээ

Багшийн model serial2s, parallel8s. P1→10s;P2→6s;P4→4s;P∞→2s. Speedup1,1.667,2.5,5. Нэмэлт worker start3s байвал P2 total9s болж speedup1.11; жижиг workload-д бүр удааширч болно.

Actual benchmark-д median(serial)/median(parallel) гэсэн ratio хэрэглэсэн бол энэ aggregation-аа бич. Хамгийн хурдан parallel run-ийг хамгийн удаан serial run-тай харьцуулах нь unfair selection.

## Хязгаар ба түгээмэл алдаа

Amdahl нь ideal fixed-size model, real performance theorem биш. Efficiency=S/P гэсэн ratio өндөр байсан ч absolute latency зорилго хангаагүй байж болно. Нэг machine-ийн тоог бүх төхөөрөмжид шилжүүлэхгүй.

## Чиглүүлэгтэй дадлага

s=.1 ба.4 үед P2/4/8-ийн ideal speedup хүснэгт бод. Дараа actual fixture-д repeated1/2 worker run хийж model ба ажиглалтыг тусад нь үзүүл.

**Hint 1:** Serial fraction-ийг1−s хэсэгтэй нийлүүлж normalized total гарга.

**Hint 2:** Correctness fail run-ийг “хамгийн хурдан” гэж тайлагнахгүй.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Шинэ input size эсвэл expensive merge requirement нэм. Raw benchmark ба model таамаг зөрсөн шалтгаанд measurement, overhead, workload гэсэн өөр тайлбаруудыг шинжил.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/PAR/PAR-06/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **Amdahl variables/units/assumptions,1/2 worker repeat evidence, baseline equality, raw timing ба honest non-speedup report**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «worker хязгааргүй болсон ч serial fraction яагаад speedup-ийг хязгаарлах вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [OpenCilk concepts](https://www.opencilk.org/doc/tutorials/opencilk-concepts/) — Strands and knots; Work and span; Speedup and parallelism. 2026-11-12-нд нээж шалгасан хүрээ: dependency DAG, work/span-ийн текст; OpenCilk суулгаагүй.
- [NVIDIA CUDA Best Practices](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html) — Assessing Your Application; Amdahl’s Law; Data Transfer Between Host and Device; Memory Optimizations. 2026-11-12-нд нээж шалгасан хүрээ: 13.5 баримтын хэмжилт, serial fraction ба transfer өртгийн хэсэг.
- [Python3.14 time](https://docs.python.org/3.14/library/time.html) — time.perf_counter; time.perf_counter_ns. 2026-11-12-нд нээж шалгасан хүрээ: elapsed monotonic performance counter; бодит benchmark boundary тусдаа.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд бодит ProcessPoolExecutor-ийн 2 worker integration, serial equality, empty/uneven partition, worker TypeError ба shutdown-ийн дараах дахин run шалгав. Serial/1/2 worker, chunk 8/32 гэсэн 15 cold benchmark run бүгд oracle-тай таарсан. Энэ нь нэг Windows CPU-ийн synthetic workload; GPU/kernel, hardware counter, бодит shared-state race stress, бүх төхөөрөмжийн scalability шалгаагүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [PAR-07](PAR-07.md).
