# INFO · Нотолгоо ба төгсөх шалгуур

[Курс](README.md) · [Нэгдсэн үнэлгээ](../../ASSESSMENT.md) · [Суулт](SESSIONS.md)

Дөрвөн хэмжээс тус бүр 0–2; ≥7/8, арга хэрэглэх/өөр нөхцөлд шилжүүлэх тус бүр 2. Хүснэгтийн зайлшгүй нөхцөлийг тоон дунджаар нөхөхгүй. Багшийн жишээ ба AI код нь суралцагчийн бие даасан бүтээл биш.

| Нэгж | Зайлшгүй шалгах зүйл | Хадгалах бүтээл |
| --- | --- | --- |
| [INFO-01](lessons/INFO-01.md) | боломж→бит тооцоо, log-ийн утга/суурь, normalization, sample/model ялгаа ба semantics-ийн хил зөв | Боломж→бит, давтамж→магадлалын жижиг хүснэгт |
| [INFO-02](lessons/INFO-02.md) | normalization/finite/nonnegative validation, zero convention, жигнэсэн нийлбэр, unit ба empirical uncertainty ил | Энтропийн нэгж, тэг магадлалын хязгаарын тайлбар, жижиг код/тооцоо |
| [INFO-03](lessons/INFO-03.md) | joint/marginal/conditional normalization, zero-marginal boundary, chain rule, дундаж conditioning-ийн утга зөв | Joint table, conditional тооцоо, хамаарал/үл хамаарлын кейс |
| [INFO-04](lessons/INFO-04.md) | MI-ийн утга/unit/symmetry, KL asymmetry/support, independent case ба causal дүгнэлтийн хил зөв | MI-ийн утга, probability support-ийн анхаарах нөхцөл; causal дүгнэлт хийхгүй |
| [INFO-05](lessons/INFO-05.md) | prefix property, Huffman merge, L, exact round-trip, invalid/truncated handling, header/padding included report | Жижиг Huffman/prefix code, round-trip тест, overhead оролцуулсан тайлан |
| [INFO-06](lessons/INFO-06.md) | noise definition, detection/correction distinction, single/double/burst counterexamples, redundancy cost ба authenticity limits | Тогтсон noise model дээр алдаа илрүүлэх/засах хязгаарласан туршилт |
| [INFO-07](lessons/INFO-07.md) | rate/capacity/throughput units, memoryless/asymptotic assumptions, distortion definition+unit, finite-code limits | Capacity theorem-ийн таамаглалтай үгэн тайлбар; compression-ийн алдагдлын хэмжүүр |
| [INFO-08](lessons/INFO-08.md) | дахин тайлагдах input/model/code/noise, бүх хэмжүүрийн units, round-trip/invalid input, sensitivity ба source/causal limits ил | Дахин тайлагдах notebook/хүснэгт, assumption, шинэ кейс, дараах давтлага |

## Нэгдсэн бүтээл

Сүүлийн [INFO-08](lessons/INFO-08.md)-ийн өөрчилсөн кейсийг өмнөх нэгжүүдийн өөрийн artifact-тай холбо. Шинэ нөхцөлд хүчинтэй хэвээр ба хүчингүй болсон таамаглалаа нэрлэ. Үр дүнг тайлбар, эсрэг кейс, эх ба бодит ажиллуулалтын хилтэй хамгаал. Capstone сайн байсан нь харуулаагүй өмнөх бүх чадварыг автоматаар батлахгүй.

## Ажиллуулалтын хил

2026-11-13-нд finite probability normalization, entropy, H(X|Y), MI, prefix code round-trip ба invalid/truncated stream, deterministic parity/majority fixture-ийн тестийг бодитоор ажиллуулав. Huffman модын гар тооцоо, coding/capacity theorem-ийн тайлбар нь тусдаа; real channel, asymptotic proof эсвэл cryptographic integrity шалгаагүй.

Executable source нэмсэн бол тухайн өөрийн source-ийн coverage ≥80%, зайлшгүй зөв/буруу оролт, integrity, failure кейстэй байна. Model checking, trace болон coverage нь өөр өөр нотолгоо. Бодит command/version/input/output үгүй бол runtime шалгуур хүлээгдэнэ; материал бэлэн байдлыг суралцагчийн тэнцсэн төлөв болгохгүй.
