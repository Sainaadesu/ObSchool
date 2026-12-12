# ST · Зохиогчийн агуулга ба сургалтын шалгалт

2026-11-09 ·8 хичээл, SESSIONS/CHECKPOINT,3CSV. Зохиогчийн уншлага; бие даасан peer review биш. Бодит туршилт, preregistered study, learner assessment хийгээгүй.

| Нэгж | PLAN-ийн утга → бодит тайлбар/ажил |
| --- | --- |
| ST-01 | Observation/question/hypothesis/prediction/theory, empirical/value, inquiry нь ганц5 алхам биш → §1–3; шошгоны шинэ асуулт/2 тайлбар/prediction → §5 |
| ST-02 | Operational definition/unit/outcome/denominator, reliability vs validity, missing/measurement/selectionbias, satisfaction≠performance → §1–3;12CSVguided; ойлгосны2 хэмжүүр → §5 |
| ST-03 | Testability/falsifiability/Popper-ийн хил, auxiliary/noise, supporting≠proved, competing predictions/урьдчилсан vs хожмын санаа → §1–3; шинэ урт/дугаарын matrix → §5 |
| ST-04 | Association/Pearsonlinearcorrelation, cause/counterfactual/reverse/confounding/selection, nonlinearzero caveat/observationaldesign боломж → §1–3,6;10CSVguided; өглөө/оройн3 зураг → §5 |
| ST-05 | Independent/dependent/control, randomsampling vs assignment/finite imbalance, яг хэн blind, primaryoutcome/NA/exclusion/stop/prereg, consent/privacy/гарахэрх → §1–3; шинэ proposal/локал plan → §5 |
| ST-06 | Absolute/relative/percentagepoint, effectsize/practical/design, samplevariation, конкрет зорилтот mean/өөр interval/repeatedcoverage, nullmodel/statistic/two-sidedtail/p conditionalpositive утга → §1–3;4 өгүүлбэрийн засвар/100–150 үг → §5 |
| ST-07 | Headline→method/results/limits, peerreview хил, same/newdata, NASEMterms/салбарынялгаа, nonreplication≠fraud, publicationbias/selective/confirmatory/exploratory/systematicreview хил → §1–3; E1–E4 table/150–200 үг → §5 |
| ST-08 | Question/measurement/prediction/design/plan→data→result/report/revision;8essentialconditions → §1–5;16row stagedCSV ба500–700 үг report; CHECKPOINT |

Бүх нэгж§4 guided work,§5 adapted independent output,§6transfer+countercase,§7 хоёр review task,§8direct sources/section/date/limits. SESSIONS24 мөр,8 нэгж×3 суулт exactH2endpoints, нэг output/stop/next,3 шат hint. ST-08 data-г proposal-ийн дараа үзүүлэх, урьдчилж харсан бол үнэнээр ялгах заавартай; техникийн нууцлал мэт амлаагүй.

## Бодит шалгалт

[example-checks.json](example-checks.json)-д Python-оор: ST02teacher60%/40s/35s; ST04teacher18−11=7; ST06exhaustive16coinsequences/twoextremes=2/16;40→50-ийн10percentagepoints/25%relative; ST08teacher40→30-ийн25% бууралт. Dataset12+10+16rows/ranges/uniqueIDs/missingvalues зөв. Stage2-ийн120 секунд нь амжилтгүй үед censoringboundary, зөв олсон хүний exact time биш гэдгийг README-д тайлбарласан.

R1/R2 ба independent report-ийн CI/p нь supplied fictional summary, rawdata-аас inference бодоогүй; ST06-ийн50s/гурван interval зориудын зураглал. MonteCarlosimulation, humanexperiment, realreplication, randomassignment бодитоор хийгээгүй. Шалгасан арифметик нь зохиомол input нийцлийг батална; empirical effect батлахгүй.

## Семантик ба сурган заах хоёр дахь уншлага

Хэмжих зүйл/тооны утгыг томьёоноос өмнө байгуулсан; p нь model үнэн гэсэн нөхцөлтэй statistic tail-ийн probability гэдгийг4 зоосоор тайлбарласны дараа буруу inversion-уудыг ялгасан. CI-ийн target нь тогтмол populationmean, endpoints түүврээр өөрчлөгдөх, individualrange биш гэдгийг concrete sketch-ээр нэмж зассан. Ганц p/CI/design нэр бүх нотолгоог орлохгүйг хадгалсан.

OpenStax-ийн absolute“onlyexperiment” simplification-ийг хичээлд абсолют болгоогүй, Berkeley observationaltesting-тэй тулгаж нэмэлт design/assumptions-ийн хэрэгцээг хэлсэн. Blinding-ийн нэрнээс илүү хэн юу мэдэхгүйг тодорхойлсон. Ethics нь АНУ-ын институцийн жишээ, Монголын хүчин төгөлдөр хууль/approval гэж үзээгүй.

Даалгаврын бүх оролт/NA/хэлэлцэх scope өгөгдсөн; дутуу методыг зохиох шаардлагагүй. Багшийн worked кейс нь independent output-ын яг data/дүгнэлт биш; ST08-ийн өнгөтшошго аудит нь байршлынкодын report-оос өөр. Хүн дээр ойлгомж/цаг/retention шалгаагүй. Obsidian live харагдац шалгаагүй. Root PROGRESS өөрчлөөгүй; peer review тусдаа.
