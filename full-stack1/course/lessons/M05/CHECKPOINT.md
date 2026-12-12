# M05 · React дэлгэцийн бие даасан шалгалт

Хүрээ: M05-01–07. Урьдчилсан нөхцөл: M04-ийн гарах шалгуур, M05-ийн unit дадлагын нотолгоо. Энэ файл шаардлага ба rubric өгнө; бэлэн P2 component/шийдэлгүй. Сургалтын жишээг ажиллуулах нь энэ шалгалтыг давсан гэсэн үг биш.

Reference, өөрийн тэмдэглэл, DevTools ашиглаж болно. AI-ийн бүтэн component/алхамчилсан шийдэл авбал тухайн хэсгийг assisted гэж тэмдэглээд дараа шинэ requirement-аар дахин батална. Багш оролдлогоос өмнө state/reducer/hook/route-ийн бэлэн угсралт өгөхгүй.

## Шинэ requirement: сонгосон ажлуудын давтлага

Өөрийн DOM аппын ойлгосон логикийг React/TypeScript-д дахин зохион байгуул. Өмнөх repo байхгүй бол шинэ жижиг React/TS project үүсгэж доорх гэрээг хэрэглэ. Task нь `{id, title, done}` хэвээр; priority/due date/auth/DB нэмэхгүй. Эх өгөгдөл локал JSON fixture; жинхэнэ серверийн API/key хэрэггүй.

Үндсэн дэлгэц жагсаалт, нэмэх/нэр засах form, derived summary-тай байна. Жагсаалт ба summary нэг state эзэмшигчээс уншина. ID/key тогтвортой; эх object/array-ийг mutate хийхгүй. Form trim хийсний дараа 1–80 тэмдэгт нэр хүлээнэ; blank/урт input тодорхой алдаатай, label/focus зөв.

Шинэ жижиг боломж: хэрэглэгч хэд хэдэн ажлыг **давтах багцад сонгоно**. Энэ сонголт Task.done-ийг өөрчлөхгүй; зөвхөн local UI state. «Сонгосон дуусаагүйг дуусгах» нэг үйлдэл нь сонгосон бөгөөд дуусаагүй Task-уудыг дуусгана. Сонгоогүй болон аль хэдийн дууссан ажлын зөв утга хадгалагдана. Сонгосон тоо, нийт дуусаагүй тоо нь үндсэн өгөгдлөөс тооцогдоно. Ийм сонголтын бэлэн implementation sample-д байхгүй.

Эх өгөгдөл унших хэсэг loading/success/empty/error дүрслэлтэй, status/schema шалгалттай байна. Хэрэггүй болсон хүсэлт цуцлагдах эсвэл үр дүн нь үл тоогдоно. Оройтсон хуучин хариу шинэ сонголтыг дарахгүй; unmount cleanup-тай. Серверийн эх өгөгдөл ба local draft/сонголтын эзэмшлийг тайлбарла. Fixture дахин ачаалахад хийсэн local өөрчлөлт яахыг өөрийн UI-д ил тод сонго; чимээгүй алдахгүй.

URL нь `/tasks` жагсаалт, `/tasks/:taskId` дэлгэрэнгүйг ялгана. Дор хаяж нэг filter query-д байна. Direct refresh, back/forward, танихгүй route/ID-д ойлгомжтой дүрслэлтэй. Local dev/preview fallback нь public deployment батлаагүйг хэлнэ.

## Хүлээн авах шалгуур ба нотолгоо

| Чадвар | Заавал үзүүлэх зүйл |
|---|---|
| Component ба props | Хэсгүүд үүрэгтэй; өгөгдөл хаашаа дамжсаныг өөрийн кодоор тайлбарлана; props mutate хийхгүй. |
| State ба snapshot | Нэг action-ийн өмнөх/дараах state, handler-ийн snapshot, шаардлагатай functional update-ийг тайлбарлана. |
| Form/list | Нэмэх/засах, stable key, validation, label, error/focus; тоолуур state-д давхар хадгалагдаагүй. |
| Ownership | Checklist, summary, сонголтын өгөгдөл хамгийн ойрын нэг эзэмшигчтэй; reducer сонгосон бол pure action/input/output ойлгомжтой. |
| Effect | Dependency нь уншсан reactive утгатай тохирно; cleanup/race; тооцоог effect-д давхар state болгоогүй. |
| Routing | Path param ба query зөв; direct detail/refresh/back; route/item not-found ялгаатай. |
| Шинэ feature | Сонгосон дуусаагүйг дуусгах нь requirement-тай таарч, UI/summary зөрөхгүй. |
| Шалгалт | Шинэ feature-ийн component test meaningful RED → GREEN; өмнөх valid/invalid/edge ба loading/error regression pass. |
| Browser | 320/768/1280px, урт нэр, keyboard focus, 200% zoom бодит шалгалт; jsdom-ийг layout-ийн баталгаа гэж үзээгүй. |
| Дахин ажиллуулах | Lockfile, README, typecheck/test/build команд; шинэ суулгалтаас ажилласан бодит орчин. |

## Заавал шалгах кейсүүд

1. Хоёр сонгосон дуусаагүй, нэг сонгоогүй ажил: зөвхөн зорилтот хоёр өөрчлөгдөнө.
2. Нэг сонгосон дууссан ажил: done хэвээр, бусдын нэр/ID өөрчлөгдөхгүй.
3. Сонголт хоосон, жагсаалт хоосон, эсвэл бүгд дууссан: санамсаргүй бүх ажлыг өөрчлөхгүй; UI ойлгомжтой.
4. Filter-ээс далд болсон сонгосон ажил: сонголтын бодлогоо ил тод тогтоож шалга. Харагдах ба сонгосон тоо холилдохгүй.
5. Blank/зөвхөн зай/1/1/80/81 энгийн үсэгтэй нэр; edit хийхэд хуучин Task ID хэвээр.
6. Ижил title-тай өөр ID хоёр ажил; нэгийг өөрчлөхөд нөгөө нь санамсаргүй солигдохгүй.
7. Success/empty/500/invalid JSON-shape; хуучин удаан хариу шинэ хурдан хариуны дараа ирэх; unmount.
8. `/tasks/:id` direct open/refresh; bad id, missing id; query filter ба Back; pathname өөрчлөлтийн focus.
9. Урт зайгүй нэр, 320px, keyboard, 200% zoom: гол агуулга/үйлдэл тасрахгүй.

Кейсийн хүлээлтийг кодоос өмнө бич. Fetch mock-оор баталсан ба бодит browser fixture-ээр баталсан хэсгийг ялга. «Тест унаагүй» гэдгээс гадна яг ямар test requirement-ийг барьсныг хэл. Бодит backend/DB/authorization одоогоор энэ checkpoint-ийн шаардлага биш.

## Rubric ба нөхөх маршрут

Тайлбар, хэрэгжүүлэлт, алдаа засалт, шилжүүлэлт тус бүр 0–2: 0 хийгээгүй/буруу, 1 тусламжтай/хэсэгчилсэн, 2 бие даан зөв. Тэнцэх нь 7/8-аас багагүй, хэрэгжүүлэлт ба шилжүүлэлт тус бүр 2, ямар ч 0 байхгүй, гарах шалгуур бүр хангагдсан. Өгөгдөл чимээгүй алдах/өөр ажлыг буруу өөрчлөх зэрэг integrity уналтыг нийт оноогоор нөхөхгүй.

- Props/JSX тайлбарлахгүй бол M05-01; state snapshot/mutation алдаа бол M05-02.
- Form/key/derived count зөрвөл M05-03; давхар state ownership бол M05-04.
- Хуучин response, dependency, unmount асуудал бол M05-05.
- URL direct refresh/param/focus бол M05-06; requirement барихгүй тест бол M05-07.

Шууд бүх модулийг давтахгүй. Цоорхойг нөхөөд шинэ жижиг requirement-аар дахин оролдоно. Өөрийн «сонгосон ажлыг дуусгах» ажлыг тусламжтай болгосон бол шинэ action/сонголтын өөр нөхцөлөөр бие даан батална. Хойшлуулсан давтлагын нотолгоо ирэхээс өмнө retained гэж бичихгүй.

Хадгалах тэмдэглэл:

```text
Модуль/огноо/орчин: M05 / ...
Repo/commit, install/typecheck/test/build бодит үр дүн:
Шинэ feature ба meaningful RED-ийн алдаа, GREEN-ийн нотолгоо:
Props/state/effect-ийн өөрийн тайлбар:
Request race/unmount ба direct URL/browser-ийн нотолгоо:
Тусламж авсан хэсэг, хараахан батлаагүй зүйл:
Тайлбар / хэрэгжүүлэлт / алдаа засалт / шилжүүлэлт: ?/2 тус бүр
Төлөв: unverified / assisted / independent
Давтах шинэ ажил, хугацаа:
Дараагийн ID: M06-01, зөвхөн M05 босго хангагдвал
```

Эх: [FULLSTACK_PLAN үнэлгээ](../../../FULLSTACK_PLAN.md#7-хичээл-бүрийн-арга-ба-урагшлах-шалгуур), [AI_TUTOR_GUIDE](../../../AI_TUTOR_GUIDE.md), [React Thinking in React](https://react.dev/learn/thinking-in-react), [Testing Library зарчим](https://testing-library.com/docs/guiding-principles/). Босго нь энэ сургалтын сонголт; ажилд орох/сертификатын баталгаа биш.
