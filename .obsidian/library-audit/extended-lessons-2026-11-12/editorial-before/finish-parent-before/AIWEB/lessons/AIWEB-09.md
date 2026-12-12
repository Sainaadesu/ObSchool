---
course_id: AIWEB
unit_id: AIWEB-09
material_status: source_checked
prepared_date: 2026-11-12
---
# AIWEB-09 · Аюулгүй хөгжүүлэлт

[Курс](../README.md) · [Суулт](../SESSIONS.md#aiweb-09) · [Шалгуур](../CHECKPOINT.md)

## Өгөгдөл хэзээ команд болдог вэ?

Уншигч тэмдэглэлдээ `<script>` гэсэн үг бичлээ. Энэ нь номын тухай тэмдэглэл байж болно. Хэрэв UI тэр текстийг HTML болгон тайлбарлуулбал хүний өгөгдөл browser-ийн команд болж хувирна. Үүнийг cross-site scripting буюу XSS-ийн нэг үндэс гэж ойлгож болно. «Муу үг оруулахгүй» гэсэн blacklist бүх нөхцөлийг барихгүй; өгөгдөл ямар context-д гарахыг хянах хэрэгтэй.

Энгийн текстийг DOM-ийн `textContent` эсвэл framework-ийн ердийн escaped text interpolation-аар харуул. HTML зориуд зөвшөөрөх шаардлагатай бол maintained sanitizer, зөвшөөрсөн хүрээ, холбоос/URL policy, regression тесттэй болно. React хэрэглэж байгаа төдийд бүх хэрэглээ аюулгүй биш: raw HTML оруулах escape hatch, DOM API, URL сонголт эрсдэлтэй хэвээр. CSP нь нэмэлт давхарга; зөв output handling-ийг орлохгүй.

## Хил тус бүрд өөр хамгаалалт

API оролтын төрөл, урт, зөвшөөрсөн утгыг сервер дээр шалгана. Client validator нь хүнийг алдаагаа эрт засахад тусална. Халдагч client-ийг алгасаж шууд хүсэлт явуулж болох тул тэр хамгаалалт серверт заавал байна. SQL-д хүний утгыг query тексттэй залгахгүй, parameter binding хэрэглэнэ. Output escaping ба SQL parameterization нь хоёр өөр interpreter-ийн асуудлыг шийдэж байна.

Cookie-оор автоматаар authenticated хүсэлт явдаг app-д өөр сайт хүний browser-оор хүсэлт үүсгэх CSRF эрсдэлийг шинжилнэ. Тохирох token, origin шалгалт, cookie attributes зэрэг хамгаалалтыг загвараас сонго. Bearer token-ийг зөвхөн код explicit header-д тавьдаг жишээний эрсдэл өөр; «API тул CSRF хамаагүй» гэж бүх системд ерөнхийлөхгүй. CORS нь browser-ийн cross-origin уншилтын бодлого бөгөөд request-level authorization биш.

## Багшийн requirement→нотолгоо жишээ

ASVS-ийн хувилбартай ID бичвэл дараа шалгагч яг нэг requirement олох боломжтой. Багш доорх жижиг subset сонгов; энэ нь ASVS бүхэлдээ хангагдсан гэсэн зарлал биш.

| Эх | Манай шалгах зүйл | Нотолгооны төрөл |
| --- | --- | --- |
| ASVS v5.0.0-8.1.1 | Resource/function эрхийн дүрэм бичсэн | Permission matrix + review |
| ASVS v5.0.0-4.1.3 | Client forwarded header-аар эрх/peer бодлого өөрчлөхгүй | Шууд HTTP negative |
| ASVS v5.0.0-6.1.1 | Login abuse бодлого, тохиргоо ил | Account/IP case + баримт |

Багшийн auth bridge дээр forwarded-IP spoof нь peer limit тойрч чадахгүйг шалгасан. Үүгээр public reverse proxy тохиргоо зөв болсон гэж дүгнэхгүй. App-ийн boundary өөрчлөгдвөл trusted intermediary-ийн шинэ нөхцөлийг шалгана. Requirement ID-г өөр хувилбарын хуучин дугаартай сольж болохгүй.

## Secret, dependency, log

Нууцыг source, prompt, screenshot, CI artifact-д хэвлэхгүй. Алдааны log-д request ID, safe error code, endpoint зэрэг оношлох мэдээлэл байж болно; password, token, хувийн note байх шаардлагагүй. Dependency lock нь давтагдах хувилбар өгдөг боловч эмзэг байдалгүй баталгаа биш. Ашигладаг package-ийн албан advisory, update, лицензийг бодит хувилбартай тулгана; scanner-ийн олдворыг хүрэх замтай нь үнэлнэ.

## Дэмжлэгтэй ажил

AIWEB-04-ийн нэг сумыг сонгоод asset, боломжит алдаа/abuse, хамгаалалт, тест, үлдсэн эрсдэлийн таван баганатай мөр бич. Hint: «validation нэмэх» гэхийн оронд ямар утгыг хаана яагаад татгалзахыг хэл.

## Бие даасан өөрчилсөн ажил

Rich text note санал ирэв. Plain text-ээс өөр болох бүх output boundary, зөвшөөрөх markup/URL, sanitizer-ийн хувилбар, script ажиллахгүй negative case, хуучин note-ийн compatibility-г төлөвлө. Хэрэгцээ нь батлагдаагүй бол plain text үлдээх шийдвэрийг ч үндэслэж болно. Бэлэн sanitizer тохиргоог тааж өгөөгүй.

## Шалгах ба дараагийн алхам

Хамгаалалт бүр аль interpreter/итгэлийн заагт үйлчилдгийг тайлбарла. Critical асуудлыг coverage хувиар нөхөж хүлээн авахгүй. Дараа [AIWEB-10](AIWEB-10.md)-т гол урсгалын хүртээмжийг шалга.

## Эх ба хязгаар

2026-11-12: [OWASP Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html), server-side/allowlist; [XSS Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html), output encoding/sanitization; [CSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html); [ASVS V4](https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/en/0x13-V4-API-and-Web-Service.md). Сургалтын subset; penetration test эсвэл бүрэн certification биш.
