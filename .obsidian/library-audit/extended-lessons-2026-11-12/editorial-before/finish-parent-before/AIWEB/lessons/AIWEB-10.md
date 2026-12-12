---
course_id: AIWEB
unit_id: AIWEB-10
material_status: source_checked
prepared_date: 2026-11-12
---
# AIWEB-10 · Хүртээмж

[Курс](../README.md) · [Суулт](../SESSIONS.md#aiweb-10) · [Шалгуур](../CHECKPOINT.md)

## Нэг ажлыг өөр аргаар дуусгах

Mouse хэрэглэхгүй уншигч номоо хайж тэмдэглэл хадгалахыг хүсэв. Дэлгэц гоё боловч Tab-аар зөвхөн менюд эргэлдэж байвал тэр хүн ажлаа дуусгаж чадахгүй. Хүртээмж нь тусдаа чимэглэл бус гол үйлдлийн шалгуур. Browser-ийн уугуул button, label, heading, form зэрэг бүтэц нь keyboard болон туслах технологид утга дамжуулах суурь болно.

Эхлээд текст хайлтын талбарыг бодъё. «Номын нэр» гэсэн харагдах label-ийг input-ийн ID-тай холбоно. Placeholder доторх үг бичихэд алга болдог тул label-ийг дангаар орлохгүй. Button-ийн нэр нь «Хайх» гэсэн үйлдэлтэй байна. Screen reader дүрсийг таахын оронд программын name/role/state-ийг уншдаг; зөв semantic element энэ мэдээллийг өгөхөд тусална.

## Keyboard ба focus-ийг мөрдөх

Keyboard-ийн focus гэдэг нь одоо товчлуураар үйлчлэх элемент. Tab/Shift+Tab-аар логик дарааллаар шилжиж, Enter/Space-аар тохирох native control ажиллана. Focus харагдах ёстой; sticky header эсвэл dialog түүнийг бүрэн далдалж болохгүй. Dialog нээгдэхэд focus дотор нь утгатай газар очих, хаагдахад нээсэн товч руу буцах, хаах замтай байхыг шалга. ARIA нэмэх нь энэ behavior-ийг өөрөө хэрэгжүүлэхгүй.

Багшийн **зохиомол worked case** нь ном устгахын өмнөх баталгаажуулах dialog. Нөхцөлд mouse-оор товч ажилладаг боловч Tab дарахад dialog-ийн арын link-үүдэд focus шилждэг гэж өгье. Энэ нь энэ удаа шинэ апп дээр ажигласан тестийн тайлан биш. Өгсөн нөхцөлийг шинжилбэл CSS өнгө бус, interaction/state-ийн асуудал байна. Засвар хийсэн үед нээх→сонголт унших→цуцлах→анхны товч руу буцах бүтэн урсгалыг бодитоор дахин шалгах ёстой.

## Унших орчин ба алдаа

Ердийн текстийн contrast4.5:1, том текстийн 3:1 гэсэн WCAG1.4.3-ын нөхцөл/exception-ийг албан эхээр тулга. Contrast нь өнгөний ялгааг хэмждэг; үсгийн хэлбэр, мөр хоорондын зай, агуулгын ойлгомжийг бүгдийг дангаар хэмжихгүй. Reflow шалгалтад 320 CSS pixel өргөний жишиг, мэдээлэл/үйлдэл алдагдахгүй байх, утгаараа хоёр чиглэлийн layout шаарддаг контентийн exception-ийг ялга. «Бүх дэлгэцийг яг 320 болго» гэсэн дизайн дүрэм биш.

Form алдахад зөвхөн улаан хүрээ тавихгүй. Аль талбар, юу буруу, яаж засахыг текстээр хэлнэ; бичвэрийг хадгалж, error ба input-ийг programmatically холбоно. «Хадгаллаа» шиг status өөрчлөлт хүний focus-ийг булаахгүйгээр туслах технологид мэдэгдэх хэрэгтэй байж болно. Бүх статусыг хүчтэй alert болговол уншилтыг тасалдуулна; message-ийн утгаар сонго.

## Нотолгооны хүснэгт

| Урсгал | Гар шалгалт | Нэмэлт автомат шалгалт |
| --- | --- | --- |
| Хайх/нээх | Tab дараалал, харагдах focus, нэр | Name/role, label association |
| Засах/хадгалах | Алдаа унших, ноорог хадгалах | Error/status DOM case |
| Дахин нэвтрэх | Password manager/paste, алдааны тайлбар | Auth form semantics |
| Жижиг/томруулсан дэлгэц | Reflow, давхцах/тасрах эсэх | Viewport screenshot/layout case |

Энэ хүснэгт сонгосон evidence хүрээ. Screen reader-аар нэг урсгал туршсан нь бүх төхөөрөмж, бүх WCAG criterion хангагдсан гэсэн үг биш. Scanner pass нь тухайн автомат шалгалтуудад илэрсэн зөрчилгүй гэдэг хязгаартай.

## Дэмжлэгтэй ажил

Өөрийн prototype эсвэл UI-ийн хайх→нээх→тэмдэглэх урсгалыг mouse-гүй шалга. Элемент, үйлдэл, харагдсан/сонсогдсон үр дүн, алдаа, засварын таван баганатай тайлан гарга. Hint: нүдээ аних нь screen-reader туршилтын орлуулга биш.

## Бие даасан өөрчилсөн ажил

Урт Монгол гарчиг,200% text resize, жижиг viewport, хадгалалт бүтэлгүй нөхцөлийг нэг урсгалд өг. Keyboard ба сонгосон бодит assistive technology-оор дахин шалгаж хязгаарыг бич. Технологи байхгүй бол тэр мөрийг pending үлдээ; pass зохиохгүй.

## Шалгах ба дараагийн алхам

Бодит шалгасан browser/AT/хувилбараа нэрлэ. Ажил хааж буй алдааг зассаны дараа [AIWEB-11](AIWEB-11.md)-т visual hierarchy ба төлөвүүдийг нэгтгэ.

## Эх ба хязгаар

2026-11-12: W3C [Labels](https://www.w3.org/WAI/tutorials/forms/labels/), [Keyboard2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [Focus2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), [Contrast1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [Reflow1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [Error3.3.1](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html), [Status4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), [Auth3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html). Эдгээрийн selected criterion/intent-ийг шалгасан; шинэ app-ын AT/conformance audit энэ материал бэлтгэлээр хийгдээгүй.
