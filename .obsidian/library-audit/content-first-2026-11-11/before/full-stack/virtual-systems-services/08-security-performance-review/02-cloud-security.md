# 02 — Cloud аюулгүй байдал, shared responsibility

> Cloud-д "хэн юуг хамгаалах вэ?" Энэ асуултын хариу болох shared responsibility model нь cloud аюулгүй байдлын гол ойлголт. Шалгалтад түгээмэл.

## 🎯 Зорилго

- Shared responsibility model
- Cloud-ийн аюулгүй байдлын асуудлууд
- IAM, аюулгүй байдлын зөвлөмж

---

## 1. Shared Responsibility Model — хуваалцсан хариуцлага

Cloud-ийн аюулгүй байдлын гол ойлголт: **хариуцлагыг provider ба хэрэглэгч ХУВААЛЦАНА**.

```
┌─────────────────────────────────────┐
│  ХЭРЭГЛЭГЧ хариуцна:                  │
│  "Security IN the cloud"             │
│  - Өгөгдөл                            │
│  - Хандалтын хяналт (IAM)            │
│  - Аппликейшн                         │
│  - Тохиргоо                           │
├─────────────────────────────────────┤
│  PROVIDER хариуцна:                   │
│  "Security OF the cloud"             │
│  - Физик дата төв                     │
│  - Hardware, hypervisor              │
│  - Сүлжээний дэд бүтэц                │
└─────────────────────────────────────┘
```

> 🔑 Provider/service/contract бүрийн responsibility matrix өөр. Provider control хэрэгжүүлсэн ч customer өөрийн data classification/use, identity, tenant config, application code, legal/SLO requirement-д accountable хэвээр. “OF/IN” нь эхлэх mnemonic болохоос бүх product-д яг ижил boundary биш.

---

## 2. Хариуцлага нь сервисийн загвараас хамаарна

Shared responsibility нь IaaS/PaaS/SaaS (Module 06-02)-аас хамаарч өөрчлөгдөнө:

```
              IaaS         PaaS         SaaS
Өгөгдөл       [Хэрэглэгч]  [Хэрэглэгч]  [Хэрэглэгч]
Хандалт       [Хэрэглэгч]  [Хэрэглэгч]  [Хэрэглэгч]
Аппликейшн    [Хэрэглэгч]  [Хэрэглэгч]  [Provider]
OS            [Хэрэглэгч]  [Provider]   [Provider]
Дэд бүтэц     [Provider]   [Provider]   [Provider]
```

> 🔑 IaaS-д customer OS/network/application control их, SaaS-д provider application control-ын ихэнхийг хэрэгжүүлнэ. SaaS provider encryption/access-control/backup зэрэг data control хэрэгжүүлж болох ч customer identity lifecycle, sharing/config, data classification/retention/use-д accountable хэвээр. Product-ийн shared-responsibility баримтыг тус бүр шалга.

---

## 3. Cloud-ийн нийтлэг аюулгүй байдлын асуудлууд

Misconfiguration ба stolen credential түгээмэл эрсдэл боловч “ихэнх breach customer-аас” гэх мэт тоог dated evidence-гүйгээр universal claim болгохгүй. Provider, supply-chain, application, insider, control-plane failure бүгд threat model-д орно.

### Буруу тохиргоо (misconfiguration)
Түгээмэл эрсдэлүүдийн нэг. Жишээ: object bucket-ийг санамсаргүй **олон нийтэд нээлттэй** болгох → нууц өгөгдөл задрах.

### Сул хандалтын хяналт
Хэт өргөн эрх олгох, сул нууц үг, MFA байхгүй.

### Нууц мэдээлэл ил гарах
API түлхүүр, нууц үгийг кодод бичих (full-stack Module 07-07-ийн `.env`!), GitHub-д push хийх.

### Хамгаалалтгүй өгөгдөл
Шифрлэлтгүй өгөгдөл, нөөцлөлтгүй.

---

## 4. IAM — Identity and Access Management

**IAM** бол "хэн юунд хандах эрхтэй" гэдгийг удирдах cloud сервис. Cloud аюулгүй байдлын **гол хэрэгсэл**.

**IAM-ийн зарчмууд:**
- 👤 **Identity** — хэрэглэгч, сервис хэн бэ (full-stack Module 07-01-ийн authentication).
- 🔑 **Хандалтын эрх** — юу хийж болох (full-stack Module 07-01-ийн authorization).
- 📋 **Least privilege (хамгийн бага эрх)** — зөвхөн хэрэгтэй эрхийг олгох (илүү биш).

> 🔑 IAM нь full-stack курсын Module 07 (auth)-ийн cloud түвшний хувилбар. "Хэн бэ" (authentication) + "юу хийж болох" (authorization). **Least privilege** зарчим чухал — хэрэглэгч/сервист зөвхөн хэрэгтэй эрх өгнө (бүгдийг биш).

---

## 5. Cloud аюулгүй байдлын зөвлөмж

- 🔐 **IAM зөв тохируулах** — root/break-glass account-д phishing-resistant MFA, өдөр тутам root/admin бүү ашигла; human/admin role, periodic access review, separation of duties.
- 🪪 **Workload identity** — long-lived access key-ээс илүү short-lived role/OIDC/managed identity; key хэрэгтэй бол scope/rotation/expiry/secret scan.
- 🔒 **Өгөгдөл шифрлэх** — at rest/in transit, key ownership/access/rotation/recovery. Encryption нь буруу IAM, compromised app, data export-оос дангаараа хамгаалахгүй.
- 📊 **Тохиргоо шалгах** — S3 нээлттэй эсэх г.м (misconfiguration сэргийлэх).
- 🔑 **Нууцыг зөв удирдах** — secrets manager (full-stack Module 07-07-ийн `.env` биш кодод), GitHub-д бүү push.
- 👁️ **Хяналт, лог** — account/region-үүдээс centralized, access-controlled/retention-тэй audit log, tamper-evident storage боломж, alert ба тогтмол detection test.
- 🛡️ **Сүлжээний хамгаалалт** — VPC, firewall, security group (Module 05-02 SDN).
- 🔄 **Шинэчлэлт** — эмзэг байдлыг засах.
- 💾 **Recovery** — versioned/isolated backup, retention, restore drill; ransomware/delete permission-ээс тусгаарла.
- 🚨 **Incident response** — owner/on-call, credential revoke/isolate/forensics/notification runbook-ийг tabletop exercise хий.

---

## 6. Compliance ба өгөгдлийн байршил

Cloud-д хууль эрх зүйн шаардлага чухал:
- 📋 **Compliance** — салбарын стандарт (GDPR, HIPAA г.м) хангах.
- 🌍 **Data residency** — өгөгдөл тодорхой улсад байх шаардлага (Module 07-01-ийн region сонголт).

> Certification эсвэл private cloud сонгосноор workload автоматаар compliant/secure болохгүй. Control design, evidence, contract, audit, people/process хэрэгтэй. Data residency scope-д primary data-аас гадна backup, log, cache, replica, support/telemetry орж болохыг хууль/гэрээгээр шалга.

---

## 📝 Дүгнэлт

- **Shared Responsibility Model** — аюулгүй байдлыг provider ба хэрэглэгч **хуваалцана**.
- Provider: "security OF the cloud" (дэд бүтэц). Хэрэглэгч: "security IN the cloud" (өгөгдөл, хандалт, апп).
- Хариуцлага provider, service, config, contract-аас хамаарна; customer accountability ба provider-implemented control-ийг ялгаж matrix-аар шалгана.
- Нийтлэг асуудал: misconfiguration, stolen/overprivileged identity, secret exposure, vulnerable app/supply chain; provider-side threat-ийг ч model-д оруулна.
- **IAM** — хэн юунд хандах (full-stack Module 07 auth-ийн cloud хувилбар). **Least privilege** зарчим.
- Зөвлөмж: IAM, шифрлэлт, тохиргоо шалгах, нууц удирдах, хяналт, сүлжээ, patch.

---

## ✅ Өөрийгөө шалгах

1. Shared responsibility model гэж юу вэ? Provider ба хэрэглэгч юуг хамгаалах вэ?
2. "Security OF the cloud" ба "security IN the cloud"-ийн ялгаа?
3. IaaS, PaaS, SaaS-д хариуцлага хэрхэн өөрчлөгддөг вэ?
4. Cloud-ийн хэд хэдэн түгээмэл threat/risk нэрлээд, тухайн service-ийн context-д хэрхэн эрэмбэлэхээ тайлбарла.
5. IAM гэж юу вэ? Least privilege зарчмыг тайлбарла.
6. IAM нь full-stack курсын Module 07-той хэрхэн холбоотой вэ?

---

➡️ Дараагийн хичээл: [`03-performance-scalability.md`](./03-performance-scalability.md)
