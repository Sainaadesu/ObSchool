# LC/ST ба нийтлэг материалын бие даасан хөндлөн уншлага

2026-11-10 · Reviewer: `final_lc_st_review`, LC/ST болон нийтлэг материалын зохиогч биш. LC/ST-ийн 16 хичээлийн бүрэн prose, хоёр PLAN/SOURCES/SESSIONS/CHECKPOINT/examples-ийг уншиж утгаар нь тулгав. Нийтлэг ORIENTATION/CAPSTONE/examples-ийн бүрэн уншлага ба бие даасан арифметикийг `shared_readonly` reviewer дааж, үндсэн reviewer зассан эцсийн мөрүүдийг мөн тулгав. Курс/нийтлэг эхийг reviewer-ууд засаагүй; энэ тайланг л бичсэн.

**Эцсийн дүн: уншлага тэнцсэн. Илэрсэн тодруулга, жижиг холбоосын засварууд бодит файлд орж, дахин уншигдсан. Үлдсэн blocking finding байхгүй.** Энэ нь суралцагч дээр туршсан ойлгомж, сурах хугацаа, retention эсвэл live Obsidian-ийн баталгаа биш.

## LC-ийн нэгж бүрийн утга ба ажлын тулгалт

| ID | Бүрэн текстээс тулгасан гол утга, нөхцөл, ажил |
| --- | --- |
| LC-01 | Мэдэгдэл/үнэлэмж, premise/conclusion/өөрийн нэмсэн assumption, учрын тайлбар ба итгэх үндэслэл; дөрвөн өгүүлбэрийн асуудлаас зурсан холбоо. 120–160 үгийн шинэ танхимын санал, хоёрдмол цаг/дутуу оролцоо/үнэлэмжийг өөрөө ялгах ажил; hint нь бие даалтын хариу биш. |
| LC-02 | If/only-if, sufficient/necessary-гийн чиглэл, and/or/not, all/some/not-all/none, хоосон бүлгээс гишүүн шинээр дүгнэхгүй хил. Дөрвөн truth-case, нэмэгдсэн тав дахь номын багшийн карт, урвуулсан хүргэлтийн дүрэм; арга хэмжээний дөрвөн шинэ кейс, missing≠false, өөрийн эсрэг карт. |
| LC-03 | Validity нь premise truth биш, soundness хоёр шаардлагатай; ponens/tollens ба consequent/antecedent алдаа. Countermodel-д бүх premise үнэн хэвээр байхыг шалгадаг. Дөрвөн шинэ аргумент, бодит дүрэмд хэрэгтэй баримт ба логик бүтцийг салгасан ажил. |
| LC-04 | Sample/target population/selection, хувь ба denominator, base rate, analogy-ийн хамаатай ижил/ялгаатай шинж. Бүх 12 гишүүнээс авсан A ба 40-өөс танилцуулгад ирсэн 12 B-гийн ялгаа, 24 CSV карт, дараах таван карттай conclusion-оо шинэчлэх; preference≠learning outcome. |
| LC-05 | Abduction нь deduction-ийн баталгаа биш; гурван тайлбар, explanatory fit/нийцэл/нэмэлт таамаг/энгийн байдлын хил. Цаг өөрчлөгдсөнийг нуухгүй; ялгах шалгалт, өөрийн сонголтыг сулруулах баримт. Шинэ ном олдохгүй кейсийн 3 тайлбар/2 шалгалт/шинэ картын матриц. |
| LC-06 | Relevance/ad hominem ба хамаатай эхийн найдвартай байдлыг ялгах; straw man/false dilemma/hasty generalization/circular/post hoc/burden of proof. Үнэлэмжийг бүгдийг хасахгүй. Зургаан зөвлөмжөөс хоёр хамаатайг зөвшөөрч, дор хаяж гурвыг шинэ баримт зохиохгүй засах. |
| LC-07 | Belief/truth/justification, JTB-ийн түүхэн санал ба санамсаргүй зөв clock кейс, testimony/provenance/давтагдсан эхийн хараат байдал, fallibilism, scientific/global/local skepticism ялгаа. Гурван шинэ дүрмийн эхийн ledger, шинэчлэх нөхцөл; итгэлтэй/олон давтагдсан нь үнэн гэсэн баталгаа биш. |
| LC-08 | Шийдвэрийн зорилго/шалгуур/үнэлэмж, гурван reasoning-ийн амлалт, картын дэмжих хүрээ, strongest objection, uncertainty/revision. Альфа/Бета кейсийн 500–700 үг memo/зураг/эхийн хүснэгт/шинэ карт; багшийн өөр уулзалтын memo-г үг сольж хуулснаар дуусахгүй. |

## ST-ийн нэгж бүрийн утга ба ажлын тулгалт

| ID | Бүрэн текстээс тулгасан гол утга, нөхцөл, ажил |
| --- | --- |
| ST-01 | Observation/question/hypothesis/prediction/theory, хүн/ажил/харьцуулалт/outcome; inquiry нь ганц хатуу шатлал биш, hypothesis олон батлагдаад theory болохгүй. Хоёр тайлбар одоогийн ажиглалтад адил prediction өгч болох, ялгах нөхцөл хайх засвар бий. Шошгоны шинэ асуулт/2 тайлбар/prediction ба үнэлэмжийн тусдаа асуулт. |
| ST-02 | Operational definition, unit/эхлэх-дуусах үйл явдал, reliability≠validity, denominator/missing/selection/measurement bias, satisfaction≠performance. 12 мөрийн guided input; таван мөрийн багшийн 60%, 40s ба 35s өөр бүлгийг нэрлэсэн. Шинэ ойлголтын хоёр өөр хэмжүүр/оноолох дүрэм. |
| ST-03 | Testability/falsifiability, Popper-ийн нөлөөтэй боловч цорын ганц шалгуур биш хил; auxiliary assumption/noise/statistical hypothesis, supporting≠proving, exploratory≠урьдчилсан prediction. Нэг өөрчлөлтийг ижил барьж ялгах matrix; шинэ урт/дугаарын таамгийн supporting/challenging/нийтлэг prediction. |
| ST-04 | Association/Pearson-linear correlation-ын хил, cause/counterfactual, reverse direction/common cause/selection ялгаа. Зассан цагийн дараалал нь score→дараах practice ба Z→practice, Z→дараах score-г ялгаж, CSV-д өгөөгүй хугацааг зохиогоогүй. 10 мөрийн guided input; өглөө/оройн шинэ кейсийн 3 causal зураг; observational evidence-д нэмэлт design/assumption хэрэгтэй. |
| ST-05 | Independent/dependent variable/control, random sampling≠assignment, finite imbalance, хэн юуг мэдэхгүй blinding, primary outcome/exclusion/missing/stop/локал plan≠registry. Ёс зүй/consent/privacy/гарах эрхийг эхнээс төлөвлөсөн. Шошгоны өөр proposal ба pre-analysis plan, хоёр bias-ийн хамгаалалт. |
| ST-06 | Percentage point≠relative change; effect size/practical importance/design тусдаа. Sampling variation, тогтмол зорилтот mean ба өөр interval/endpoints, repeated-procedure CI нь хувь хүний range эсвэл posterior probability биш. Зоосны null/independence/T/хоёр тал/p conditional positive утга; absolute-value зайг өмнө нь байгуулсан. Дөрвөн буруу өгүүлбэрийг засах 100–150 үг conclusion; supplied fictional CI/p-г бодож гаргасан мэт хэлээгүй. |
| ST-07 | Headline/abstract→method/results/limits, peer review-ийн хил; ижил data-гийн reproducibility ба шинэ data-гийн replicability, NASEM нэршил ба салбарын ялгаа. Non-replication≠fraud, publication/selective reporting, planned/exploratory, systematic review-ийн арга. E1–E4 шинэ evidence table ба 150–200 үг conclusion; incompatible designs-г шууд нэг effect болгохгүй. |
| ST-08 | Question/measurement/competing prediction/design/plan→staged data→хэмжээ/uncertainty/result/report/revision. 16 мөрийг proposal-ийн дараа үзүүлэх, урьдчилж харсан бол үнэнээр exploratory гэж ялгах; missing ба censored120-г зөв тайлбарласан. 500–700 үг dossier-ийн найман essential condition, шинэ картын засвар, computational check≠шинэ empirical replication. |

## Нийтлэг материалын бүрэн уншлага

`shared_readonly` reviewer ORIENTATION-ийн зургаан картыг PLAN-ийн эхлэх зураглалтай, CAPSTONE-ийг зургаан салбарын нэгдсэн бүтээлийн шаардлагатай тулгав. ORIENTATION-д логикийн карт, confidence/өөрийн тайлбар, нэг долоо хоногийн зорилго, association/causation, хувь ба төлбөрийн үе, 91 үгтэй техникийн эх бий. Эхлэхийг оноогоор хаахгүй, онош/CEFR/эзэмшил таахгүй.

CAPSTONE-д хоёр үйлчилгээний ижил хэмжээтэй санал, 16 мөр A/B оролт, гурван тусдаа бодит эхийн бүтээлд claim-fit шалгах ажил, cognition/study/design/cost, Монгол нэг нүүр тайлан ба англи 120–180 үг, өөрчилсөн хамгаалалт, rubric ба delayed ажил байна. 8–12 цаг нь нэгдсэн PLAN-тай нийцсэн; курсийн08 төслийг давхар тоолоогүй. Код, бодит худалдан авалт, хүн дээр судалгаа шаардахгүй. Суралцах загвар ба бодит retention ялгаатай.

## Олдсон зүйл, засвар ба дахин тулгалт

1. **CAPSTONE §1, дунд:** A-ийн сарын төлбөрийн due date тодорхойгүй байхад §5 initial cash/date-based flow асууж байсан. Root нь сар бүрийн эхэнд төлөх, setup-г эхний төлбөртэй хамт өгөх synthetic дүрэм нэмсэн. Reviewer бодит үнийн мөрийг дахин уншиж timing ambiguity арилсныг тулгав.
2. **ST-04 §2, дунд:** reverse direction-ийн өмнөх ability жишээ дараах common-cause тайлбартай хэт давхцаж, хоёр загварын ялгаа танигдахгүй байсан. Root нь score→дараах practice гэсэн цагийн дараалалтай кейс, Z→хоёул гэсэн тусдаа зураг, хожмын оноо өмнөх давтлагыг үүсгэхгүй нөхцөл нэмсэн. Зассан бүх догол мөрийг дахин уншив; өгөөгүй CSV хугацаа/шалтгааныг баримт болгож нэмээгүй.
3. **ST-01 §2, жижиг:** өөр тайлбар бүр одоогийн нэг ажиглалтад заавал өөр prediction өгөх мэт өгүүлбэрийг одоогийн хүлээлт давхцаж болно, ялгах нөхцөл хайна гэж тодруулсан. ST-03-ын нийтлэг/ялгарах prediction-тэй нийцсэн засварыг тулгав.
4. **ST-06 §2, жижиг:** absolute-value босоо зураасны утга тодорхойгүй байсныг 0 ба4 сүлд төв2-оос ижил зайтай гэсэн жишээний дараа T болгон тэмдэглэсэн. Шинэ томьёо нэмээгүй, утга нь ойлгогдох болсон; 2/16 тоолол хэвээр.
5. **LC-05 §6, жижиг:** ном уншиж дуусгах кейст “бичлэгийн урт” гэсэн өөр объект руу шилжсэнийг “текстийн урт” болгосон; бодит мөрийг тулгав.
6. **LC-02 teacher brief, count fidelity:** PLAN-д таван номын карт гэж заасан байхад эхний хувилбарт дөрвөн truth-case ба хүргэлтийн өөр worked case байсан. Root нь §3-д Д гэсэн дахин нэг positive номтой таван картын шалгалт нэмсэн. Дөрвөн truth-type алдагдаагүй, нэг counterexample-г олон таарсан гишүүн арилгадаггүй санааг тайлбарласан.
7. **LC-08 teacher memo, count fidelity:** Root-ийн эцсийн тулгалтаар PLAN-ийн 150 үгийн өөр сэдвийн memo анхны хувилбарт богино байсныг илрүүлсэн. Root нь ирээгүй гишүүдийн боломжтой цагийг үнэлэх, зохион байгуулагч/өрөөний дутуу өртгийг тэг гэж үзэхгүй, таалагдаагүй data-гийн дараа хэмжүүр дур мэдэн солихгүй гэсэн утгатай нэмэлтээр 150 үг болгосон. Reviewer §3-ын шинэ догол мөрийг бүрэн уншиж, байршил/зорилго/нотолгооны хил хадгалагдсан, Альфа/Бетагийн бие даалтын хариу нэмэгдээгүйг тулгав. “Хожим дур мэдэн солихгүй” гэсэн зөв зайтай эцсийн хувилбарыг Python-оор whitespace үгээр тоолоход **150** байв; нэмэлт нь зохиомол саналын нөхцөл, хэмжсэн шинэ үр дүн биш.

Дээрх бүх зүйл шийдэгдсэн. Шинэ блоклох зөрүү олдоогүй; эхийн хандалтын үлдсэн хязгаар доор байна.

## Бие даан ажиллуулсан шалгалт

2026-11-10-нд Python3.14-өөр дөрвөн truth-case-д modus ponens/tollens, converse countermodel; LC teacher8/10,9/10,12/20; ST teacher3/5,40s,35s,18−11=7;40→50-ийн10point/25% relative; дөрвөн зоосны16 боломж ба2 extreme;40→30-ийн25% бууралтыг бодож тулгав. Тооцооны дүн хичээлийн нийтлэгдсэн багшийн дүнтэй таарсан.

CSV-үүдийг бодитоор parse хийж LC24 картын12/12 сонголт, ST12measurement/10association/16stage2 unique ID, range, missing,8/8assignment, 0 outcome-той мөрийн120 censored boundary, NA-г0 болгоогүй input schema-г тулгав. Суултын35–50+30–45+40–60+15–25=120–180 минут арифметик таарсан. Суралцагчийн эцсийн тоон хариуны түлхүүрийг tool output/report-д хэвлээгүй.

Shared reviewer тусдаа Python-оор 16 capstone unique мөр,8/8group,7/7 delayed complete rows, range/paired gain/NA, үнэ/хугацаа/нөөц,8–12 цаг,126–190 цаг ба91 үгтэй эхийг шалгасан. Энэ нь бодит бүтээгдэхүүн, empirical effect, хүн дээрх суралцах үр дүнг батлаагүй.

## Эх ба шалгаагүй хүрээ

Reviewer2026-11-10-нд OpenStax [§5.2](https://openstax.org/books/introduction-philosophy/pages/5-2-logical-statements)-ийн conditional/necessary/sufficient/counterexample, [§7.2](https://openstax.org/books/introduction-philosophy/pages/7-2-knowledge)-ийн traditional account/Gettier/Russell case; Berkeley [P-values Definition2](https://stat135.berkeley.edu/fall-2026/Modules/16-NullAndPvalues.html)-ийн null-conditional tail, [CI Definition/Understanding](https://stat135.berkeley.edu/fall-2026/Modules/07-CIMean.html)-ийн fixed parameter/random interval тайлбарыг шинээр нээв. Хичээлийн гол ялгаа эдгээр эхтэй таарсан. Агуулгыг эхийн бүх бодлогын хуулбар болгоогүй.

NASEM Summary ба Berkeley Understanding Science-ийн энэ reviewer-ийн шинэ нээлт timeout болсон; тэдгээрийг Nov10-д full text дахин уншсан гэж тайлагнахгүй. Зохиогчийн Nov9 source trace, attribution/нээсэн хүрээ ба хязгаарыг уншсан. Бүх original cited paper/experiment-ийг шинэ системчилсэн review, бүх CI/p-г raw data-аас тооцох, хүн дээр replication/retention, live app/Obsidian, суралцагчийн mastery шалгаагүй. Файл/anchor/manifest-ийн эцсийн нэгдсэн шалгалт root-ийн тусдаа хүрээ.

Бүх16 нэгжид жишээний объект→үйлдэл→учир→нэр, өөр worked/guided/independent, өөр нөхцөл/эсрэг кейс, хоёр давтлага, stop/next ба эхийн хүрээ байна. SESSIONS-ийн48 мөрийн нэг ажил/гаралт/stop/next,3шат hint нь бодит guided ажилтай нийцсэн. CHECKPOINT-үүд ≥6/8, apply/transfer тус бүр2, essential gate, тусламжийн ялгаа, rootPROGRESS authority-г хадгалсан; ганц memo/report-оор бусад ID-г автоматаар тэнцүүлэхгүй.
