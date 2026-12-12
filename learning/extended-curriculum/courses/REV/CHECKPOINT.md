# REV · Нотолгоо ба төгсөх шалгуур

[Курс](README.md) · [Нэгдсэн үнэлгээ](../../ASSESSMENT.md) · [Суулт](SESSIONS.md)

Дөрвөн хэмжээс тус бүр 0–2; ≥7/8, арга хэрэглэх/өөр нөхцөлд шилжүүлэх тус бүр 2. Хүснэгтийн зайлшгүй нөхцөлийг тоон дунджаар нөхөхгүй. Багшийн жишээ ба AI код нь суралцагчийн бие даасан бүтээл биш.

| Нэгж | Зайлшгүй шалгах зүйл | Хадгалах бүтээл |
| --- | --- | --- |
| [REV-01](lessons/REV-01.md) | owned source/hash,offset/byte/codepoint ялгаа,endian hypothesis,differential input,observation/inference table | Byte map, endian/encoding таамаглал, ялгах дараагийн туршилт |
| [REV-02](lessons/REV-02.md) | read-only,bounded length,version/type,header/payload truncation,strict UTF8,trailing/overflow/resource tests | Хязгаар шалгадаг read-only parser, malformed/overflow/UTF-8 тест |
| [REV-03](lessons/REV-03.md) | e_lfanew/header/section map,offset/RVA/VA formula,bounds/virtual tail,architecture/source authorization ил | Header field map; file offset, RVA, VA-г жишээгээр ялгах |
| [REV-04](lessons/REV-04.md) | owned source,architecture/ABI,argument/register/return mapping,actual vs illustration,number/overflow limits ил | Input→register/memory→return trace, architecture/ABI assumption |
| [REV-05](lessons/REV-05.md) | CFG/callgraph distinction,source↔instruction mapping,inferred type/name uncertainty,wrong inference counterexample | Function graph, source-той тулгасан таамаглал, буруу inference-ийн нэг кейс |
| [REV-06](lessons/REV-06.md) | controlled owned binary,build/hash/version,input/breakpoint protocol,debug/release/source gap,actual/pending distinction | Static таамаглалын runtime шалгалт, compiler optimization-ийн алдагдсан source detail |
| [REV-07](lessons/REV-07.md) | framing spec,partial/coalesced chunks,EOF/truncation,max/unknown type,state transition ба local-model boundary | Framing/state-ийн жижиг spec, parser, invalid/truncated message-ийн тест |
| [REV-08](lessons/REV-08.md) | authorized provenance/hash,read-only parser/spec/tests,evidence vs inference,new revision,static/native limits ба transfer artifact | Баримттай тайлан, read-only tool, шинэ кейс, дараах давтлага |

## Нэгдсэн бүтээл

Сүүлийн [REV-08](lessons/REV-08.md)-ийн өөрчилсөн кейсийг өмнөх нэгжүүдийн өөрийн artifact-тай холбо. Шинэ нөхцөлд хүчинтэй хэвээр ба хүчингүй болсон таамаглалаа нэрлэ. Үр дүнг тайлбар, эсрэг кейс, эх ба бодит ажиллуулалтын хилтэй хамгаал. Capstone сайн байсан нь харуулаагүй өмнөх бүх чадварыг автоматаар батлахгүй.

## Ажиллуулалтын хил

2026-11-13-нд өөрийн version/length/UTF-8 format-ийн read-only parser, malformed/bounds/invalid UTF-8/trailing byte болон partial/coalesced frame-ийн тестийг бодитоор ажиллуулав. Ө/Ү/О/У кодлолын ялгаа шалгасан; font rendering QA биш. Native C эх ба compile/debug/inspection protocol бэлэн; actual native build, debugger, Ghidra UI acceptance хүлээгдэнэ.

Executable source нэмсэн бол тухайн өөрийн source-ийн coverage ≥80%, зайлшгүй зөв/буруу оролт, integrity, failure кейстэй байна. Model checking, trace болон coverage нь өөр өөр нотолгоо. Бодит command/version/input/output үгүй бол runtime шалгуур хүлээгдэнэ; материал бэлэн байдлыг суралцагчийн тэнцсэн төлөв болгохгүй.
