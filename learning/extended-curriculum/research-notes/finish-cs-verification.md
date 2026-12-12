# Компьютерын найман курс · эцсийн шалгалт

2026-11-13. Хүрээ: COMP 10, PLT 8, DIST 10, INFO 8, PAR 8, FORM 8, ARCH 10, REV 8 — **70 бүтэн хичээл**. Эх материал бэлтгэсэн 2026-11-12 огноог хадгалж, энэ давтан runtime/тусдаа редакцийн шалгалтыг шинэ огноотой тусад нь бүртгэв. Хичээл бүрийн жишээ, prerequisite, нөхцөл, бие даасан өөрчилсөн ажил, бодит гарчигтай SESSIONS/CHECKPOINT ба manifest-ийг тулгасан. Энэ нь суралцагчийн эзэмшил биш.

## Бодитоор ажилласан хүрээ

[Дахин ажиллуулах verifier](finish-cs-run-verification.py), [яг команд/working directory/date/exit code](finish-cs-runtime-commands.json), [27 тестийн raw log](finish-cs-tests-stderr.txt), [smoke гаралт](finish-cs-demos-stdout.txt), [15 benchmark run](finish-cs-benchmark-stdout.txt), [coverage JSON](finish-cs-coverage.json).

Python 3.14.3 / coverage 7.17.2, Windows 11 x64. Өмнө байсан тусгаарласан QA venv хэрэглэсэн; dependency шинээр бөөнөөр суулгаагүй, DB/cloud/public publish ажил хийгээгүй. **27/27 тест PASS; skip 0.** Энэ эцсийн засварт executable behavior шинээр нэмээгүй; байгаа код/сөрөг тохиолдлуудыг давтан шалгасан.

- COMP: lexer-ийн мөр/багана/Монгол comment, precedence/хаалт/EOF, AST interpreter ↔ stack generator/VM, constant folding ба input хадгалах. Unknown syntax/name/type/AST/opcode, underflow болон final stack-ийн алдааг тестэлсэн. `rate*days+1`, rate=5,days=4 → interpreter=21, VM=21.
- PLT: Num/Bool/If/Add-ийн жижиг алхам, type mismatch, fuel exhaustion, immutable closure snapshot. Нэг body-ийн lexical=6, dynamic=13. Binder-free substitution ба given-environment checking; бүрэн polymorphic inference/soundness proof биш.
- DIST: durable-assumption model-д request→crash→restart→retry нь effect1/replay; volatile model нь зориудын counterexample effect2. Payload conflict, unavailable node, invalid event-ийг шалгасан. Durable гэдэг нь Python simulation-ийн assumption, real DB/disk/fsync биш.
- INFO: H=1.5, H(X|Y)=.5, MI≈.31127812445913283; prefix AABC→001011→AABC; invalid bit/prefix/truncated suffix ба probability normalization; parity/majority deterministic flips. Huffman optimization algorithm эсвэл real-channel experiment гэж нэрлээгүй.
- PAR: бодит хоёр process worker-ийн integration, serial output equality, empty/uneven partition, worker TypeError propagation, pool хаагдсаны дараах дахин run. 128 document×512 token; serial/1/2 worker, process chunk8/32, config бүр 3 cold run =15. Бүгд oracle-тай таарсан. Boundary нь pool startup/serialization/count/merge/shutdown; input generation-гүй. Hot-pool/GPU/shared-state stress test биш.
- ARCH: authoritative source-оос request бүрд permission шалгаад scoped cache key хэрэглэсэн; cache hit үед ч cross-user/revoked/deleted source deny, TTL expiry, input immutability. Synthetic prototype; HTTP/DB load, production permission audit, SLO/restore/a11y runtime биш.
- REV: өөрийн version1/length16/strict UTF-8 format, max4096 byte, readonly/truncation/oversize/version/encoding/trailing-input tests; partial/coalesced stream. ӨҮОУ→`010800d3a8d2aed09ed0a3`→ӨҮОУ. Font rendering, actual socket capture эсвэл PE parser биш.

## Coverage-ийн хэмжсэн хүрээ

Найман өөрийн executable Python файл; tests ба runner-ийг denominator-оос хассан. Spawned child дотор автоматаар instrumentation ажилласан гэж үзээгүй: worker function-ийг parent-д шууд тестэлсэн, process integration-ийг тусад нь ажиллуулсан. Branch-тай нийлсэн хувь ба line хувийг JSON-д хоёул хадгалсан. Тус бүр line coverage ≥80%; simulation/native/proof-ийн чанарыг энэ хувиар орлуулахгүй.

| Файл | Executable line coverage | Branch coverage |
| --- | --- | --- |
| `scoped_cache.py` | 16/16 · 100.00% | 8/8 |
| `mini_language.py` | 115/115 · 100.00% | 48/48 |
| `failure_model.py` | 29/30 · 96.67% | 17/18 |
| `information.py` | 61/61 · 100.00% | 30/30 |
| `benchmark.py` | 20/21 · 95.24% | 8/10 |
| `parallel_words.py` | 26/26 · 100.00% | 14/14 |
| `language_rules.py` | 68/70 · 97.14% | 40/42 |
| `owned_format.py` | 40/40 · 100.00% | 20/20 |

## FORM · бодит RED ба GREEN

Албан ёсны 1.7.4 JAR, TLC2.19 (rev5a47802), суусан Java21.0.11, нэг worker, Users={A,B}, нэг resource. JAR-ийн нийтлэгчийн SHA-1 ба хэрэглэсэн файлын SHA-256 командын report-д бий. Эх/config, metadata нь тусдаа; metadata system TEMP-д гарсан.

[Broken raw log](finish-cs-ReservationBroken-stdout.txt): `{}`→`{A}`→`{A,B}`, SingleOwner violation, 5 generated/4 distinct, queue1, **raw exit12**. Энэ нь зориулсан property failure; syntax failure эсвэл safety PASS биш. [Fixed raw log](finish-cs-Reservation-stdout.txt): 5 generated/**3 distinct**, queue0, no error, **exit0**. Өмнөх эхийн exit1 claim-ийг бодит exit12-оор зассан. Fairness/liveness, arbitrary parameters, real DB/thread/code implementation, Rocq theorem шалгаагүй.

## Педагогикийн хоёр дахь аудит, засвар

Бүх 70 нэгжийн core тайлбар/багшийн жишээ/эсрэг кейсийг өмнөх зохиогчоос тусдаа уншиж, PLAN-ийн хүрээтэй тулгасан. COMP lexer/parser/eval/IR/VM бүрэн жижиг teacher implementation ба түүний хязгаар ил. COMP-09-д бодит C/main/LLVM IR эх, compile→object→link→process command, хүлээх output/actual-run ялгаа нэмсэн. Native toolchain PATH-д олдоогүйг fresh command inventory-оор тулгасан; native success зохиогоогүй.

FORM-02-ийн ¬∀ ба ∀¬ Монгол тайлбарын хоёрдмол утгыг зассан. FORM-06-д induction/loop invariant-ийн n≥0 бүхэл тоо, overflow-гүй нөхцөлийг ил нэмсэн. FORM-04 ба бүх runtime receipt-д TLCexit12-ыг зассан. PAR-03-ын worker error-ийг actual TypeError-тай нийцүүлсэн. ARCH-07-ын timeout/wrong-content тооллогын давхцахгүй нөхцөлийг нэмж, давхардал байвал union count хэрэгтэйг тодруулсан.

Бүх lesson runtimeScope, BUILD_STATUS, CHECKPOINT, manifest-ийг бодит fixture evidence-тэй шинэчилж, courseREADME→lab→raw log холбоос хийсэн. Хуучин PLAN/SOURCES нь төлөвлөгөөний 2026-11-11 түүх; одоогийн status биш. `build-cs-author.py`-г subsequent manual fixes-ийг дарж болох **түүхэн helper, дахин generation хийх entry point биш** гэж тодруулсан.

Энэ давталтад шинээр нээсэн эх: [Clang stage flags](https://clang.llvm.org/docs/CommandGuide/clang.html), [LLVM object/linking](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl08.html), [Python3.14 process executor](https://docs.python.org/3.14/library/concurrent.futures.html), [TLA+1.7.4 release](https://github.com/tlaplus/tlaplus/releases/tag/v1.7.4). Өмнөх бүх source receipt-ийг 2026-11-13-нд дахин нээсэн мэт огноо солиогүй.

## Ил үлдээсэн runtime хязгаар

COMP/REV: C/LLVM/native object/link/debug/disassembly/Ghidra UI ажиллуулаагүй; эх+команд+acceptance protocol бэлэн. COMP native acceptance ба REV actual dynamic observation хүлээгдэнэ. PAR GPU/kernel/hardware counters; DIST real network/storage/consensus; ARCH live HTTP/DB load/restore/keyboard/WCAG шалгаагүй. FORM safety instance нь liveness/proof биш. Эдгээрийг суралцагчийн төгсөх шалгуураас хасаагүй.

Root PROGRESS, personal READING, хуучин learner evidence-д энэ agent бичилт хийгээгүй. Статик navigation/manifest/source hash-ийн [тайлан](finish-cs-static-checks.json) нь runtime шалгалтаас тусдаа.
