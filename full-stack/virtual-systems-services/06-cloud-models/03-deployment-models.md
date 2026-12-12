# 03 — Public, private, hybrid, community (байршуулалтын загвар)

> Cloud-ийг **хаана, хэнд зориулж** байрлуулахаар 4 загварт хуваана. IaaS/PaaS/SaaS (юу) -тэй хослон cloud-ийн дүр зургийг бүрдүүлнэ. Шалгалтад түгээмэл.

## 🎯 Зорилго

- Public, private, hybrid, community cloud
- Тус бүрийн давуу/сул тал
- Аль нь хэзээ тохирох

---

## 1. Хоёр өөр ангилал (андуурахгүй!)

Cloud-д хоёр өөр ангилал бий — андуурч болохгүй:

- **Сервисийн загвар (Module 06-02):** IaaS/PaaS/SaaS — **юу** үйлчилгээ (хариуцлагын түвшин).
- **Байршуулалтын загвар (энэ хичээл):** public/private/hybrid — **хаана, хэнд** зориулж байрласан.

```
Сервисийн загвар (юу):     IaaS / PaaS / SaaS
Байршуулалтын загвар (хаана): Public / Private / Hybrid / Community
```

Жишээ: "Public IaaS" (AWS EC2) эсвэл "Private PaaS" гэх мэт хослоно.

---

## 2. Public Cloud — нийтийн cloud

**Public cloud** нь cloud provider бүх дэд бүтцийг эзэмшиж, **олон нийтэд** (хэн ч бүртгүүлж) үйлчилгээ түрээслүүлнэ.

```
Cloud provider (AWS) → олон нийтэд (хэн ч ашиглана)
  - олон хэрэглэгч нэг дэд бүтцийг хуваалцана (multi-tenant)
```

**Жишээ:** AWS, Microsoft Azure, Google Cloud Platform (GCP).

**Давуу тал:**
- Hardware худалдан авах upfront burden багасч болно; setup/migration/minimum/commitment зардал service-specific.
- Elastic capacity боломжтой; quota/region/capacity/cost-ийн хязгаар хэвээр.
- Provider тохирсон infrastructure layer-ийг засварлана; IaaS guest OS/app/customer configuration манайд үлдэж болно.

**Сул тал:**
- 🔒 Бага хяналт.
- 📊 Multi-tenant (бусадтай нөөц хуваалцана) — зарим тохиолдолд аюулгүй байдлын асуудал.

> Public cloud нь хамгийн түгээмэл — ихэнх startup, компани ашигладаг. Module 00-03-ийн cloud жишээ бол public cloud.

---

## 3. Private Cloud — хувийн cloud

**Private cloud** нь **зөвхөн нэг байгууллагад** зориулсан cloud дэд бүтэц. Тэр байгууллагын дотоод дата төвд эсвэл тусгаарлагдсан орчинд.

```
Private cloud → зөвхөн нэг байгууллага
  - cloud-ийн уян хатан байдал + exclusive use/governance contract
```

**Давуу тал:**
- Exclusive use/custom control боломж; security нь IAM/patch/network/data/recovery хэрэгжилтээс хамаарна.
- Residency/governance requirement-д тохируулж болно; compliance-г applicable current law/contract/control evidence-ээр тусад нь батална.
- ⚙️ Тусгай тохиргоо.

**Сул тал:**
- Build/operate эсвэл third-party dedicated service-ийн зардалтай; ownership/contract/TCO-г тооцно.
- Operator нь байгууллага, third party эсвэл хослол байж болно; хариуцлагыг contract-аар тогтооно.
- 📉 Масштаб хязгаартай.

> Private cloud нь dedicated governance/control эсвэл тусгай locality/integration шаардлагад тохирч болно. Банк, төр, эмнэлэг public cloud ч ашиглаж болдог; deployment model өөрөө security/compliance баталдаггүй. Control design, team capability, audit evidence, total cost-оор сонго.

---

## 4. Hybrid Cloud — эрлийз cloud

**Hybrid cloud** нь хоёр ба түүнээс олон ялгаатай private/community/public cloud-ийн холбоос байж болно. Public+private бол нэг жишээ; ямар data хаана байхыг classification/control/latency/contract-аар шийднэ.

```
┌─────────────┐     ┌─────────────┐
│ Private      │ ←→ │ Public       │
│ (нарийн      │     │ (бусад,      │
│  өгөгдөл)    │     │  масштаб)    │
└─────────────┘     └─────────────┘
```

**Давуу тал:**
- Тусдаа орчны шаардлагыг холбож болно; identity/network/data/recovery boundary-ийн integration эрсдэлийг шалгана.
- Integration/egress/ops зардал нэмэгдэж болно; нийт workload TCO-г тооцно.
- 📈 Уян хатан.

**Жишээ:**
- Нарийн хэрэглэгчийн өгөгдлийг private-д, вэб сайтыг public-д.
- Ердийн ачааллыг private-д, оргил ачааллыг public-д ("cloud bursting").

> 🔑 Hybrid нь практикт түгээмэл — олон том байгууллага хоёуланг хослуулдаг. Module 00-03-ийн hybrid-ийг сана. Full-stack курсын Module 06-08-ийн "polyglot persistence" (олон DB хослуулах)-тэй ойролцоо сэтгэлгээ — ажил бүрд тохирохыг сонгох.

---

## 5. Community Cloud — нийгэмлэгийн cloud

**Community cloud** нь **ижил шаардлагатай хэд хэдэн байгууллага** хамтран ашиглах cloud. Жишээ: хэд хэдэн эмнэлэг ижил аюулгүй байдлын шаардлагатай тул хамтын cloud-д.

```
Community cloud → ижил салбар/шаардлагатай бүлэг байгууллага
  (жнь: эмнэлгүүд, их сургуулиуд, төрийн байгууллагууд)
```

**Давуу тал:**
- Зардал/удирдлагыг community-ийн contract-аар хуваалцаж болно; private-аас заавал хямд биш.
- 📋 Нийтлэг concern/шаардлагад зориулсан governance боломж; бодит control/compliance-г тусад нь батална.

> Community cloud нь тодорхой common concern бүхий community-д зориулсан загвар; хэрэглээний universal rank энд тогтоохгүй. Public/private/hybrid гурвыг сайн ойлгоход анхаар.

---

## 6. Дөрвийн харьцуулалт

| Загвар | Хэнд | Хяналт | Зардал | Тохирол |
|--------|------|--------|--------|---------|
| **Public** | Олон нийтэд service use | Service-specific | Usage/commitment/ops TCO | Requirement хангах workload |
| **Private** | Нэг байгууллагын exclusive use | Илүү custom control боломж | Build/operate cost их байж болно | Тусгай governance/locality |
| **Hybrid** | Холбогдсон тусдаа cloud | Boundary бүрийн owner | Integration/network/ops TCO | Хоёр орчны хэрэгцээтэй workload |
| **Community** | Common concern бүхий community | Shared governance contract | Contract/ops TCO | Нийтлэг concern |

---

## 7. Аль нь хэзээ?

- **Public** → service contract, control, latency, quota ба TCO нь workload-д нийцсэн үед.
- **Private** → exclusive use/custom control шаардлага; security/compliance-г controls-аар нотолно.
- **Hybrid** → хоёулангийн хэрэгцээ (нарийн + ердийн), том байгууллага.
- **Community** → ижил concern/шаардлагатай community; хэрэгцээг contract/control-оор тулгана.

> 🔑 Public = олон нийтэд use; Private = нэг байгууллагын exclusive use; Hybrid = тусдаа cloud-уудын холбоос; Community = common concern бүхий community. Үнэ/security-г нэрнээс бус contract/control/TCO-оос тогтоо.

---

## 📝 Дүгнэлт

- Хоёр ангилал: **сервисийн** загвар (IaaS/PaaS/SaaS — юу) vs **байршуулалтын** загвар (public/private/hybrid — хаана).
- **Public** — олон нийтэд service use (AWS, Azure, GCP жишээ). Control/price/scale нь service/contract/quota-specific.
- **Private** — нэг байгууллагын exclusive use; control их байж болох ч security автомат биш, operating burden их.
- **Hybrid** — тусдаа cloud-уудын уялдаа; public+private нэг жишээ. Data placement нь threat/control/latency/contract-ийн шийдвэр.
- **Community** — ижил concern бүхий community (эмнэлгүүдийн хамтын platform жишээ).
- Public (бүгдэд), Private (нэгд), Hybrid (хослол), Community (бүлэгт).

---

## ✅ Өөрийгөө шалгах

1. Сервисийн загвар ба байршуулалтын загварын ялгааг тайлбарла.
2. Public ба private cloud-ийн гол ялгаа юу вэ?
3. Hybrid cloud гэж юу вэ? Жишээ хэл.
4. Банк аль загварыг сонгох магадлалтай вэ? Яагаад?
5. Startup аль загварыг сонгох вэ? Яагаад?
6. "Public IaaS" гэж юу гэсэн үг вэ? (хоёр ангиллыг хослуул)

---

**Нэмэлт тайлбар, 2026-11-12:** [NIST SP800-145](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf) ба [AWS shared responsibility](https://aws.amazon.com/compliance/shared-responsibility-model/)-ийн холбогдох хэсгийг нээж model-ийг automatic security/price баталгаа гэж үзэхгүйгээр тулгав. [05-ын responsibility/cost lab](./05-responsibility-cost-lab.md)-д нэг workload-ийн owner/нэгжтэй тооцоог шалгана.

➡️ Дараагийн хичээл: [`04-cloud-economics.md`](./04-cloud-economics.md)
