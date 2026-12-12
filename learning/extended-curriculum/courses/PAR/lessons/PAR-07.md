# PAR-07 · GPU model, SIMT, transfer ба branching

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **CPU/GPU timeline, host/device ба SIMT branching/transfer trade-off-ийг тайлбарлана**. Сууриа шалгах жижиг ажил: өгөгдлийг төхөөрөмж рүү зөөх, тооцоолох, буцаах гурван алхам зур. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Мянган тоонд ижил үйлдэл хийх ажил GPU-д тохирч болох ч input CPU санах ойд байвал эхлээд төхөөрөмжид очно. CPU ба түүнтэй ойр memory-г host, GPU ба memory-г device гэж нэрлэдэг загвар хэрэглэе. Нэг end-to-end ажилд transfer, kernel launch, compute, result transfer бүгд орно.

CUDA SIMT-д олон thread ижил kernel program-ийг өөр өөр index дээр ажиллуулна. Thread-ууд block, block-ууд grid-д зохион байгуулагдана. Warp-ийн thread-ууд өөр branch сонговол замуудын ажиллагаа гүйцэтгэлийн өртөг нэмэгдүүлж болно; SIMD-тэй төстэй боловч яг ижил execution model гэж үзэхгүй.

GPU-д олон independent, хангалттай том, memory access нь тохиромжтой ажлууд ашигтай байж болно. Жижиг input, host-device байнга round-trip, их sequential dependency эсвэл branching-тэй ажилд давуу тал үгүй байж болно. Төхөөрөмжийн нэр/их core count-оос шууд хурдны claim хийхгүй.

## Багшийн алхамчилсан жишээ

Багшийн зохиомол timeline: host→device4ms, kernel1ms, device→host4ms, launch/setup1ms; нийт10ms. CPU serial6ms бол kernel-only1ms-ийг6-тай харьцуулж6× гэж хэлэх нь буруу; end-to-end GPU удаан. Өгөгдөл device дээр үлдээд100 kernel давтагдвал transfer amortize болох өөр scenario гарна.

Thread0 index0, thread1 index1 дээр y[i]=2*x[i] бодно. Нэг thread бүх массивыг хийх биш index assignment-ээр тусдаа элемент авна. Bounds check үгүй бол grid input-аас олон thread-тэй үед out-of-range үүснэ.

## Хязгаар ба түгээмэл алдаа

Энэ курс GPU driver/toolkit эсвэл kernel run хийсэн гэж тэмдэглэхгүй. Device-ийн coherent/unified memory сонголт host/device copy дүрсийг өөрчилж болно; сонгосон төхөөрөмжийн баримтаар дахин тулга.

## Чиглүүлэгтэй дадлага

Хоёр workload-д CPU/GPU end-to-end timeline зур: нэг жижиг array, олон давтагдсан том batch. Transfer/compute/setup-ийн assumption-ийг ил бич.

**Hint 1:** Kernel duration ба нийт application duration хоёрын boundary-г ялга.

**Hint 2:** Thread index input length-ээс их байх кейсийг оруул.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Branch-heavy parsing ба dense numeric transform хоёрын GPU suitability-г dependency/transfer/branching-аар хамгаал. GPU байгаа бол optional run-ийг version/device/raw timing-тай тусад нь хий; байхгүй бол measured гэж бүү бич.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/PAR/PAR-07/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **host/device timeline, SIMT/thread/block/grid, bounds/branching, transfer-inclusive comparison, optional runtime boundary**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «kernel хурдан байлаа ч нийт GPU ажил яагаад удаан байж болох вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [NVIDIA CUDA Programming Model](https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html) — 1.2.1 Heterogeneous Systems; 1.2.2 SIMT. 2026-11-12-нд нээж шалгасан хүрээ: host/device, thread/block/grid ба SIMT тайлбар; GPU kernel ажиллуулаагүй.
- [NVIDIA CUDA Best Practices](https://docs.nvidia.com/cuda/cuda-c-best-practices-guide/index.html) — Assessing Your Application; Amdahl’s Law; Data Transfer Between Host and Device; Memory Optimizations. 2026-11-12-нд нээж шалгасан хүрээ: 13.5 баримтын хэмжилт, serial fraction ба transfer өртгийн хэсэг.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд бодит ProcessPoolExecutor-ийн 2 worker integration, serial equality, empty/uneven partition, worker TypeError ба shutdown-ийн дараах дахин run шалгав. Serial/1/2 worker, chunk 8/32 гэсэн 15 cold benchmark run бүгд oracle-тай таарсан. Энэ нь нэг Windows CPU-ийн synthetic workload; GPU/kernel, hardware counter, бодит shared-state race stress, бүх төхөөрөмжийн scalability шалгаагүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [PAR-08](PAR-08.md).
