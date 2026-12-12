# A03 — Keyword/extractive baseline, ACL ба тусдаа сорилын файлууд

Энэ нь LLM/RAG provider-гүй жижиг baseline: зөвшөөрсөн эхийг filter → keyword rank → нэг эхийн quote.
Хичээл: [A03-01](../../lessons/A03/A03-01.md), [A03-02](../../lessons/A03/A03-02.md), [A03-03](../../lessons/A03/A03-03.md).

`documents.json` нь нийтийн ба Alice/Bob-ийн **зохиомол** баримтууд.
`dev.json` нь хөгжүүлэх, `regression.json` нь мэддэг алдаа, `heldout.json` нь final split-ийн сургалтын загвар.
Эдгээр public файлыг уншиж болдог тул **бодит unseen heldout биш**.
Өөрийн төсөлд хүний хянасан, тааруулахад ашиглаагүй шинэ эцсийн кейс шаардлагатай.

Repo root-оос:

```powershell
& C:\Python314\python.exe -X utf8 learning/examples/A03/search_eval.py --split dev
& C:\Python314\python.exe -X utf8 learning/examples/A03/search_eval.py --split regression
& C:\Python314\python.exe -X utf8 -m unittest discover -s learning/examples/A03 -p 'test_*.py'
```

2026-11-06, Python 3.14.3: dev ажилласан; regression CLI smoke тестээр ажилласан; нийт 9 тест OK.
Dev d1/d2 retrieval recall=1, d3/d4 correct abstention; cited source-ID leakage false.
6 core тест ба 3 CLI тест; CLI нь dev/regression dispatch, heldout guard-ийг шалгана.
`--split heldout` нь `--frozen`-гүй бол exit 2 өгдгийг шалгасан.
`--frozen` нь сануулга, бодит freeze/үнэлгээний шударга байдлыг enforce хийдэггүй.
Энэ бэлтгэлд heldout candidate/live API үнэлгээ хийгдээгүй.

`retrieved_ids` нь search-ийн олсон top-k; `source_ids` нь хариунд ишилсэн эх.
`retrieval_recall` нь expected relevant IDs-ийн хэдийг олсныг; no-answer-д null.
`grounded_exact` нь бүтэн quote эхтэй яг таарсан эсэх, semantic LLM grounding judge биш.
`access_leak` нь cited source IDs allowlist-ээс гарсан эсэх, text/paraphrase/cache/log-ийн бүрэн leakage detector биш.
`user` аргумент server аль хэдийн баталгаажуулсан гэж үзсэн; real authentication/session байхгүй.
Injection эх нь өгөгдөл хэвээр; tool/network/action огт байхгүй. Browser rendering хамгаалалт туршаагүй.

Бодит gate: keyword baseline→шаардлагатай prototype→хүний rubric/dev/freeze/heldout/regression→quality/latency/cost.
Retrieval, grounding/correctness, abstention, tenant/content leakage тус тус зайлшгүй шалгана.
Ашиг нотлогдоогүй бол RAG/AI-г product-д үлдээхгүй шийдвэр зөв; prototype+comparison evidence хэрэгтэй.
Энэ prototype-ийн ногоон тест нь real DB/ACL, live AI benefit, ≥80% learner source coverage-ийг орлохгүй.
[BUILD_STATUS](../../BUILD_STATUS.md)-аас бодит хэмжсэн хүрээ/дутуу нотолгоог тулга.
