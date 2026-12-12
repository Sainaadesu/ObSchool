# C12 — AI provider-оос хамаарахгүй офлайн гэрээ

Зохиогчийн сургалтын жишээ. Суралцагчийн W4 биш; API/model/SDK/key/network/spend ашиглаагүй.
Хичээл: [C12-01](../../lessons/C12/C12-01.md), [C12-02](../../lessons/C12/C12-02.md), [C12-03](../../lessons/C12/C12-03.md).

`ai_contract.py` нь хүсэлтийн хязгаар, гурван шошго, JSON response validation, bounded timeout retry-г үзүүлнэ.
`cases.json` нь 24 зохиомол шошготой кейс; **AI зохиогчийн санал, human_reviewed=False**.
W4-д ашиглахаас өмнө хүн шошго/учрыг хянаж хувилбарыг freeze хийх шаардлагатай.

Repo root `C:\Users\sotgo\full-stack`-оос, бэлтгэлийн Python 3.14.3 дээр:

```powershell
& C:\Python314\python.exe -X utf8 learning/examples/C12/ai_contract.py
& C:\Python314\python.exe -X utf8 -m unittest discover -s learning/examples/C12 -p 'test_*.py'
```

2026-11-06: demo ажилласан; baseline correct=20/24, abstentions=12.
8 нь зөв татгалзалт, 4 нь baseline-ийн мэдэхгүй үгээс үүссэн хэрэггүй татгалзалт.
14 тест OK: schema/type/size, unknown label, prompt data, empty/long input, budget, timeout, CLI report, duplicate JSON key, whitespace-only reason.
Нэмэлт хяналтаар давхардсан key болон хоосон утгатай reason өмнө нь зөвшөөрөгдөж байсныг унасан тестээр үзүүлж зассан. Parser-ийн бүтэц шалгалт нь reason-ийн үнэн зөв/нууцлалын semantic хяналт биш.
Буруу төсвийн bool/float/string case эхлээд унасан; transport-оос өмнөх validation-аар зассан.

`transport(prompt, 2.0)` нь live deadline хэрэгжүүлдэг client биш: callback түүнийг мөрдөх гэрээ.
Төсвийн нэгж нь зохиомол reservation; token, төгрөг, бодит provider cost биш.
Бодит adapter нь auth key-г server env-ээс авч, schema/refusal/incomplete/status/deadline/usage-ийг map хийх ёстой.
Permission-ийг model шийдэхгүй; энэ demo үйлдэл хийх tool огт олгоогүй.
Fixture зөв label өгсөн нь LLM-ийн чанар батлагдсан гэсэн үг биш.

Тестүүд нь сургалтын prototype/contract-ийн шалгалт.
Суралцагчийн C10/W4 executable source-ийн ≥80% coverage ба mandatory security cases тусдаа төгсөх gate.
Coverage-ийн хэмжсэн тайлан/хүрээг [BUILD_STATUS](../../BUILD_STATUS.md)-аас тулга; тестийн тоог хувь гэж нэрлэхгүй.
Шинэ dependency хэрэггүй. Бодит хувийн мэдээлэл, secret бүү нэм.
