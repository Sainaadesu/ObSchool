# C07-04 · Нөхцөлтэй CSS нөхөлтийн жишээ

[Бүтэн хичээл](../../../lessons/C07/C07-04.md). Оношлогоонд CSS/JS prerequisite батлагдаагүй үед шаардлагатай хэсгийг сонгоно; батлагдсан хүнд C07-ийн замыг автоматаар сунгахгүй. HTML/CSS static form; request нь зөвхөн GET query үүсгэнэ, захиалга хадгалахгүй. Password/хувийн мэдээлэл оруулах form биш.

```powershell
& C:\Python314\python.exe -m http.server 8322 --bind 127.0.0.1 --directory learning/examples/C07/quality-bridge
```

`http://127.0.0.1:8322` нээ. Дуусахад өөрийн terminal-д Ctrl+C. Шинэ dependency хэрэггүй. CSS class/type cascade, box model, inherited font, flex wrapping, long-text overflow, focus-visible-ийг нэг хоёр-талбарт form дээр харуулсан.

Хуучин JS-ийн нарийн map хичээлийн§7-д; нэг Mxx хэсэг уншсан нь Cxx тэнцсэн гэсэн үг биш. Хуучин жишээ ажиллуулах бол өөрийн README-г нь уншина.

2026-11-12: Chromium145.0.7632.6/Playwright1.58.2 дээр empty CSS RED(`black`≠expectedclasscolor)→GREEN. Class өнгө rgb22/78/99,320px horizontal-overflowгүй, focus outline, keyboard Tab/Shift+Tab order,1000px хоёр field ижил top гэсэн бодит browser шалгалт pass. 320/1000px screenshot-ийг нүдээр нээсэн; Монгол нэр/focus/long text тасраагүй. Actual200% browser zoom, бүх browser/дэлгэц уншигчийн бүрэн аудит хийгдээгүй.

Existing C09 Playwright dependency байгаа үед, дээрх server-тай root-оос:

```powershell
node learning/examples/C09/quality-bridge/browser-check.cjs --css-only
```

Тест шинэ package/browser суулгахгүй; C09node_modules-ийг зөвхөн installed tooling болгон ашиглана. Screenshot нь `learning/examples/C09/quality-bridge/output/playwright/css-320.png`, `css-1000.png`-д. CSS-г function/branch runtime coverage хувьтай адилтгахгүй; browser behavior/visual evidence-ээр шалгасан.

Шинээр нээсэн MDN CSS cascade/specificity/box model/flexbox-ийн URL/яг хэсэг/жишээний өөрчлөлт нь хичээлийн§10-д бий.
