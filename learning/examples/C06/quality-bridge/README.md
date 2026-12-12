# C06-04 · CSV → хоёр график файл

Зохиомол daily energy өгөгдөл. Суралцагчийн W2-ийн шийдэл биш. [Бүтэн хичээл](../../../lessons/C06/C06-04.md).

2026-11-12-нд existing C06 `.venv`-д Matplotlib байхгүйг шалгасан. Зөвхөн энэ шинэ хавтасны `.venv`-д Matplotlib3.11.2 ба шаардлагатай dependency суулгасан; global Python/хуучин pandas environment өөрчлөөгүй. `requirements.txt` шууд dependency; `requirements.lock` бодит fresh install-ийн бүх11package-ийн хувилбар.

Root PowerShell, өөрийн шинэ practice environment:

```powershell
& C:\Python314\python.exe -m venv practice/C06/plots/.venv
& practice/C06/plots/.venv/Scripts/python.exe -m pip install -r learning/examples/C06/quality-bridge/requirements.lock
& practice/C06/plots/.venv/Scripts/python.exe -X utf8 -m unittest discover -s learning/examples/C06/quality-bridge -p test_plot_report.py -v
& practice/C06/plots/.venv/Scripts/python.exe -X utf8 learning/examples/C06/quality-bridge/plot_report.py --out practice/C06/plots/run-01
```

Output target өмнө байвал зогсоно. Эх CSV-г дарж өөрчлөхгүй. Хоёр PNG, хоёр SVG, `summary.json` гарна; график бүр өөр асуулттай. А6кВт·ц/known2/missing1, Б4/known3/missing0. Нийт10 гэдэг нь зөвхөн known утгууд; бүтэн хэрэглээ, тариф, үр ашиг, шалтгааныг батлахгүй.

**Бодит шалгалт:** Python3.14.3, Matplotlib3.11.2,5unittest method pass. Stub дээр validation/summary-ийн10assertion failure эхэлж гарсан. Header/unit, бодит өдөр/яг хэлбэр, duplicate, missing/0, nonfinite/сөрөг/invalid number, room/column, source unchanged, label/unit, line gap, PNG/SVG экспорт, existing target refusal орсон. Coverage.py-г өмнө суусан C08 environment-ээс зөвхөн measurement tool болгон импортолж хэмжсэн; C08код/орчин өөрчлөөгүй. [coverage.json](coverage.json): бүх шинэ `plot_report.py`90statement-ийн84=93.33%,24branch-ийн22=91.67%, combined92.98%. Test/vendor/venv ороогүй; source CLI-г scope-оос хасаагүй. CLI parse/error ба367өдрөөс урт хүрээний замд үлдсэн coverage бий.

CLI-г бас бодитоор ажиллуулж [rendered-reviewed-2026-11-12](rendered-reviewed-2026-11-12/summary.json)-д output хадгалсан. [Нийлбэр PNG](rendered-reviewed-2026-11-12/known-total.png), [өдрийн PNG](rendered-reviewed-2026-11-12/daily-reading.png)-г нүдээр нээж шалгасан. Эхний render-ийн доод caption/axis label давхцлыг `supxlabel`-ийн layout-аар зассан. Монгол label, нэгдсэн unit, n/missing, line gap, тайлбарын зайг шалгасан. SVG мөн үүссэн; олон publisher/browser/font орчны бүрэн visual audit хийгээгүй. Бодит тоолуур/суралцагчийн ажил биш.

Эх:2026-11-12 Matplotlib [Quick start](https://matplotlib.org/stable/users/explain/quick_start.html), [savefig](https://matplotlib.org/stable/api/_as_gen/matplotlib.figure.Figure.savefig.html), v3.11.2 primary repository-ийн Figure/layout/backend хэсгийг Context7-оор давхар тулгасан.
