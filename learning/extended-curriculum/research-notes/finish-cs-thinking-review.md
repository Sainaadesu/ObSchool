# CAUS / GAME / DEC · тусдаа уншсан review

2026-11-13. Read-only review: CAUS-03/06/07/08, GAME-03/04/06, DEC-03/04/05; prerequisite шалгахдаа CAUS-02/04/05, GAME-01 ба гурван курсийн PLAN/SOURCES-ийг давхар уншив. Эдгээр курсийн эх файлд энэ agent өөрчлөлт хийгээгүй. Root agent-д доорх санал, тооцоог хүргэсэн.

## Үр дүн

Арифметик эсвэл тодорхойлолтын CRITICAL/HIGH blocker илрээгүй. [Fraction ба тоон давтан тооцоо](finish-cs-thinking-arithmetic.json)-нд гарсан шалгалт:

| Нэгж | Давтан шалгасан дүн ба нөхцөл |
| --- | --- |
| CAUS-03 | Random assignment нь боломжит үр дүнгээс assignment-ийг дизайнаар салгах, random sampling нь ерөнхийлөлд өөр үүрэгтэй. Нэг жижиг сугалааны imbalance нь randomization бурууг дангаар батлахгүй; attrition/interference хязгаарыг зөв үлдээсэн. |
| CAUS-06 | Consistency, conditional/unconditional exchangeability, positivity, interference ялгаатай. L/A/Y нь CAUS-04/05-д тодорхойлогдсон, Y(1)/Y(0) нь CAUS-02-т байгуулсан; эхний хэрэглээ дутуу биш. |
| CAUS-07 | Зорилтот жин .5/.5: A1=.6,A0=.4,diff=.2 буюу20pp. Жин .25/.75: A1=.5,A0=.3,diff=.2. Нүд бүрийн n үгүй үед interval зохиогоогүй. Хоосон нүд=0 биш гэдэг хязгаар зөв. |
| CAUS-08 | (60−40)−(35−30)=15pp. Parallel trends нь untreated potential outcome trend-ийн тухай, түвшин ижил гэсэн шаардлага биш; урьдчилсан үе дангаар assumption батлахгүй. |
| GAME-03 | GAME-01-ийн prisoner matrix-д (нэмэхгүй,нэмэхгүй)=(1,1) нь stage Nash; (нэмнэ,нэмнэ)=(3,3) нь хамтаар илүү сайн ч unilateral4 рүү шилжих урамшуулалтай. Coordination example-д AA,BB хоёул Nash. |
| GAME-04 | Болд3>1 тул support; Ану3>1 тул enter. Reject payoff4 болоход reject нь best response болж, Ану1>0 тул out. Strategy нь off-path action-ийг хамарсан бүрэн төлөвлөгөө гэсэн тайлбар зөв. |
| GAME-06 | 3/(1−δ) ≥4+δ/(1−δ) ⇔δ≥1/3, зөвхөн0≤δ<1 дотор. δ=.5:6vs5;δ=.2:3.75vs4.25. Punishment(1,1) нь өмнөх stageNash тул credible; infinite repetition/perfect monitoring assumptions хэрэгтэй. |
| DEC-03 | Expected money A4,B5; square-root utility A2,B≈1.58114. Utility function зохиомол, хүнээс хэмжсэн мэт claim үгүй. |
| DEC-04 | 16/24=2/3;4/76=1/19. Sensitivity80%,false-positive10%,base10%,N1000→TP80/FP90/FN20/TN810,PPV8/17. Урвуу conditional-уудыг зөв ялгасан. |
| DEC-05 | Rain.5 үед no-info60,perfect80,EVPI20. Rain.2 үед no-info80,perfect92,EVPI12. Зөвхөн мэдээллийн дараа сонголтоо тохируулж болох, additive score/cost гэсэн энэ жижиг загварт хамаарна. |

## Дараагийн редакцад хэрэгтэй жижиг засвар

1. **GAME-04 · MEDIUM, terminology bridge:** “бүрэн мэдээлэл” гэдэг Монгол хэллэгийг perfect information-ийн яг механизмтай холбож, “өөрийн ээлжид өмнөх бүх үйлдэл/одоо очсон зангилааг мэднэ” гэж тодруул. Бусдын payoff/type мэдэх complete information-той нэг ойлголт болгож заахгүй. Тоон модны шийдэл өөрчлөгдөхгүй.
2. **GAME-06 · MEDIUM, prerequisite bridge:** 3+3δ+3δ²+… гэсэн эхний 2–3 үе → 3/(1−δ) гэсэн холбоог үндсэн тайлбарт нэг алхмаар харуул; одоогоор geometric-series identity зөвхөн hint-д бий. Мөн punishment(1,1)-ээс unilateral deviation0 тул stageNash болохыг нэг өгүүлбэрээр холбоод credible punishment-ийг зөвхөн нэрээр үлдээхгүй.
3. **CAUS-06 · LOW, recall:** L=өмнөх идэвх, A=dashboard оноолт, Y=дуусгасан нэгж гэдгийг богино сэргээж, “ижил L дотор Y(1),Y(0)-ийн тархалт assignment-аас хамаарахгүй гэж үзэх” гэсэн conditional exchangeability-ийн утгыг тодруулбал шинээр орсон уншигчид тустай. Тэмдэг өмнөх хичээлд тодорхойлогдсон тул correctness blocker биш.
4. **CAUS-08 · future scope:** IV нь одоо design overview, зөвхөн DiD тооцдог. Хэрэв хожим Wald/LATE numerical estimator заавал monotonicity, compliers/local estimand, nonzero first-stage ба exclusion/independence-ийг бүрэн холбоно. Одоогийн DiD-only хамралтад IV proof/тооцоог нэмэх шаардлага үүсгээгүй.

## Энэ давталтад нээсэн эх

2026-11-13-нд [Cunningham potential outcomes/randomization](https://mixtape.scunning.com/03-potential_outcomes_and_randomization), [unconfoundedness](https://mixtape.scunning.com/05-causal_cross_sectional_designs), [DiD](https://mixtape.scunning.com/09-difference_in_differences), [RD](https://mixtape.scunning.com/06-regression_discontinuity), [IV/LATE monotonicity](https://mixtape.scunning.com/07-instrumental_variables), [Yale Nash](https://oyc.yale.edu/economics/econ-159/lecture-5), [Yale perfect information](https://oyc.yale.edu/economics/econ-159/lecture-15), [Yale repeated games](https://oyc.yale.edu/economics/econ-159/lecture-22), [SEP Decision Theory](https://plato.stanford.edu/entries/decision-theory/), [SEP Bayes](https://plato.stanford.edu/entries/bayes-theorem/)-ийг нээж тухайн ойлголтын хэсэгтэй тулгав. Бүхэл ном/курс дуусгасан гэсэн claim биш.

Bulbulia-ийн PMC11588567 хуудсыг дахин нээхэд browser reCAPTCHA буцсан; энэ давталтаар бүтэн эхийг үзсэн гэж тооцоогүй. CAUS-ийн definition-ийг бусад нээгдсэн author эх, өмнөх lesson receipt болон өгөгдсөн жишээгээр ялгаж хянав. 2026-11-12-ны source receipt-ийг энэ failed access-аар чимээгүй шинэчлээгүй.

## GAME засварын хаалт · 2026-11-13

Parent-ийн зассан GAME-04 ба GAME-06 core мөрүүдийг дахин уншив. GAME-04 одоо perfect information-ийг өмнөх бүх үйлдлийг ажиглах, complete information-ийг өгөөж/дүрмийг мэдэх өөр нөхцөл гэж тодорхой ялгасан; өөрчилсөн payoff ажилд бусад тоог хэвээр үлдээхийг заасан. GAME-06 нь үе тус бүрийн өгөөжийг сэргээж, 3+3δ+3δ²+… болон S−δS=1-ээс геометр нийлбэрийг 0≤δ<1 нөхцөлд гаргасан. Cooperation/deviation inequality-гээс δ≥1/3 зөв гарсан. Дараах (1,1) нь unilateral deviation0-оос дээр тул stage Nash гэсэн credible punishment-ийн холбоог ил болгосон.

Өмнөх GAME-04/06 MEDIUM teaching-bridge саналууд **хаагдсан**. Энэ closure нь өөрчилсөн мөрүүдийн уншлага/алгебрийн аудит; empirical behavior, learner mastery эсвэл шинэ runtime proof биш.
