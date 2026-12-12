# M01-ийн заасан жишээ

Энэ бол AI зохиосон **тайлбарлах жишээ**. Суралцагчийн P1 эсвэл бие даасан шалгалтын шийдэл биш. `server.mjs` нь зөвхөн нэрлэсэн файлуудыг өгдөг локал хэрэгсэл; backend сэдвийг M06-д заана. Package dependency байхгүй; `npm install`, API key, админ эрх шаардахгүй.

Node 24.2+ шаардлагатай (`import.meta.main` ашигласан). Бэлтгэсэн орчин Node v24.13.1, npm 11.8.0.

PowerShell-д курсийн үндсэн хавтсаас:

```powershell
Set-Location -LiteralPath '.\course\examples\M01'
npm.cmd start
```

- `http://127.0.0.1:4171/` — M01-01, HTTP хүсэлт.
- `http://127.0.0.1:4171/semantic` — M01-02, CSS-гүй HTML.
- `http://127.0.0.1:4171/layout` — M01-03, responsive CSS.
- `http://127.0.0.1:4171/missing` — зориудын 404.

Серверийг тэр terminal-д `Ctrl+C` дарж зогсооно. Form GET хүсэлт илгээж URL-д demo нэр оруулна; жагсаалт нэмэх, хадгалах, серверээр input зөв эсэх шалгах боломж одоохондоо байхгүй. `required`/`minlength` нь browser-ийн тусламж болохоос серверийн хамгаалалт биш.

Хэрэгслийн HTTP шалгалт (суралцагчийн чадварын шалгалт биш):

```powershell
npm.cmd run verify
```

Browser-ийн keyboard, narrow layout, native validation-ийг хичээлийн зааврын дагуу тусад нь шалгана. HTTP шалгалт эдгээрийг батлахгүй.

## Бэлтгэх үеийн бодит шалгалт · 2026-10-30

- `npm.cmd run verify`: 5 resource, query, 404, private файл өгөхгүй байх, 405, HEAD бүгд PASS.
- Байгаа Playwright 1.58.2-ийн Chromium-оор `node verify-browser.mjs 'C:/Users/sotgo/playwright/node_modules/playwright/index.mjs'`: semantic heading, хоосон required form, GET query, жагсаалт өөрчлөгдөхгүй байх, Tab focus, 320/768/1280px урт нэртэй overflow шалгалт PASS. Энэ зам нь зохиогчийн орчин; суралцагч өөрийн суулгасан module-ийн замаар сонголтоор ажиллуулна. Үндсэн жишээнд Playwright шаардахгүй.
- `output/playwright/layout-320.png`, `layout-1280.png`-г нүдээр үзсэн: panel-ууд багтаж, текст мөр хуваагдсан, focus харагдсан.
- Git 2.52.0.windows.1 дээр тусгаарласан TEMP demo-д add/commit, unstage хийхэд файл үлдэх, branch fast-forward, ignore, local bare remote push, шинэ clone шалгалт PASS. Курсийн эх repo-д commit/push хийгээгүй.

Хязгаар: browser-ийн жинхэнэ 200% zoom, дэлгэц уншигч, бүх accessibility шалгуур, public remote authentication-ийг энд шалгаагүй. Эдгээрээс суралцагчийн checkpoint-д хамаарахыг өөрийн ажлаар батална. Энэ тайлан AI-ийн заасан жишээний шалгалт; суралцагчийн эзэмшлийн үнэлгээ биш.
