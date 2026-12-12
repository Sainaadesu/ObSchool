# C04 · Нөөц, HTTP, оношлогооны local fixture

Шалгасан **2026-11-06, Python3.14.3, Windows**; standard library л хэрэглэнэ.
AI-ийн fixture нь зөвхөн `127.0.0.1`, OS сонгосон түр port-д сонсоно.
Public host, сүлжээний scan, service deploy, system permission өөрчлөхгүй.

Root-оос:

```powershell
& 'C:\Python314\python.exe' -X utf8 .\learning\examples\C04\resources.py
& 'C:\Python314\python.exe' -X utf8 .\learning\examples\C04\local_http.py
& 'C:\Python314\python.exe' -X utf8 .\learning\examples\C04\diagnose.py
& 'C:\Python314\python.exe' -W error::ResourceWarning -m unittest discover -s .\learning\examples\C04 -p test_examples.py -v
```

Бодит үр дүн:

- resources: sizes(4,3), total7, cleanedTrue; PID-ийн яг дугаар тогтмол биш.
- local_http: status200, application/json, Монгол message.
- diagnose: `/ok ok`, `/missing http:404`, `/bad invalid-data`, `/slow timeout`.
- Closed server: бэлтгэх Windows сорилд `timeout`; өөр timing/OS дээр `connection` байж болно.
- **7 unittest method PASS**; бодит loopback route, file bytes/missing path, exception ангилал/bug propagation, CLI гаралт болон inherited proxy-ийн regression-ийг шалгасан.

Эхний шалгалтад HTTPError response хаагаагүй ResourceWarning илэрсэн; `error.close()` нэмж дээрх warning-error runner-ээр PASS болсон.
Server shutdown/server_close/thread join нь request error байсан ч хийгдэнэ.
Буруу `http_proxy` өвлөсөн үед local хүсэлт timeout болж байсан RED-ийг бодит socket/CLI тестээр дахин гаргасан. `open_local` нь `ProxyHandler({})`-тай тусдаа opener ашигласны дараа GREEN; global proxy/env-ийг өөрчлөхгүй, fixture-ийн localhost хүсэлтийг л шууд илгээнэ.
Fixture request log-ийг чимээг багасгахын тулд унтраасан; production logging-ийн загвар биш.
Python http.server нь production серверийн security/scale шийдэл биш.
DNS, TLS/certificate, firewall, live Get-NetTCPConnection, permission/ACL, internet deploy-г энэ suite шалгаагүй.
Тайлбар: [C04-01](../../lessons/C04/C04-01.md), [C04-02](../../lessons/C04/C04-02.md), [C04-03](../../lessons/C04/C04-03.md).
