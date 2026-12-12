# C10 · Unit ба auth/API regression

`policy.py` нь immutable rename дүрэм; `secure_api.py` нь тэр дүрмийг bearer token/owner check-тай холбосон **RAM fixture**. Бүрэн login/DB/production session үйлчилгээ биш.
Эхлээд [C08 isolated env](../C08/README.md)-ийг бэлтгэ. Root-оос:

```powershell
Push-Location learning/examples/C10
try {
  & ../C08/.venv/Scripts/python.exe -m pytest --cov=policy --cov=secure_api --cov-branch --cov-report=term-missing --cov-report=json:coverage.json --cov-fail-under=80 -q
} finally { Pop-Location }
```

`pytest.ini` нь root namespace import-ийн замыг өгнө. Бэлтгэлд **9 тест pass**, хэмжсэн `policy.py`8 statement/6 branch ба `secure_api.py`32 statement/2 branch **100%**.
Кейсүүдэд owner/other/no-auth, whitespace/empty/long/non-text, forged owner, expiry, logout replay, malformed token, **зөвхөн Cookie дахь token болон wrong Basic scheme-ийг401** болгох орсон.
Энэ тайлан C08 token primitives, DB, бүх UI эсвэл өөрийн W3-ийн source-ийг хамраагүй; тэдгээрийн шалгалт тусдаа.

Revocation state нь frozenset боловч server-ийн read-modify-write нь атомик биш: хоёр зэрэг logout lost update үүсгэж болно. Restart/олон worker-т хадгалагдахгүй. Иймээс үүнийг production revocation architecture гэж ашиглахгүй; өөрийн W3-д persistent атомик store ба concurrency тест нэмнэ.
Auth cookie-г fixture хүлээхгүй тул cookie-only хүсэлт auth болохгүй. Cookie session руу соливол CSRF/Origin, rotation, Secure/HttpOnly/SameSite болон lifecycle кейсүүдийг нэмнэ.
Source coverage өндөр байсан ч байгаагүй бизнес шаардлага/бодит DB transaction/аюулгүй ажиллагаа нотлогдохгүй.

API contract-ийн runtime validation, parameterized query, permission гурав өөр хамгаалалт. Нэгийг нөгөөгөөр орлуулахгүй.
Өөрийн шинэ bug-д унасан regression тест → засвар → refactor; hardcoded production secret, private data, бодит үндсэн DB ашиглахгүй.

Хичээл: [C10-01](../../lessons/C10/C10-01.md), [C10-02](../../lessons/C10/C10-02.md), [C10-03](../../lessons/C10/C10-03.md).
