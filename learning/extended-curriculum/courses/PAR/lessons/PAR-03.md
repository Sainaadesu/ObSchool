# PAR-03 · Processes, threads, task scheduling

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 4–6 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **тогтсон process pool-д ажил өгөх, exception ба shutdown-ийн гэрээг хэрэгжүүлнэ**. Сууриа шалгах жижиг ажил: process ба thread-ийн тусдаа/хуваалцсан санах ойг зур. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Parent process input chunk-уудыг worker process-уудад илгээж, result-уудыг авч merge хийнэ. Process-ууд тусдаа memory-тэй тул data serialization/copy өртөг гарч болно. Thread-ууд нэг process-ийн memory-г хуваалцаж болдог ч энэ нь synchronization-ийн шаардлага нэмнэ.

Python ProcessPoolExecutor нь callable ба argument-уудыг worker-д өгдөг өндөр түвшний interface. Windows spawn замд module import хийгдэх учраас worker function top-level, process эхлүүлэх main нь `if __name__ == "__main__":` хамгаалалттай байна. Lambda/local function сериалчлагдах эсэхийг таамгаар амлахгүй.

Future нь дараа ирэх үр дүн эсвэл exception-ийн handle. `result()`-аар авахад worker exception caller-т илэрнэ. Context manager pool-ийг orderly shutdown хийхэд тусална. Future timeout нь ажил заавал зогссон гэсэн үг биш; running process task cancellation-ийн хилээ тодорхойл. Worker тоог input бүрээр өсгөхгүй, тодорхой bound-тай сонго.

## Багшийн алхамчилсан жишээ

Багш chunk(0) ба chunk(1)-ийг2 worker-д өгнө. Нэг нь түрүүлж ирсэн ч map-ийн output input ordering-ийг хадгалж чадна. as_completed сонговол completion order ирэх тул output index-ээр буцаан эрэмбэлэх хэрэгтэй байж болно.

Chunk1 дотор текстийн оронд зориуд тоо оруулахад багшийн `count_words` worker TypeError гаргана. Caller тэр алдааг авч report-д failed гэж тэмдэглэх ёстой; [] result болгож дутуу нийт гаргаад success гэж болохгүй. Дараа pool хаагдаж, өөр run дахин цэвэр эхэлж чадаж байгааг шалгана.

## Хязгаар ба түгээмэл алдаа

Thread нэмэхэд CPU-bound Python автоматаар хурдасна гэж үзэхгүй: CPython build/GIL/extensions нөлөөлнө. Process pool өөрөө correctness эсвэл speedup батлахгүй.

## Чиглүүлэгтэй дадлага

Top-level worker, fixed max_workers, main guard, context manager бүхий өөрийн serial function-ийг pool-оор ажиллуулах test-first төлөв гарга. Failure input-д exception дамжихыг шалга.

**Hint 1:** Jupyter/local interactive function worker import-д хүндрэлтэй байж болно; module файл хэрэглэ.

**Hint 2:** Worker result авахгүй орхивол exception харагдахгүй үлдэж болно.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Нэг worker task алдахад partial result харуулах эсвэл бүх run татгалзах хоёр contract-оос сонго. Resource cleanup, output ordering, rerun-ийн тестээр шийдвэрээ хамгаал.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/PAR/PAR-03/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **main guard/top-level worker, bounded pool, actual exception propagation, cleanup/rerun, result ordering ил**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «Future timeout ба worker task зогсох яагаад өөр ойлголт вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [Python3.14 concurrent.futures](https://docs.python.org/3.14/library/concurrent.futures.html) — Executor Objects; ProcessPoolExecutor; Future.result; shutdown. 2026-11-12-нд нээж шалгасан хүрээ: process-pool, map ба exception/resource contract; суусан Python3.14.3-ыг тусад нь шалгасан.
- [Python3.14 threading](https://docs.python.org/3.14/library/threading.html) — GIL and performance considerations; Lock Objects. 2026-11-12-нд нээж шалгасан хүрээ: build-specific GIL ба lock-ийн үүрэг; race-free proof биш.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд бодит ProcessPoolExecutor-ийн 2 worker integration, serial equality, empty/uneven partition, worker TypeError ба shutdown-ийн дараах дахин run шалгав. Serial/1/2 worker, chunk 8/32 гэсэн 15 cold benchmark run бүгд oracle-тай таарсан. Энэ нь нэг Windows CPU-ийн synthetic workload; GPU/kernel, hardware counter, бодит shared-state race stress, бүх төхөөрөмжийн scalability шалгаагүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [PAR-04](PAR-04.md).
