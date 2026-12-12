# 03 — JWT гэж юу вэ, хэрхэн ажилладаг

> JWT (JSON Web Token) бол орчин үеийн API-ийн нэвтрэлтийн зүрх. Энэ хичээлд JWT юу болох, хэрхэн ажилладаг, хэрхэн ашиглахыг гүн ойлгоно.

## 🎯 Зорилго

- JWT гэж юу вэ, бүтэц нь
- JWT хэрхэн нэвтрэлтэд ажилладаг
- jsonwebtoken санг ашиглах

---

## 1. JWT гэж юу вэ?

**JWT** (JSON Web Token) бол claim-үүдийг гарын үсгээр бүтэн байдлыг нь хамгаалж дамжуулах формат. JWT нь өөрөө шифрлэлт биш, мөн зөв ашиглавал л authentication-д аюулгүй.

Энэ курсэд сервер нэвтэрсний дараа богино наст access JWT-г **HttpOnly cookie**-д тавина. Browser дараагийн хүсэлтэд cookie-г автоматаар илгээж, сервер JWT-г шалгасны дараа `sub`-аар хэрэглэгчийг DB-ээс дахин уншина.

> 🎫 **Зүйрлэл:** Концертын гар дээрх **тамга**. Орохдоо тамга дарагдана (нэвтрэх). Дахин орох болгонд тамгаа үзүүлнэ — хаалган дээрх хүн тамгыг таньж оруулна (жагсаалт шалгахгүйгээр). Тамгыг хуурамчаар хийх боломжгүй (гарын үсэг).

---

## 2. JWT-ийн бүтэц

JWT нь цэгээр (`.`) тусгаарласан **3 хэсгээс** бүрдэнэ:

```
eyJhbGc...  .  eyJ1c2Vy...  .  SflKxwRJ...
   HEADER         PAYLOAD        SIGNATURE
```

### Header — толгой

Токены төрөл, алгоритмыг заана:
```json
{ "alg": "HS256", "typ": "JWT" }
```

### Payload — ачаа (өгөгдөл)

Хэрэглэгчийн мэдээлэл (claims). Жишээ:
```json
{
  "userId": "123",
  "iss": "full-stack-course",
  "aud": "full-stack-web",
  "sub": "user-id-123",
  "iat": 1516239022,    // үүсгэсэн цаг
  "exp": 1516242622     // дуусах цаг
}
```

> ⚠️ **Анхаар:** Payload нь зөвхөн **кодлогдсон** (encoded), шифрлэгдээгүй. Нууц үг, карт, API key бүү хий. Role зэрэг өөрчлөгдөж болох authorization өгөгдлийг удаан наст token-д үнэн гэж бүү найд; энэ курс role-г request бүрд DB-ээс уншина.

### Signature — гарын үсэг

Токеныг **хуурамчаас хамгаалдаг** хэсэг. Сервер зөвхөн өөрийн мэдэх **нууц түлхүүр (secret)**-ээр гарын үсэг үүсгэнэ:

```
signature = HASH(header + payload + SECRET)
```

Хэн нэгэн payload-ийг өөрчилбөл (жнь: role-ийг "admin" болговол) signature таарахаа болино → сервер хуурамч гэж танина. **Secret-гүйгээр зөв signature үүсгэх боломжгүй.**

---

## 3. JWT нэвтрэлтийн урсгал

```
1. НЭВТРЭХ:
   Хэрэглэгч имэйл + нууц үг → сервер шалгана
   → сервер JWT үүсгэнэ (payload: userId, secret-ээр гарын үсэг)
   → токеныг хэрэглэгчид буцаана

2. ТОКЕН ХАДГАЛАХ:
   Сервер access token-ийг HttpOnly cookie-д тавина

3. ХАМГААЛАГДСАН ХҮСЭЛТ:
   Browser cookie-г автоматаар явуулна (`fetch` дээр credentials: "include")

4. СЕРВЕР ШАЛГАНА:
   Сервер algorithm + signature + exp + issuer + audience-г шалгана
   → зөв бол: `sub`-аар идэвхтэй хэрэглэгчийг DB-ээс дахин уншина
   → буруу/хугацаа дууссан бол: 401 татгалзана
```

> 🔑 JWT нь session lookup-ийг багасгаж чадна. Гэхдээ logout/revocation, хэрэглэгчийн төлөв, role өөрчлөлт шаардвал серверийн state эсвэл DB lookup хэрэгтэй. “JWT = бүрэн stateless” гэж шууд дүгнэж болохгүй.

---

## 4. jsonwebtoken сан ашиглах

```bash
npm install jsonwebtoken
```

### Токен үүсгэх (нэвтрэхэд)

```javascript
import jwt from "jsonwebtoken";

const JWT_ISSUER = "full-stack-course";
const JWT_AUDIENCE = "full-stack-web";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("JWT_SECRET дор хаяж 32 byte санамсаргүй утгатай байна");
  }
  return secret;
}

const token = jwt.sign(
  {},
  getJwtSecret(),
  {
    algorithm: "HS256",
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
    subject: "user-id-123",
    expiresIn: "15m",
  }
);
// Бодит auth token-ийг log-д бүү хэвлэ. Доор verify хийгээд claim-ийг assert хийнэ.
```

- `jwt.sign(payload, secret, options)` — токен үүсгэнэ.
- `expiresIn` — access token-ийг богино настай байлгана (`"15m"`).
- `JWT_SECRET` — нууц түлхүүр, **заавал `.env`-д** (Module 07-07).

### Токен шалгах (хамгаалагдсан хүсэлтэд)

```javascript
try {
  const decoded = jwt.verify(token, getJwtSecret(), {
    algorithms: ["HS256"],
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
  });

  if (typeof decoded === "string" || typeof decoded.sub !== "string") {
    throw new Error("Token subject байхгүй");
  }

  console.assert(decoded.sub === "user-id-123");
  // decoded.sub-аар идэвхтэй хэрэглэгчийг DB-ээс уншина
} catch (error) {
  console.log("Буруу эсвэл хугацаа дууссан токен");
  // 401 буцаах
}
```

- `algorithms`, `issuer`, `audience`-ийг **verify талд мөн** тогтооно. Token header-ийн алгоритмыг сохроор бүү дага.
- Хуурамч, өөрчлөгдсөн, хугацаа дууссан бол **алдаа шиднэ** → `catch` → 401.

---

## 5. Access token ба Refresh token (товч)

Удаан session шаардсан production систем ихэвчлэн **хоёр** токен ашигладаг:

- **Access token** — богино хугацаатай (жнь: 15 мин). Хүсэлт бүрт ашиглана.
- **Refresh token** — урт хугацаатай (жнь: 7 хоног). Access token дуусахад шинийг авахад ашиглана.

**Яагаад?** Access token богино байх тусам, хулгайлагдсан ч хохирол бага. Refresh token-оор хэрэглэгч дахин нэвтрэлгүй шинэ access авна.

Refresh token-ийг DB-д hash хэлбэрээр хадгалж, ашиглах бүрд rotate хийх, хуучин token дахин ашиглагдвал бүх token family-г хүчингүй болгох шаардлагатай. Энэ курс эхлээд **15 минутын cookie access token** ашиглаж, дуусвал дахин нэвтрүүлнэ; 7 хоногийн bearer token ашиглахгүй.

---

## 6. JWT хадгалах асуудал (frontend)

Энэ курсын browser contract:

- Сервер token-ийг `HttpOnly; Secure; SameSite=Lax; Path=/` cookie-д тавина.
- JavaScript token-ийг уншихгүй; `localStorage`/`sessionStorage`-д auth token хийхгүй.
- Cross-origin development хүсэлтэд client `credentials: "include"`, server exact `origin` + `credentials: true` ашиглана.
- Cookie автоматаар явдаг тул state-changing хүсэлтэд exact `Origin` шалгалт болон custom CSRF header ашиглана. Cross-site deployment зайлшгүй бол `SameSite=None; Secure` + бүрэн CSRF token flow хэрэгтэй.
- Logout endpoint cookie-г ижил `path`/`sameSite`/`secure` тохиргоогоор clear хийнэ.

---

## 📝 Дүгнэлт

- **JWT** = хэрэглэгчийн мэдээллийг аюулгүй дамжуулах токен (token-based auth-ийн token).
- Бүтэц: **Header.Payload.Signature** (цэгээр тусгаарласан).
- **Payload** — өгөгдөл (userId, role), зөвхөн encoded — **нууц мэдээлэл бүү хий**.
- **Signature** — secret-ээр гарын үсэг, хуурамчаас хамгаална.
- Урсгал: нэвтрэх → сервер HttpOnly cookie тавих → browser cookie илгээх → сервер бүрэн verify хийх → DB-ээс одоогийн user/role унших.
- `alg`, `iss`, `aud`, `exp`, `sub`-ийг зориудаар үүсгэж, verify талд шалгана.
- Browser JavaScript auth token хадгалахгүй, уншихгүй.
- Access + refresh token (дэвшилтэт). Secret заавал `.env`-д.

---

## ✅ Дасгал

1. `jsonwebtoken` суулгаж, synthetic user id-тай 15 минутын токен үүсгэ.
2. Зөвхөн дасгалын **хиймэл token**-оо [jwt.io](https://jwt.io)-д тавьж 3 хэсгийг хар. Production token, cookie, secret-ээ гуравдагч сайтад хэзээ ч бүү paste хий.
3. `jwt.verify`-ээр токеноо шалгаж, decoded `sub` хүлээсэн synthetic id-тай тэнцүүг assert хий; token/payload-ийг production log-д бүү хэвлэ.
4. Буруу secret-ээр verify хийж үзээд алдаа гарахыг ажиглаа.
5. `expiresIn: "5s"`-тэй токен үүсгээд, 5 секундын дараа verify хийж хугацаа дуусахыг шалга.
6. Бод: яагаад JWT payload-д нууц үг хадгалах нь аюултай вэ?

Албан ёсны зөвлөмж: [RFC 8725 — JWT Best Current Practices](https://www.rfc-editor.org/rfc/rfc8725.html), [OWASP Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) (2026-08-01-нд шалгав).

---

➡️ Дараагийн хичээл: [`04-auth-implementation.md`](./04-auth-implementation.md)
