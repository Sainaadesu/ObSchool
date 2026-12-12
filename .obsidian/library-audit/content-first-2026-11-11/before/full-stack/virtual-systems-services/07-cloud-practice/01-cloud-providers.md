# 01 — AWS, Azure, GCP — танилцуулга

> Дэлхийн гол cloud provider-ууд. Тэдгээрийн онцлог, гол сервисүүдийг танилцана.

## 🎯 Зорилго

- Гол cloud provider-уудыг таних
- Тэдгээрийн зах зээл, онцлог
- Cloud бүс нутаг (regions, AZ)

---

## 1. Гол гурван provider

Public cloud-д AWS, Microsoft Azure, Google Cloud зэрэг том provider өргөн хэрэглэгддэг. Зах зээлийн rank/share нь хугацаа, ангилал, эх сурвалжаас хамаарч өөрчлөгдөнө:

| Provider | Эзэмшигч | Онцлог |
|----------|----------|--------|
| **AWS** (Amazon Web Services) | Amazon | Өргөн service portfolio, 2006 оноос public cloud үйлчилгээ |
| **Azure** (Microsoft Azure) | Microsoft | Enterprise, Microsoft бүтээгдэхүүнтэй нэгдмэл |
| **GCP** (Google Cloud Platform) | Google | Өгөгдөл, ML, Kubernetes хүчтэй |

> Provider-ийг rank-аар бус шаардлагатай region/service, reliability contract, team skill, compliance, support, нийт cost/egress-ээр сонго. Бусад provider/managed platform ч бий.

---

## 2. Яагаад ижил төстэй вэ?

Гурван provider бараг **ижил үндсэн сервисүүд** санал болгоно (нэр л өөр). Module 06-ийн загваруудыг (IaaS/PaaS) хэрэгжүүлдэг:

| Үйлчилгээ | AWS | Azure | GCP |
|-----------|-----|-------|-----|
| Виртуал сервер (IaaS) | EC2 | Virtual Machines | Compute Engine |
| Object storage | S3 | Blob Storage | Cloud Storage |
| Serverless функц | Lambda | Functions | Cloud Functions |
| Managed Kubernetes | EKS | AKS | GKE |
| SQL DB | RDS | SQL Database | Cloud SQL |

> 💡 Нэг provider-ийн compute/storage/IAM/network ойлголтыг сурвал бусдыг харьцуулахад амар. Энэ курст AWS нэрийг жишээ болгох ч provider-ийг popularity бус requirement-аар сонгоно.

---

## 3. Cloud бүс нутаг — Regions ба Availability Zones

Cloud provider дэлхий даяар **дата төвүүдтэй**. Эдгээрийг зохион байгуулдаг бүтэц:

### Region (бүс нутаг)
Газарзүйн том бүс (жнь: "АНУ-зүүн", "Европ-Лондон", "Ази-Сингапур"). Хэрэглэгчид ойр region сонгож latency багасгана (full-stack Module 14-01).

### Availability Zone (AZ)
AWS нэршлээр region дотор нэг эсвэл олон discrete data center-ээс бүрдэх тусгаар failure domain. Azure/GCP-ийн zone-ийн яг topology/contract өөр байж болох тул provider-ийн албан ёсны architecture-г шалгана.

```
Region (Ази-Сингапур)
  ├── AZ 1 (дата төв A)
  ├── AZ 2 (дата төв B)
  └── AZ 3 (дата төв C)
```

> 🔑 **Яагаад олон zone?** Нэг zone-ийн failure-ийг тэсвэрлэх боломж нэмнэ. Гэхдээ app/DB/load balancer/data replication үнэхээр олон zone-д, quorum/failover/backup зөв тохирсон байх ёстой; zone сонгосноор HA автоматаар бий болохгүй.

---

## 4. Бүс нутаг сонгох шалгуурууд

Аль region/AZ-д байрлуулахаа сонгоход:
- 🌍 **Latency** — хэрэглэгчид ойр (хурдан, Module 14-01).
- 📋 **Хууль эрх зүй** — өгөгдөл тодорхой улсад байх шаардлага (data residency).
- 💰 **Үнэ** — region бүр өөр үнэтэй.
- 🔧 **Сервисийн боломж** — зарим шинэ сервис эхлээд тодорхой region-д.

> Жишээ: Монголын хэрэглэгчид зориулсан апп бол Ази (Сингапур, Токио) region сонгоно — latency бага.

---

## 5. Cloud эхлэх (trial/free offer)

Provider-ууд шинэ account credit, хугацаатай trial, “always-free” quota зэрэг offer үе үе санал болгодог. Дүн, хугацаа, eligible service, улс/картын нөхцөл байнга өөрчлөгддөг тул account нээх өдөр албан ёсны pricing/free-offer хуудсыг шалга.

> ⚠️ “Free” label нь бүх dependency/egress/log/public IPv4/tax-ийг хамруулахгүй байж болно. Тусдаа sandbox account/project, MFA, budget/anomaly alert, low quota, no long-lived key ашигла. Лабораторийн дараа console/CLI-гаар resource, snapshot, volume, IP, log-оо owner/tag-аар **шалгаж** устга; billing dashboard-аар 0 болсон эсэхийг дахин батал.

---

## 6. Vendor lock-in — анхаарах зүйл

> ⚠️ **Vendor lock-in** — нэг provider-ийн тусгай сервисүүдэд хэт холбогдвол, өөр provider руу шилжихэд хэцүү/үнэтэй болох.

Жишээ: AWS-ийн тусгай сервисүүдийг гүн ашигласан бол, Azure руу шилжихэд олон зүйл дахин бичих хэрэгтэй.

**Бууруулах арга:**
- Стандарт технологи (Kubernetes, Docker — Module 03-04) ашиглах (provider-аас хараат бус).
- Олон provider дэмждэг хэрэгсэл (Terraform — Module 07-04).

> Энэ нь Module 06-04-ийн зардал/эрсдэлийн нэг хэсэг. Бүрэн зайлсхийх боломжгүй ч, ухамсартай байх нь чухал.

---

## 📝 Дүгнэлт

- AWS, Azure, Google Cloud нь өргөн хэрэглэгддэг provider; rank/stereotype бус service/region/SLO/security/cost/team fit-ээр сонго.
- Бараг ижил үндсэн сервисүүд, нэр л өөр (EC2 = VM = Compute Engine).
- **Region** — provider-defined газарзүйн бүс. **AZ/zone** — provider-defined failure domain; нэг эсвэл олон data center байж болно.
- Multi-zone placement нь зөв replication/quorum/failover/capacity/test-тэй бол zone failure тэсвэрлэх боломж нэмнэ.
- Region сонголт: latency, хууль, үнэ, сервис.
- Trial/free offer — нөхцөл нь date/provider-specific; budget/alert/quota ба verified cleanup заавал.
- **Vendor lock-in** — нэг provider-т хэт холбогдох эрсдэл (стандарт технологиор бууруулах).

---

## ✅ Өөрийгөө шалгах

1. Гол гурван cloud provider-ыг нэрлэ, тус бүрийн онцлог.
2. AWS EC2-ийн Azure, GCP дахь эквивалентыг нэрлэ.
3. Region ба Availability Zone-ийн ялгаа юу вэ?
4. Яагаад олон AZ-д байрлуулдаг вэ?
5. Region сонгох 3 шалгуурыг хэл.
6. Vendor lock-in гэж юу вэ? Яаж бууруулах вэ?

---

➡️ Дараагийн хичээл: [`02-compute-storage-services.md`](./02-compute-storage-services.md)
