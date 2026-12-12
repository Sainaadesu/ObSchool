# PAR-05 · Locality, memory bandwidth, granularity

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **chunk granularity, data transfer ба memory locality-ийн өртгийг хэмжилтийн төлөвлөгөөнд тусгаарлана**. Сууриа шалгах жижиг ажил: ажил1ms, илгээх өртөг2ms бол нэг task-ийн нийт хугацааг бод. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Өчүүхэн task-ийг10000 удаа worker рүү илгээвэл бодохоос илүү queue/serialization-д цаг зарцуулж болно. Chunk томруулахад overhead багасах ч цөөн том chunk worker-уудын ачааллыг тэнцвэргүй болгоно. Granularity гэдэг нь нэг scheduling unit-д хэр их бодит ажил багтаасны хэмжээ.

Locality нь ойролцоо эсвэл сая хэрэглэсэн өгөгдлийг дахин ашиглах боломж. CPU cache-д багтах өгөгдөл ба memory bandwidth-аас хамаарах stream-ийн performance өөр байж болно. Энэ механизмийг “cache сайн” гэсэн нэрээр орлуулахгүй: ямар byte хаанаас хэдэн удаа уншигдаж байгааг асуу.

Benchmark-д input generation, serialization, worker start, compute, merge-ийг тусдаа хэмжиж болно. Гэхдээ нийлбэр end-to-end хугацааг мөн хадгал. Component timings давхцаж байвал зүгээр нэмээд total гэж болохгүй. Chunk sweep нь ижил input/worker/runtime дээр chunk size-ийг л өөрчилж нөлөөг ажиглана.

## Багшийн алхамчилсан жишээ

Багшийн зохиомол model:100 item, тус бүр1ms compute, task dispatch2ms. Нэг item/task бол100 task→200ms dispatch;10 item/task бол10 task→20ms. Харин нэг100item chunk нь parallel worker-уудыг ашиглахгүй. Эдгээр нь model тоо; бодит Python хэмжилт биш.

Document lengths [1,1,1,100] үед count-based хоёр chunk [1,1] ба[1,100] ачаалал2/101. Work estimate-аар өөр хуваарилбал1+1+1 ба100 боловч ганц урт document өөрөө split болохгүй тул span-ийн хил үлдэнэ.

## Хязгаар ба түгээмэл алдаа

Нэг chunk size бүх input/device-д хамгийн сайн биш. Memory bandwidth saturation-д worker нэмэх нь хурдасгахгүй байж болно. Component-only timing-ийг end-to-end гэж нэрлэхгүй.

## Чиглүүлэгтэй дадлага

Ижил input-д chunk size1/8/64, worker2 гэсэн sweep төлөвлө. Warm-up,3-аас олон давталт, raw duration, median, output-equality багана гарга.

**Hint 1:** Generation-ийг хэмжилтээс гадна гаргасан бол хоёр хувилбарт хоёул адил байлга.

**Hint 2:** Тэгш item count биш work size-ийг ч ажигла.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Input хэмжээ10 дахин болон document-length skew нэмэгдсэн шинэ нөхцөлд өмнөх chunk сонголт хэвээр эсэхийг шалга. Шалтгаан ба туршаагүй memory/cache таамгийг ялга.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/PAR/PAR-05/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **chunk sweep raw data, ижил baseline/input, end-to-end boundary, skew/serialization/locality таамаглалыг хэмжилтээс ялгасан**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «chunk хэт жижиг ба хэт том хоёр нь яагаад өөр шалтгаанаар удааширч болох вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Python3.14 concurrent.futures](https://docs.python.org/3.14/library/concurrent.futures.html) — Executor Objects; ProcessPoolExecutor; Future.result; shutdown. 2026-11-12-нд нээж шалгасан хүрээ: process-pool, map ба exception/resource contract; суусан Python3.14.3-ыг тусад нь шалгасан.
- [NVIDIA CUDA Best Practices](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html) — Assessing Your Application; Amdahl’s Law; Data Transfer Between Host and Device; Memory Optimizations. 2026-11-12-нд нээж шалгасан хүрээ: 13.5 баримтын хэмжилт, serial fraction ба transfer өртгийн хэсэг.
- [Python3.14 time](https://docs.python.org/3.14/library/time.html) — time.perf_counter; time.perf_counter_ns. 2026-11-12-нд нээж шалгасан хүрээ: elapsed monotonic performance counter; бодит benchmark boundary тусдаа.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд бодит ProcessPoolExecutor-ийн 2 worker integration, serial equality, empty/uneven partition, worker TypeError ба shutdown-ийн дараах дахин run шалгав. Serial/1/2 worker, chunk 8/32 гэсэн 15 cold benchmark run бүгд oracle-тай таарсан. Энэ нь нэг Windows CPU-ийн synthetic workload; GPU/kernel, hardware counter, бодит shared-state race stress, бүх төхөөрөмжийн scalability шалгаагүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [PAR-06](PAR-06.md).
