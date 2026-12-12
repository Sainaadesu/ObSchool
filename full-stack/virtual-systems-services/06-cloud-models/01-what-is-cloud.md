# 01 — Cloud гэж юу вэ, онцлог шинжүүд

> Cloud computing-ийн албан ёсны тодорхойлолт, онцлог шинжүүдийг үзнэ. Эдгээр шинжүүд (NIST стандарт) шалгалтад түгээмэл асуудаг.

## 🎯 Зорилго

- Cloud computing-ийн тодорхойлолт
- Cloud-ийн 5 онцлог шинж (NIST)
- Виртуалчлал ба cloud-ийн холбоо

---

## 1. Cloud computing гэж юу вэ?

**Cloud computing** бол тооцоолох нөөцийг (сервер, хадгалалт, өгөгдлийн сан, программ) **сүлжээгээр хэрэгцээнд нь нийцүүлэн, pooled/elastic/measured service** болгон ашиглах загвар. Module 00-03-д товч үзсэн — одоо гүнзгийрье.

Хамгийн өргөн хүлээн зөвшөөрөгдсөн тодорхойлолтыг **NIST** (АНУ-ын стандартын байгууллага) гаргасан. NIST нь cloud-ийг **5 онцлог шинж**-ээр тодорхойлдог.

> 🔑 Эдгээр 5 шинжийг шалгалтад их асуудаг. Цээжлэх нь зүйтэй.

---

## 2. Cloud-ийн 5 онцлог шинж (NIST)

### 1. On-demand self-service (хэрэгцээгээр өөрөө)
Хэрэглэгч нөөцийг (сервер, хадгалалт) **өөрөө, шууд** авна — хүнтэй ярих, хүсэлт гаргах шаардлагагүй. Хэдхэн товшилтоор.

> Жишээ: AWS дээр товшоод хэдэн минутад сервер авна. Байгууллагын урьдчилсан identity/policy/quota/budget зөвшөөрлийн хүрээнд, provider-ийн хүнтэй request бүрд харилцахгүйгээр авна.

### 2. Broad network access (өргөн сүлжээний хандалт)
Тохирсон standard mechanism/client-ээр сүлжээнээс хандана. Public internet заавал биш; private network/VPN байж болно. Permission, client/platform support хэвээр.

### 3. Resource pooling (нөөцийн нэгдэл)
Provider нь нөөцийг **нэгдсэн сан** болгож, олон хэрэглэгчид (multi-tenancy) хуваарилна. Хэрэглэгч физик байршлыг мэдэхгүй.

> Энэ нь виртуалчлал (Module 00-02-ийн over-provisioning, multi-tenancy) дээр тогтоно — нэг физик нөөцийг олон хэрэглэгч хуваалцана.

### 4. Rapid elasticity (хурдан уян хатан байдал)
Нөөцийг хэрэгцээнд нь нийцүүлэн тэлж/хумих боломж. Зарим тохиолдолд автоматаар ажиллана; autoscaling policy, quota/capacity, warm-up ба downstream limit-ийг тохируулна.

> Жишээ: Хар Баасан гарагийн худалдаанд (их ачаалал) автоматаар сервер нэмж, дараа нь хасна (Module 14 full-stack auto-scaling, Module 04 HPA).

### 5. Measured service (хэмжигдэх үйлчилгээ)
Хэрэглээг тохирох нэгжээр хэмжиж/хянаж/тайлагнадаг. Usage-based billing байж болох ч minimum/commitment/flat fee зэрэг pricing contract-ийг хэмжилттэй service-ээс тусад нь уншина.

> Жишээ: цахилгаан, ус шиг — ашигласан чинээгээ төлнө. Module 00-03-ийн OpEx.

---

## 3. 5 шинжийн нэгтгэл

```
1. On-demand self-service  — өөрөө, шууд авах
2. Broad network access    — сүлжээгээр standard client/mechanism-ээр; internet заавал биш
3. Resource pooling        — нэгдсэн нөөц, multi-tenant
4. Rapid elasticity        — хурдан тэлэх/хумих
5. Measured service        — хэрэглээг хэмжиж/хянаж/тайлагнах
```

> 🔑 Эдгээр 5 шинж нийлж cloud-ийг тодорхойлно. Хэрэв систем эдгээрийг хангаж байвал "жинхэнэ cloud". (Зүгээр алсын сервер бол cloud биш — эдгээр шинжтэй байх ёстой.)

---

## 4. Виртуалчлал ба cloud — холбоо (нэгтгэл)

Module 00-01-ийг сана: виртуалчлал бол cloud-ийн **суурь технологи**. Одоо тодорхой болголоо:

```
Виртуалчлал (resource abstraction)   Cloud (service delivery/operating model)
─────────────────────          ──────────────────────
нэг машиныг олон VM            → resource pooling
VM хурдан үүсгэх/устгах        → rapid elasticity
нөөц хуваарилах               → measured service
автоматжуулалт                → on-demand self-service
```

Cloud provider нь виртуалчлал (VM, контейнер, сүлжээ, хадгалалт — Module 01-05)-ыг ашиглан, эдгээр 5 шинжийг хэрэглэгчдэд үйлчилгээ болгон санал болгодог.

> 💡 Виртуалчлал resource abstraction өгч болно; cloud нь self-service API, pooling, elasticity, measured service, operations/pricing-тай service delivery model. Bare metal/serverless service ч cloud байж болох тул нэг өгүүлбэрийн “technology vs business” хоёртын ойлголтоор хязгаарлахгүй.

---

## 5. Cloud-ийн жишээ (өдөр тутам)

Чи аль хэдийн cloud ашигладаг:
- 📧 **Gmail** — cloud дээрх имэйл (SaaS — Module 06-02).
- 📁 **Google Drive / Dropbox** — cloud хадгалалт.
- 🎬 **Netflix** — cloud дээр ажилладаг (AWS).
- 🚀 **Render/Vercel** — full-stack курсын Module 10-07-д deploy хийсэн нь cloud!

> Cloud нь өдөр тутмын амьдралд нэвчсэн. Энэ хичээл нь тэр "доод түвшин" — cloud хэрхэн ажилладгийг гүн заана.

---

## 📝 Дүгнэлт

- **Cloud computing** — сүлжээгээр хэрэгцээнд нь нийцүүлсэн pooled/elastic/measured service загвар.
- **NIST-ийн 5 онцлог шинж:**
  1. **On-demand self-service** — өөрөө, шууд авах.
  2. **Broad network access** — сүлжээгээр standard client/mechanism-ээр; internet заавал биш.
  3. **Resource pooling** — нэгдсэн нөөц, multi-tenant.
  4. **Rapid elasticity** — хурдан тэлэх/хумих.
  5. **Measured service** — хэрэглээг хэмжиж/хянаж/тайлагнах.
- Виртуалчлал cloud-ийн нийтлэг суурь; cloud-ийг NIST service characteristics ба responsibility model-оор ялгана.
- Cloud өдөр тутамд (Gmail, Netflix, Render).

---

## ✅ Өөрийгөө шалгах

1. Cloud computing-ийн тодорхойлолтыг өөрийн үгээр хэл.
2. NIST-ийн **5 онцлог шинжийг** нэрлэ.
3. "On-demand self-service" гэж юу вэ? Жишээ хэл.
4. "Rapid elasticity" гэж юу вэ? full-stack курсын ямар ойлголттой холбоотой вэ?
5. Виртуалчлал ба cloud хэрхэн холбоотойг тайлбарла.
6. Өдөр тутам ашигладаг 3 cloud үйлчилгээ нэрлэ.

---

**Нэмэлт тайлбар, 2026-11-12:** [NIST SP800-145](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf) ба [AWS shared responsibility](https://aws.amazon.com/compliance/shared-responsibility-model/)-ийн холбогдох хэсгийг нээж model-ийг automatic security/price баталгаа гэж үзэхгүйгээр тулгав. [05-ын responsibility/cost lab](./05-responsibility-cost-lab.md)-д нэг workload-ийн owner/нэгжтэй тооцоог шалгана.

➡️ Дараагийн хичээл: [`02-service-models.md`](./02-service-models.md)
