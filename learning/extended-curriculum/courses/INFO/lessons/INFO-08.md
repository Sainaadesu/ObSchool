# INFO-08 · Зурвасын жижиг судалгаа

[Курсийн эхлэл](../README.md) · [Суултууд](../SESSIONS.md) · [Шалгуур](../CHECKPOINT.md) · [Төлөвлөгөө](../PLAN.md)

Материал: 2026-11-12. Энэ нь багшийн бэлтгэсэн хичээл; суралцагчийн хийсэн ажил, эзэмшлийн нотолгоо биш. Төлөвлөсөн 3–5 цаг нь уншлага, өөрийн туршилт, засвар, давтлагын баримжаа; агуулгын дээд хязгаар биш.

## Зорилго ба хэрэгтэй суурь

Энэ нэгжийн дараа **зурвасын model, entropy, coding ба noise-ийн жижиг судалгааг дахин тайлагдах тайлан болгоно**. Сууриа шалгах жижиг ажил: өөрийн probability/codebook/noise artifact-уудын assumption-ийг нэгтгэ. Гацвал яг энэ үйлдлийг жижиг өгөгдлөөр давтаж нөхөөд үндсэн жишээндээ ор.

## Бодит жишээнээс ойлголт байгуулах

Нэгдсэн судалгаанд нэг message stream, хоёр codebook, нэг noise model-ийг сонгоно. Эхлээд ямар асуултад хариулахыг бич: distribution өөрчлөгдөхөд аль код нийт битээр хэмнэх вэ? Noise нэмэхэд detection/correction ямар хүрээнд ажиллах вэ? Хоёр асуултын хэмжүүр өөр тул нэг “чанар” оноонд далд нэгтгэхгүй.

Оролт нь зохиомол deterministic stream эсвэл seed/version-тай generated sample. Model probability ба observed frequency-г хоёул бич. H, payload bits, header/padding, round-trip correctness, corrupted stream outcome-ийг тусад нь тайлагна. Тооцоог дахин хийхэд data/codebook/noise schedule хүрэлцэх ёстой.

Шинэ distribution өмнөх кодын давуу талыг өөрчилж болно. Header overhead-ийн нөхцөл, short/long stream, independent/burst noise зэрэг sensitivity analysis нь нэг удаагийн сайн тооноос илүү үнэ цэнтэй. Хэмжээгүй throughput эсвэл бодит network reliability-ийг тайланд нэмэхгүй.

## Багшийн алхамчилсан жишээ

Багш A=.5,B=.25,C=.25-д код A0,B10,C11 сонгосон. Шинэ distribution A=.1,B=.45,C=.45 бол хуучин L=.1×1+.9×2=1.9 бит/мэдээ. Шинэ Huffman-д богино кодыг B эсвэл C-д өгвөл L=.45×1+.55×2=1.55. Тиймээс өмнөх1.5 гэсэн үр дүн шинэ source-д шилжихгүй.

Гэхдээ codebook солих header болон synchronization зардал өндөр бол богино stream-д шинэ сонголт нийтээр хэмнэхгүй байж болно. Нөхцөлтэй шийдвэр гаргах нь энэ capstone-ийн гол тайлбар.

## Хязгаар ба түгээмэл алдаа

Зохиомол stream нь бодит хэл/төхөөрөмжийн source entropy-г батлахгүй. Тестийн coverage нь coding theorem-ийн proof биш. Noise simulation-ийн observed error rate нь finite sample-ийнх.

## Чиглүүлэгтэй дадлага

Report хүснэгтдээ model/frequency/H/codebook/payload/overhead/total/decode/noise гэсэн багана үүсгэ. Хуучин болон шинэ distribution-ийг ижил дүрмээр харьцуул.

**Hint 1:** Хэмнэсэн хувь бодохдоо denominator нь fixed baseline-ийн нийт бит байх ёстой.

**Hint 2:** Round-trip correctness-ийг size үр дүнгээс өмнө шалга.

Эхлээд өөрийн оролдлогыг хадгалж, дараа нь hint-ийг нэг нэгээр нээ. Багш эхний зөрсөн алхмыг зааж, зөв явсан хэсгийг хэвээр үлдээнэ. Тест эвдэрвэл таамаглал, бодит оролт, ажигласан гаралтыг хамт авч үз.

## Бие даасан өөрчилсөн ажил

Багшийн distribution биш өөр distribution эсвэл burst noise сонго. Шинэ таамаг, гар тооцооны oracle, actual experiment, invalid-input test, үлдсэн uncertainty-тай тайлан хамгаал.

Хариу/гүйцэтгэсэн кодыг энэ хуудас урьдчилан өгөхгүй. Хадгалах санал: `practice/extended-curriculum/INFO/INFO-08/`. Өгөгдөл, дүрэм, өөрийн үр дүн, тайлбар, ашигласан тусламж, шалгаагүй хүрээг тусдаа тэмдэглэ.

## Шалгах ба хожим сэргээх

Өөрийн ажлыг дараах бодит нотолгоогоор шалга: **дахин тайлагдах input/model/code/noise, бүх хэмжүүрийн units, round-trip/invalid input, sensitivity ба source/causal limits ил**. [Нэгдсэн рубрик](../../../ASSESSMENT.md)-ийн дөрвөн хэмжээсийг хэрэглэнэ: ≥7/8; арга хэрэглэх ба өөрчилсөн нөхцөлд шилжүүлэх тус бүр 2; зайлшгүй нөхцөлийг оноогоор нөхөхгүй.

Дараагийн суултад тэмдэглэлгүйгээр «хуучин codebook-ийн хэмнэлт шинэ distribution-д яагаад өөрчлөгдөх вэ?» гэж тайлбарла. 1–2 долоо хоногийн дараа багш өгөгдөл эсвэл нөхцөлийг дахин өөрчилж шалгана. Одоо эдгээрийг хийсэн гэж бүртгэхгүй.

## Багшийн лабораторийн файлууд

[Эх код, ажиллуулах команд, хүлээх/бодит гаралт ба хязгаар](../examples/README.md)-ыг энэ нэгжийн дараа ашигла. Энэ нь багшийн тусдаа жишээ; дээрх бие даасан өөрчилсөн ажлын бэлэн шийдэл биш. Хавтасны README тухайн код яг аль ойлголтыг хэрэгжүүлсэн, аль нь гар trace эсвэл native шалгалт хүлээж байгааг ялгана.

## Эх, хувилбар, шалгасан хүрээ

- [MIT6.441 Chapter1 Entropy and Divergence](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/2243edffb30f57181ed97dcb77691580_MIT6_441S16_chapter_1.pdf) — §1.1 Entropy; joint/conditional definitions; §1.2 Divergence. 2026-11-12-нд нээж шалгасан хүрээ: 13 хуудаст PDF-ийн тодорхойлолт, log суурь ба support нөхцөл.
- [MIT6.441 Chapter2 Mutual Information](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/184197ca5d5418da2415d37e929860b9_MIT6_441S16_chapter_2.pdf) — §2.1 Divergence main inequality; §2.3 Mutual information. 2026-11-12-нд нээж шалгасан хүрээ: 12 хуудаст PDF-ийн MI ба divergence-ийн холбоо.
- [MIT6.441 Chapter6 Variable-length Lossless Compression](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/67d8e68cd8fda55366e3f9f0a9465c17_MIT6_441S16_chapter_6.pdf) — §6.1 variable-length coding; §6.2 prefix/Huffman codes. 2026-11-12-нд нээж шалгасан хүрээ: 14 хуудаст PDF-ийн prefix code ба дундаж уртын хэсэг.
- [MIT6.441 Chapter14 Channel Coding](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/8d9b42a8d43e28ca4a75e09fb4a89371_MIT6_441S16_chapter_14.pdf) — §14.1 Channel Coding; §14.2 Basic Results. 2026-11-12-нд нээж шалгасан хүрээ: 8 хуудаст PDF-ийн encoder/channel/decoder загвар.
- [MIT6.441 Chapter16 Channel Capacity](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/f417578e714d472cb08d463825e45f03_MIT6_441S16_chapter_16.pdf) — §16.2 Channels and channel capacity; §16.4 DMC examples. 2026-11-12-нд нээж шалгасан хүрээ: 15 хуудаст PDF-ийн memoryless channel ба capacity-ийн нөхцөл.
- [MIT6.441 Chapter23 Rate-Distortion](https://ocw.mit.edu/courses/6-441-information-theory-spring-2016/880c39878ba7dc35a5fbb35758d42a69_MIT6_441S16_chapter_23.pdf) — §23.1 Scalar quantization; §23.2 vector quantization. 2026-11-12-нд нээж шалгасан хүрээ: 11 хуудаст PDF-ийн distortion бүхий loss-ийн загвар.

Эхийн санааг дээрх зохиомол кейс, өөрийн тооцоо/trace-ээр тайлбарласан; эхийн бүтэн хичээл, бодлогын шийдлийг хуулбарлаагүй. 2026-11-13-нд finite probability normalization, entropy, H(X|Y), MI, prefix code round-trip ба invalid/truncated stream, deterministic parity/majority fixture-ийн тестийг бодитоор ажиллуулав. Huffman модын гар тооцоо, coding/capacity theorem-ийн тайлбар нь тусдаа; real channel, asymptotic proof эсвэл cryptographic integrity шалгаагүй.

Дараагийн алхам: энэ нэгжийн гаралтаа хадгалаад [Курсийн төгсгөлийн шалгуур](../CHECKPOINT.md).
