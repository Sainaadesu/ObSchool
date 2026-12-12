# Модуль 07 — Authentication ба аюулгүй байдал

> Хэрэглэгч нэвтрэх, эрх хязгаарлах, аппаа халдлагаас хамгаалах. Аливаа жинхэнэ аппликейшний заавал байх ёстой хэсэг.

## Яагаад энэ модуль чухал вэ?

Бараг бүх апп-д "нэвтрэх/бүртгүүлэх" хэрэгтэй. Энэ нь зүгээр нэг боломж биш — **буруу хийвэл хэрэглэгчийн нууц үг, өгөгдөл алдагдаж болзошгүй** ноцтой хэсэг.

Энэ модулиар чи:
1. Authentication (хэн бэ?) ба authorization (юу хийх эрхтэй вэ?) ялгана.
2. Нууц үгийг **зөв** (hash) хадгална.
3. JWT-ээр нэвтрэлтийг хэрэгжүүлнэ.
4. Нийтлэг халдлагаас (XSS, CSRF, injection) хамгаална.

> Энэ модуль Module 04 (Express, middleware) болон Module 05/06 (DB)-д тулгуурлана. Эдгээрийг сайн ойлгосон бол энэ амар.

## Хичээлүүд (дарааллаар)

| # | Файл | Сэдэв |
|---|------|-------|
| 01 | [`01-auth-concepts.md`](./01-auth-concepts.md) | Authentication vs Authorization, session vs token |
| 02 | [`02-password-hashing.md`](./02-password-hashing.md) | Нууц үг hash хийх (Argon2id, bcrypt caveat) |
| 03 | [`03-jwt.md`](./03-jwt.md) | JWT гэж юу вэ, хэрхэн ажилладаг |
| 04 | [`04-auth-implementation.md`](./04-auth-implementation.md) | Бүртгэл/нэвтрэлт бүрэн хэрэгжүүлэх |
| 05 | [`05-protected-routes.md`](./05-protected-routes.md) | Хамгаалагдсан замууд, эрх шалгах |
| 06 | [`06-web-security.md`](./06-web-security.md) | Нийтлэг халдлага (XSS, CSRF, injection, CORS) |
| 07 | [`07-security-best-practices.md`](./07-security-best-practices.md) | .env, secrets, аюулгүйн зөвлөмж |

## Энэ модулийг дуусгахад чи:

- Authentication ба authorization-ийг ялгана
- Нууц үгийг аюулгүй (hash) хадгална
- Богино наст JWT-г HttpOnly cookie-д зөв ашигласан нэвтрэлтийн урсгал бүтээнэ
- Хамгаалагдсан замууд, эрхийн хяналт хийнэ
- Нийтлэг веб халдлагаас аппаа хамгаална

---

➡️ Эхлэх: [`01-auth-concepts.md`](./01-auth-concepts.md)
