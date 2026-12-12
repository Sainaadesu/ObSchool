# FORM · TLC-ийн эвдэрсэн ба зассан загвар

[Курс](../README.md) · [FORM-04](../lessons/FORM-04.md). Хоёр хэрэглэгч, нэг нөөц, `owners` олонлогтой багшийн загвар. `TypeOK` нь эзэмшигч хэрэглэгчдийн дэд олонлог, `SingleOwner` нь эзэмшигчийн тоо ≤1 байх safety invariant. Эвдэрсэн `Acquire` нь зөвхөн хүсэлт гаргагч өмнө нь owner бишийг шалгадаг; зассан хувилбар нь эхлээд `owners={}` байхыг шаарддаг.

## Хэрэгсэл ба эх

Суусан Java 21.0.11-ийг хэрэглэв; global install хийгээгүй. 2026-11-12-нд албан ёсны [1.7.4 release](https://github.com/tlaplus/tlaplus/releases/tag/v1.7.4)-ийн `tla2tools.jar`-ийг system TEMP-д татаж, нийтлэгчийн SHA-1 `bee4a54f3ee3d4afc347c3240ec2d9e93b075104`-тай тулгасан. Бодит tool нь TLC 2.19 (rev 5a47802). Download хийхдээ TLS verification унтраагаагүй. 2026-11-13-нд release page-ийг дахин нээж, яг энэ JAR-тай хоёр загварыг давтан шалгав.

TEMP дахь JAR устсан бол Python standard library-гаар албан ёсны artifact-ийг дахин татаж болно:

```python
from urllib.request import urlretrieve
from pathlib import Path
from tempfile import gettempdir
import hashlib

target = Path(gettempdir()) / 'ai-course-tla2tools-1.7.4.jar'
urlretrieve('https://github.com/tlaplus/tlaplus/releases/download/v1.7.4/tla2tools.jar', target)
assert hashlib.sha1(target.read_bytes()).hexdigest() == 'bee4a54f3ee3d4afc347c3240ec2d9e93b075104'
```

SHA-1 нь нийтлэгчийн artifact identity-тай тулгасан шалгалт; modern signature verification хийсэн гэсэн claim биш. Яг хэрэглэсэн файлын SHA-256-ийг [командын тайланд](../../../research-notes/finish-cs-runtime-commands.json) хадгалсан.

## Ажиллуулах дараалал

Working directory: энэ `examples` хавтас. Source/config-ийг эндээс уншиж, model checker-ийн metadata-г system TEMP-д гаргана.

```powershell
$formJar = Join-Path $env:TEMP 'ai-course-tla2tools-1.7.4.jar'
java -Xmx256m -XX:+UseParallelGC -cp $formJar tlc2.TLC -workers 1 -metadir "$env:TEMP/ai-course-tlc-broken" -config Reservation.cfg ReservationBroken
$LASTEXITCODE
java -Xmx256m -XX:+UseParallelGC -cp $formJar tlc2.TLC -workers 1 -metadir "$env:TEMP/ai-course-tlc-fixed" -config Reservation.cfg Reservation
$LASTEXITCODE
```

2026-11-13-ны бодит RED: `{}` → `{A}` → `{A,B}`, `SingleOwner` violation, **raw exit code 12**. Энэ nonzero exit нь шалгаж буй property-г эвдсэн зориудын загварын үр дүн; tool амжилттай дууссан safety pass биш. Эвдэрсэн хайлт 5 state үүсгэж, 4 distinct state олсон мөчид invariant дээр зогссон, queue-д 1 үлдсэн.

Бодит GREEN: 5 generated / **3 distinct state**, queue 0, no error, **exit code 0**. Эдгээр гурван төлөв нь хоосон / A / B. [Эвдэрсэн raw log](../../../research-notes/finish-cs-ReservationBroken-stdout.txt), [зассан raw log](../../../research-notes/finish-cs-Reservation-stdout.txt), [команд ба exit code](../../../research-notes/finish-cs-runtime-commands.json)-оор тулгана. Өмнөх материалын «exit1» тэмдэглэгээг энэ бодит exit12-оор зассан; syntax error-ийг counterexample гэж тооцоогүй.

Энэ config liveness/fairness шалгаагүй. Бүх parameter, бодит DB/thread/code implementation-ийн proof биш. Шинэ config-д шинэ log хэрэгтэй; багшийн хоёр хэрэглэгчийн pass-ийг суралцагчийн гурван хэрэглэгчийн ажилд хуулж болохгүй.
