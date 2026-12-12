# 01 — Authentication vs Authorization, session vs token

> Эхлээд нэр томьёог тодорхой болгоё. Authentication ба authorization хоёрыг хүмүүс ихэвчлэн андуурдаг ч, тэс өөр ойлголтууд.

## 🎯 Зорилго

- Authentication ба authorization-ийн ялгаа
- Session-based vs token-based нэвтрэлт
- Орчин үеийн арга барил

---

## 1. Authentication vs Authorization

Хоёулаа "Auth" гэж эхэлдэг ч өөр:

### Authentication (Аутентикаци) — "Чи хэн бэ?"

Хэрэглэгчийн **хэн болохыг батлах** үйл явц. Нэвтрэх (login).

> 🪪 **Зүйрлэл:** Нисэх онгоцны буудалд **паспортоо үзүүлэх** — "Би энэ хүн мөн" гэдгээ батлах.

Жишээ: имэйл + нууц үг оруулж нэвтрэх.

### Authorization (Авторизаци) — "Чи юу хийх эрхтэй вэ?"

Нэвтэрсэн хэрэглэгч **ямар үйлдэл хийх эрхтэйг** шалгах.

> 🎫 **Зүйрлэл:** Онгоцонд сууцны **тийзээ үзүүлэх** — "Би business class-д сууж болно" (эрх).

Жишээ: энгийн хэрэглэгч өөрийн профайлаа засаж болно, гэхдээ зөвхөн админ бусдыг устгаж болно.

| | Authentication | Authorization |
|--|----------------|---------------|
| Асуулт | Чи хэн бэ? | Чи юу хийж болох вэ? |
| Хэзээ | Эхлээд | Дараа нь |
| Жишээ | Нэвтрэх | Эрх шалгах |
| Бүтэлгүй бол | 401 Unauthorized | 403 Forbidden |

> 🔑 Дараалал: эхлээд **authenticate** (хэн бэ), дараа нь **authorize** (юу хийж болох). Module 04-01-ийн status code: нэвтрээгүй → **401**, эрхгүй → **403**.

---

## 2. HTTP stateless асуудал

Module 04-01-ийг сана: HTTP бол **stateless** — хүсэлт бүр бие даасан, сервер өмнөхийг "санахгүй".

Асуудал: хэрэглэгч нэг удаа нэвтэрсэн ч, дараагийн хүсэлтэд сервер түүнийг "мартана". Хүсэлт бүрт дахин нэвтрэх үү? Үгүй!

**Шийдэл:** нэвтэрсний дараа хэрэглэгчид "үнэмлэх" (session ID эсвэл token) өгч, дараагийн хүсэлт бүрт түүнийг авч ирүүлнэ. Сервер тэр үнэмлэхээр "таних".

Хоёр үндсэн арга бий: **session-based** ба **token-based**.

---

## 3. Session-based authentication (уламжлалт)

```
1. Хэрэглэгч нэвтэрнэ (имэйл + нууц үг).
2. Сервер шалгаад, "session"-ийг ӨӨРИЙН САНАХ ОЙ/DB-д хадгална.
3. Сервер session ID-г cookie-гоор хэрэглэгчид өгнө.
4. Дараагийн хүсэлт бүрт browser cookie-г автоматаар явуулна.
5. Сервер session ID-г DB-ээс шалгаж, хэрэглэгчийг таньна.
```

**Онцлог:**
- Сервер session-ийг **хадгална** (stateful).
- Browser cookie-г автоматаар удирдана.

**Сул тал:**
- Сервер бүх session-ийг хадгалах ёстой (санах ой).
- Олон сервертэй бол session хуваалцах төвөгтэй.

---

## 4. Token-based authentication (JWT)

```
1. Хэрэглэгч нэвтэрнэ.
2. Сервер богино наст ТОКЕН (JWT) үүсгэнэ.
3. Browser апп-д сервер token-ийг HttpOnly cookie-д тавина.
4. Browser дараагийн хүсэлт бүрт cookie-г автоматаар явуулна.
5. Сервер token-ийг бүрэн шалгаад, user id-аар одоогийн хэрэглэгч/эрхийг уншина.
```

**Онцлог:**
- Богино access JWT-г сервер бүр ижил signing key/public key-ээр шалгаж чадна.
- Mobile/server-to-server client bearer header ашиглаж болно; browser storage-ийн шийдэл үүнтэй адил байх албагүй.

**Давуу тал:**
- Access token lookup багасгаж болно; олон серверт шалгах боломжтой.
- Олон сервер, API, mobile app-д ажиллана.

> 🔑 JWT нь session-ээс автоматаар “илүү орчин үеийн/аюулгүй” биш. Logout, refresh rotation, хэрэглэгч хаагдсан эсэх, role өөрчлөлт зэрэгт server-side state/DB lookup хэрэгтэй байж болно. Хэрэгцээгээр сонгоно.

---

## 5. Session vs Token — харьцуулалт

| | Session-based | Token-based (JWT) |
|--|---------------|-------------------|
| Хадгалалт | Session record сервер талд | Claim token-д; revocation/refresh state тусдаа байж болно |
| Дамжуулалт | Ихэвчлэн cookie | Browser-д HttpOnly cookie; mobile/service-д bearer header байж болно |
| Масштаб | Shared store/affinity шаардлагатай байж болно | Verification хялбар ч revocation/authorization state үлдэнэ |
| Тохиромжтой | Browser session, server-rendered app | API ecosystem, mobile/service, богино access credential |
| Цуцлах | Хялбар (DB-ээс устгана) | Төвөгтэй (хугацаа дуустал) |

> Хоёулаа хүчинтэй. Энэ курс browser-д **богино наст JWT + HttpOnly cookie** ашиглана. Ингэснээр JavaScript token-ийг `localStorage`-д хадгалахгүй; cookie auth-ийн CSRF хамгаалалтыг мөн хэрэгжүүлнэ.

---

## 6. Нэвтрэлтийн ерөнхий урсгал (preview)

Дараагийн хичээлүүдэд бид дараах урсгалыг бүтээнэ:

```
БҮРТГҮҮЛЭХ (register):
  normalized имэйл + урт нууц үг → Argon2id HASH → DB-д хадгалах

НЭВТРЭХ (login):
  имэйл + нууц үг → DB-ээс олох → нууц үг тааруулах → JWT cookie тавих

ХАМГААЛАГДСАН ХҮСЭЛТ:
  browser cookie-г credentials-тай илгээх → middleware verify + user lookup → зөвшөөрөх/татгалзах
```

> Энэ урсгалын хэсэг бүрийг дараагийн хичээлүүдэд (hashing → JWT → хэрэгжүүлэлт → protected routes) гүн үзнэ.

---

## 📝 Дүгнэлт

- **Authentication** = "Чи хэн бэ?" (нэвтрэх). **Authorization** = "Юу хийх эрхтэй вэ?" (эрх).
- Эхлээд authenticate, дараа нь authorize. Бүтэлгүй: 401 (нэвтрээгүй), 403 (эрхгүй).
- HTTP **stateless** тул нэвтэрсэн хэрэглэгчид "үнэмлэх" (session/token) өгнө.
- **Session-based:** сервер хадгална (stateful), cookie. Уламжлалт.
- **Token-based (JWT):** claim-тэй гарын үсэгтэй credential; transport/storage болон revocation-ийг тусад нь шийднэ.
- Энэ курс: богино JWT-г **HttpOnly cookie**-д, role/active төлөвийг DB-ээс request бүрд уншина.

---

## ✅ Дасгал

1. Өөрийн үгээр: authentication ба authorization-ийн ялгааг жишээгээр тайлбарла.
2. Дараах тохиолдолд аль (authn/authz) вэ:
   - Имэйл/нууц үгээр нэвтрэх
   - Зөвхөн админ хуудас үзэх эрх
   - Нууц үг солих
   - Бусдын постыг устгах эрх шалгах
3. Session ба token-based нэвтрэлтийн 3 ялгааг хэл.
4. Яагаад HTTP "stateless" нь нэвтрэлтэд асуудал үүсгэдэг вэ?
5. Browser, mobile, server-to-server гурван client-д credential transport яагаад өөр байж болохыг тайлбарла.

---

➡️ Дараагийн хичээл: [`02-password-hashing.md`](./02-password-hashing.md)
