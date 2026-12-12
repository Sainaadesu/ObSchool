# PAR-02 · Data/task parallelism

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **data/task partition ба merge-ийн correctness-ийг хоосон/тэгш бус өгөгдөлд шалгана**. Сууриа шалгах жижиг ажил: 5 элементийг2 хэсэгт давхцалгүй, алдагдалгүй хуваа. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Номын тайлбар бүрд ижил word-count хийх бол document-уудыг хэсэглэж worker бүр ижил function ажиллуулж болно. Үүнийг data parallelism гэнэ. Харин нэг worker metadata уншиж, нөгөө нь thumbnail гаргах зэрэг өөр ажил өгвөл task parallelism. Ижил системд хоёр хэлбэр хосолж болно.

Partition-ийн зөв байдал: бүх input яг нэг хэсэгт орсон, давхцсангүй, дараалал чухал бол хадгалсан. Merge нь worker-ийн үр дүнг нийт output болгоно. Word-frequency-д нэг үгийн counts-ийг нэмэх нь associative тул янз бүрийн бүлэглэлд яг бүхэл тоон үр дүн ижил. “Дундажуудын дундаж” нь хэсгийн хэмжээ өөр үед буруу болно; sum ба count хамт merge хийх хэрэгтэй.

Хоосон input-д identity үр дүн шаардлагатай. Нийлбэрт0, frequency-д{} тохирно. Uneven partition нь зөв байдлаас гадна load imbalance үүсгэнэ. Бүх хэсэг ижил тооны document-тэй ч document-ийн урт эрс өөр бол runtime ачаалал тэгш биш.

## Багшийн алхамчилсан жишээ

Багш [A,A,B,B,B]-г [A,A,B] ба[B,B] гэж хуваав. Worker count-ууд {A:2,B:1}, {B:2}; merge→{A:2,B:3}. Таван input бүгд хэрэглэгдсэн. Хэрэв сүүлийн B хоёуланд орвол B4 болж буруу.

Дундаж жишээ: chunk1=[0], chunk2=[10,10,10]. Means0,10; энгийн mean5 буруу, бүх input mean7.5. Sum0+30, count1+3→30/4=7.5 зөв. Merge artifact ямар metadata хадгалахыг энэ эсрэг кейс шийддэг.

## Хязгаар ба түгээмэл алдаа

Floating-point нэмэх нь grouping солиход rounding-аас өөр үр дүн өгч болно. Order-sensitive operation-д chunk results-ийг дурын эрэмбээр нийлүүлэхгүй.

## Чиглүүлэгтэй дадлага

7 document-ийг3 chunk-д хувааж coverage/no-overlap шалга. Sum/count merge болон frequency merge-ийн empty/uneven тест бич.

**Hint 1:** Chunk бүрийн эх input index-ийг хадгал.

**Hint 2:** Нийлүүлэхэд хэрэгтэй sufficient metadata-г worker output-д оруул.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Өгүүлбэрийн хилээр салгах эсвэл дараалалтай top-k requirement нэм. Document-ийг дурын byte-ээр таслахад ямар алдаа гарч болохыг counterexample/test-ээр харуул.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/PAR/PAR-02/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **partition conservation, no duplication, empty identity, weighted merge ба ordering/precision нөхцөл тодорхой**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «тэгш бус chunk-ийн дундажуудыг яагаад шууд дундажлаж болохгүй вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [OpenCilk concepts](https://www.opencilk.org/doc/tutorials/opencilk-concepts/) — Strands and knots; Work and span; Speedup and parallelism. 2026-11-12-нд нээж шалгасан хүрээ: dependency DAG, work/span-ийн текст; OpenCilk суулгаагүй.
- [Python3.14 concurrent.futures](https://docs.python.org/3.14/library/concurrent.futures.html) — Executor Objects; ProcessPoolExecutor; Future.result; shutdown. 2026-11-12-нд нээж шалгасан хүрээ: process-pool, map ба exception/resource contract; суусан Python3.14.3-ыг тусад нь шалгасан.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд бодит ProcessPoolExecutor-ийн 2 worker integration, serial equality, empty/uneven partition, worker TypeError ба shutdown-ийн дараах дахин run шалгав. Serial/1/2 worker, chunk 8/32 гэсэн 15 cold benchmark run бүгд oracle-тай таарсан. Энэ нь нэг Windows CPU-ийн synthetic workload; GPU/kernel, hardware counter, бодит shared-state race stress, бүх төхөөрөмжийн scalability шалгаагүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [PAR-03](PAR-03.md).
