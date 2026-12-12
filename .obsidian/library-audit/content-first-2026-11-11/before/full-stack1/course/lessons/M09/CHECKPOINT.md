# M09 · Хоёр хэрэглэгчийн аюулгүй байдлын бие даасан шалгалт

Хүрээ: M09-01–07, өмнөх M08-ийн P2 integration. Reference/өөрийн тэмдэглэл/debugger ашиглаж болно; AI-ийн бүтэн auth component/server solution авахгүй. Тусламж авсан хэсгийг assisted гэж ялгаж, шинэ шаардлагаар дахин батална. Энэ файл бэлэн шийдэл биш.

## Гол ажил

Өөрийн P2-д register/login, server-side session, logout, expiry, runtime validation, owner authorization, CSRF-ийг холбо. Task `{id,title,done}`, title trim хийсний дараа1–80; priority/due date зэрэг өөр feature нэмж анхаарал сарниулахгүй. А/Б хоёр зөвхөн зохиомол account-аар өгөгдөл нь сервер дээр тусгаарлагдсан байна.

Password нь maintained library/стандарт password-hash primitive, шалгасан profile/salt-тай; plaintext хадгалахгүй. Crypto алгоритм зохиохгүй. Login session rotate; idle+absolute expiry server дээр; logout/revoke болсон cookie дахин authorize болохгүй. Cookie profile development HTTP ба production HTTPS-д ялгаатай, HttpOnly/Secure/SameSite/host/path нөхцөлтэй. MemoryStore-ийг production store гэж нэрлэхгүй.

New requirement: `POST /api/tasks/:id/duplicate` жижиг үйлдэл нэм. Өөрийн task-оос **шинэ ID-тай** хуулбар үүсгэнэ, title ижил, done=false, owner нь authenticated user. Эх task өөрчлөгдөхгүй. Бусдын task-ийг хуулж өөрийн болгож авахыг хориглоно. Энэ боломж заасан sample-д байхгүй; зөвхөн endpoint-ийн нэр солихоос цааш, шинэ row/эзэмшил/төлөвийн дүрэмтэй.

Client body-оос owner/role авахгүй; зөвхөн server баталсан identity. DB query параметртэй, route бүр authorization-тай. Session/CSRF secret-ийг localStorage/Git/log/URL-д тараахгүй. Server error нь password/hash/session/SQL/stack задлахгүй.

Recovery сонголт: бодит mail/password reset хийсэн бол нэг удаагийн хугацаатай token, trusted HTTPS link, atomic consumption/revoke, mail sandbox тесттэй. Хийгээгүй бол README/UI-д «live recovery байхгүй» гэж тодорхой хэл. Sandbox-гүй байж recovery ажилласан мэт дүр эсгэхгүй.

## Заавал шалгах матриц

| Кейс | Шаардах нотолгоо |
|---|---|
| А өөрийн task үүсгэж уншина | Зөв positive control; id/title/done, owner server-ээс. |
| Б өөрийн task үүсгэж уншина | Хоёр account үнэхээр ялгаатай; fixture санамсаргүй ижил session биш. |
| А→Б GET/PATCH/DELETE | Auth/CSRF нь А-гийн хүчинтэй; owner policy403/404, Б-гийн мөр хэвээр. |
| Guest protected GET |401; browser UI-гүй шууд request ч татгалзсан. |
| Wrong password/unknown account | Ижил public failure policy, plaintext/PII leak үгүй. |
| Login/re-login rotation | Хуучин cookie, тэр ч байтугай stale store snapshot сэргээсэн нөхцөлд auth болохгүй; шинэ cookie ажиллана. |
| Logout | Зөвхөн UI state биш, old-cookie replay401; destroy/revocation нотолгоотой. |
| Idle ба absolute expiry | Browser хугацааны дүрмийг тойрч replay хийсэн ч server татгалзана; active request absolute-г сунгахгүй. |
| Revoked/disabled account | Хуучин session дараагийн protected request-д татгалзана. |
| CSRF/Origin | Зөв session боловч missing/wrong/өөр session token, foreign/missing Origin mutation татгалзсан; DB unchanged. |
| Input | Blank/80/81 энгийн үсэг, string done, malformed/oversize JSON, invalid ID, owner/role injection. |
| Script/SQL текст | Хадгалж болох текст нь literal; browser code/SQL command болохгүй; table/өгөгдөл хэвийн. |
| Rate limit | Global/auth/account-ийн сонгосон босго,429; хязгаар бүх instance-д яаж үйлчлэх хязгаар тодорхой. |
| Duplicate own task |201 шинэ ID, done=false, title хадгалсан, эх мөр хэвээр, зөв owner. |
| Duplicate foreign/missing task | Татгалзаж шинэ мөр/мэдээлэл үүсгээгүй, зөв status/policy. |
| Duplicate давталт/буруу input | Давтан POST-ийн сонгосон semantics тодорхой; invalid ID/CSRF/unauth тусдаа шалгагдсан. |

Foreign test401/CSRF403 дээр зогссон бол owner authorization батлагдаагүй. Эхлээд valid user/token control-оо шалга. Fake hash/session repository-ийн unit test дангаараа real API+DB permission батлахгүй; integration-д жинхэнэ тусгаарласан test DB хэрэглэнэ. M07-ийн бусдын exclusive test DB эсвэл бодит хэрэглэгчийн DB дээр cleanup хийхгүй.

## Тайлбарлаж хамгаалах зүйл

1. Trust boundary дээр schema, authn, authz, CSRF тус бүр ямар өөр асуулт шийдэв?
2. Яагаад энэ P2-д session сонгов? JWT format, OAuth authorization, OIDC identity-ийн үүргийг өндөр түвшинд ялга.
3. Password salt/cost/verify, secret/env, stable key/store-ийн холбоог өөрийн кодоор үзүүл.
4. 401/403/404 policy-оо тайлбарла; browser CORS error-ийг permission тест гэж нэрлэхгүй.
5. Logout, re-login rotation, revoke-all, password change тус бүр ямар хуучин credential-ийг хүчингүй болгосон бэ?
6. Production TLS/proxy/session/rate store, reset/MFA/blocklist-аас яг юу хараахан батлагдаагүй вэ?

## Rubric ба дахин шалгах маршрут

Тайлбар/хэрэгжүүлэлт/алдаа засалт/шилжүүлэлт тус бүр0–2.0=хийгээгүй/буруу,1=тусламжтай/хэсэгчилсэн,2=бие даан зөв. Тэнцэх нь7/8-аас багагүй, хэрэгжүүлэлт ба шилжүүлэлт тус бүр2, аль ч0 байхгүй, дээрх гарах шалгуур бүр хангагдсан.

**Security/integrity зайлшгүй босго:** foreign data унших/өөрчлөх, session revoke/expiry bypass, missing CSRF mutation, plaintext/secret leak, duplicate өөрийн бус data хуулсан бол нийт оноогоор нөхөхгүй. Бодитоор засч regression-ээр дахин нотолно. «Audit0», «login ажилласан» гэдгээр энэ босгыг давсан гэж үзэхгүй.

- Threat/authn/authz цоорхой → M09-01; hash/input/throttle → M09-02.
- Cookie/rotation/store/expiry → M09-03; owner/role/query → M09-04.
- CSRF/XSS/injection/CORS → M09-05; env/audit/log/error → M09-06.
- Change/reset/revoke lifecycle → M09-07.

Тэнцээгүй хэсгээ нөхөөд өөр шинэ ID/data/action-тай ажил дээр дахин шалга. Бүх модулийг шалтгаангүй давтахгүй. Хойшлуулсан давтлагад хуучин session/request кейсээ шинэ нөхцөлөөр баталж байж retained гэж тэмдэглэнэ.

Хадгалах checkpoint:

```text
Модуль/огноо/орчин: M09 / ...
Repo/commit, test DB тусгаарлалт:
Хэрэгжүүлсэн auth/session/owner/CSRF ба хэрэгжүүлээгүй lifecycle:
Positive/negative/boundary тестийн бодит дүн:
Browser A/B, old-cookie, expiry/revoke-ийн нотолгоо:
Duplicate feature-ийн RED/GREEN, эх өгөгдөл хэвээр:
Independent review олдвор, засвар, regression:
Тусламж авсан хэсэг:
Тайлбар/хэрэгжүүлэлт/алдаа засалт/шилжүүлэлт: ?/2 тус бүр
Төлөв: unverified / assisted / independent
Үлдсэн зайлшгүй нөхцөл, давтах шинэ ажил/хугацаа:
Дараагийн ID: M10-01, зөвхөн M09 босго хангагдвал
```

Эх: [FULLSTACK_PLAN үнэлгээ](../../../FULLSTACK_PLAN.md#7-хичээл-бүрийн-арга-ба-урагшлах-шалгуур), [AI_TUTOR_GUIDE](../../../AI_TUTOR_GUIDE.md), нэгжүүдэд холбоослосон OWASP/Node/library primary эхүүд. Энэ rubric нь сургалтын шалгуур, production security certification биш.
