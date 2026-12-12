# LC · Зохиогчийн агуулга ба сургалтын шалгалт

2026-11-09 · Бүтэн8 хичээл + SESSIONS/CHECKPOINT/examples. Энэ нь зохиогчийн уншлага, бие даасан peer review биш. Материалын draft төлөвийг зөвхөн бусдын уншлага/засварын дараа ахиулна; learner mastery үнэлээгүй.

| Нэгж | PLAN-ийн зайлшгүй утга → бодит тайлбар/ажил |
| --- | --- |
| LC-01 | Мэдэгдэл/үнэлэмж, premise/conclusion/assumption, тайлбар ба итгэх үндэслэл, ambiguity → §1–3; танхимын120–160 үгтэй шинэ санал/цагийн хоёрдмол нөхцөл → §5 |
| LC-02 | If/only if, necessary/sufficient, and/or/not, all/some/not-all/none, counterexample/хамрах бүлэг → §1–3; missing нь false биш → §5; “зарим”-ын эсрэг кейс → §6 |
| LC-03 | Deduction, validity/true/sound, ponens/tollens, consequent/antecedent алдаа, бүх premise үнэн countermodel → §1–3; дөрвөн шинэ аргумент → §5 |
| LC-04 | Induction/sample/target/selection, denominator, base rate, relevant analogy/ялгаа, шинэ evidence-д conclusion нарийсгах → §1–3; хоёр клубийн12+12 карт ба шинэ5 → §5/CSV |
| LC-05 | Abduction,3 өөр тайлбар, хамрах/нийцэл/нэмэлт таамаг/энгийн байдлын хил, ялгах prediction → §1–3; шинэ ном олдохгүй кейс ба шинэ карт → §5 |
| LC-06 | Relevance/ad hominem vs source reliability, straw man/false dilemma/hasty generalization/circular/post hoc, burden of proof, эмоц/үнэлэмжийн хил → §1–3;6 зөвлөмж/2 хамаатай/3 засвар → §5 |
| LC-07 | Belief/truth/justification, JTB/Gettier хил, testimony/provenance/independence, fallibilism, scientific vs global/local skepticism → §1–3;3 дүрмийн эхийн ledger → §5 |
| LC-08 | Шийдвэрийн шалгуур/үнэлэмж, reasoning-ийн3 төрлийн үүрэг, strongest objection/source/uncertainty/revision → §1–3;500–700 үг memo/зураг/эхийн хүснэгт/шинэ карт → §5 ба CHECKPOINT |

Бүх нэгжийн§4 нь тусламжтай өөр өгөгдөлтэй ажил;§5 шинэ нөхцөл, шийдэлгүй output;§6 өөр домэйнд шилжүүлэх ба арга тохирохгүй/хэтрүүлж болохгүй кейс;§7 дараагийн суултын ба хугацааны зайтай хоёр давтлага;§8 эх/хязгаар. SESSIONS-ийн24 мөр нь бодит8H2 гарчгийг3 суултад хуваарилж, guided practice-ийг хоёр дахь суултын ажил болгосон. Гаралтын файл нь зөвхөн суралцагч өөрөө үүсгэх зам; бодит ажил гэж тооцоогүй.

## Баримт ба тооцоо

Эхүүдийг энэ бэлтгэлд дахин нээсэн хүрээ SOURCES/lesson§8-д. Нэр томьёо/эхийн нөхцөлийг шинэ зохиомол кейст утгаар нь тулгав. LC-02 not-all ба none-ийн Монгол хоёрдмол үгийг тодруулж, А/Гномын дүрмээр харьцуулсан. LC-03 inverse/converse countermodel нь бүх premise үнэн байх эсэхийг шалгасан. LC-06 аргументын алдааг хүний шинж/онош болгоогүй, эхийн хамаатай reliability-г fallacy гэж хасаагүй.

[example-checks.json](example-checks.json)-ийн бодит Python шалгалт: conditional-ийн4truthcase; modus ponens/tollens; converse invalid countermodel; LC-04 багшийн8/10,9/10,12/20; survey CSV24unique мөр ба inputcounts. Бие даалтын эцсийн conclusion/шинэ картын хариу нийтлээгүй. LC-01-ийн өгүүлбэр/цагийн зөрөөг анзаарах нь зориудын ambiguity, бичгийн алдаа гэж чимээгүй дарж засаагүй.

## Сургалтын хоёр дахь уншлага ба хязгаар

Бодит ном/карт/өгүүлбэрээр эхэлж, үйлдлийн учрыг тайлбарласны дараа нэр/тэмдэглэгээ өгсөн эсэхийг уншив. Дүгнэлт үнэн байж болох ч муу reasoning, сайн structure ч premise худал, explanationfit ч баталгаа биш гэсэн ялгааг холбоотой жишээгээр хадгалсан. Шинэ бие даалт бүрд scope/дутуу мэдээлэл/шинэчлэх шийдвэр орж, нэр солин хуулбарлахад хангалтгүй. LC-08 багшийн memo өөр сэдэвтэй.

Хүн дээр хэрэглэж ойлгомж/хугацаа хэмжээгүй;16–24 цаг нь төлөвлөлт. Formal proof/магадлалын бүрэн курс энэ хүрээнд ороогүй. Код/DB/API/runtime шаардлагагүй. Obsidian live харагдацыг энэ зохиогч шалгаагүй. Root PROGRESS өөрчлөөгүй. Дараагийн peer reviewer бүх prose/даалгавар/эхийн дэмжлэгийг тусад нь шалгана.
