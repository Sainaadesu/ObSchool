# PLT — эх сурвалжийн бүртгэл

[Төлөвлөгөө](PLAN.md) · [Нэгдсэн зам](../../README.md)

**2026-11-11-нд вебээр нээсэн.** Эхүүдийн жижиг хэсгийг төлөвлөгөөний зорилго, дараалалд хэрэглэв; interpreter, type checker эсвэл proof ажиллуулаагүй.

| Анхдагч эх, яг хэсэг | Холбох нэгж | Ашиглалт ба хязгаар |
| --- | --- | --- |
| [Shriram Krishnamurthi: PLAI](https://www.plai.org/), How to Use PLAI, SMoL/Stacker/Implementation/Analysis тайлбар | PLT-01–06 | Зөвхөн код бүтээхээс гадна үр дүн таамаглах, language variation турших аргыг тулгав. Энэ удаа author index нээгдсэн; PDF-ийн бүх бүлэг, бүх tutor-ийг дуусгаагүй. |
| [Cornell CS3110: 10.4 Environment Model](https://cs3110.github.io/textbook/chapters/interp/environment.html), lexical scope/closure ба 10.4.5; [10.5 Type Checking](https://cs3110.github.io/textbook/chapters/interp/typecheck.html), 10.5.1–10.5.2 | PLT-03–05 | Хоёр бүлгийг нээж, environment ба typing-rule-ийн холбоог шалгасан. OCaml-ийг бүтнээр суулгаж заах шаардлага үүсгээгүй; Python-оор өөрийн жижиг дүрмийг тайлбарлах нь сургалтын сонголт. |
| [Software Foundations](https://softwarefoundations.cis.upenn.edu/), Volume 1 ба Volume 2-ийн тайлбар | PLT-07 ба optional proof | Operational semantics/type system, proof assistant-ийн хамрах хүрээг тулгасан. Нээгдсэн индекс нь бүрэн type-safety theorem-ийг нотолсон гэсэн үг биш. |

Өөрчлөх жишээ: хоёр `x` нэр, нэг closure, тоо/boolean-ийн жижиг хэл; харагдах state table ба counterexample-ийг өөрөө зохионо. Номын бүтэн жишээ, шийдлийг урьдчилан хуулж өгөхгүй. Одоогийн баримт, proof assistant-ийн нэр/суулгалт, interpreter-ийн бодит гаралтыг хичээл бэлтгэх үед дахин шалгана.
