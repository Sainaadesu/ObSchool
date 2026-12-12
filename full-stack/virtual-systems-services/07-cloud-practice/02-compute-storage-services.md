# 02 — Compute, storage, DB сервисүүд

> Cloud provider-ийн гол сервисүүдийг (AWS жишээгээр) танилцана. Эдгээр нь full-stack апп-ийг cloud-д ажиллуулах суурь.

## 🎯 Зорилго

- Compute сервисүүд (VM, контейнер)
- Storage сервисүүд
- Database сервисүүд
- Сүлжээ, бусад

> AWS-ийн нэрсийг жишээ болгоно (хамгийн түгээмэл). Azure/GCP-д ижил төстэй (Module 07-01).

---

## 1. Compute сервисүүд (тооцоолол)

Compute = код/апп ажиллуулах нөөц. Хэд хэдэн түвшин (Module 06-ийн IaaS→PaaS→serverless):

### EC2 (Elastic Compute Cloud) — IaaS
Виртуал сервер (VM) түрээслэх. Дээр нь юу ч суулгана (Module 06-02-ийн IaaS).
- "Instance type" сонгоно (жнь: t3.medium = 2 vCPU, 4GB).
- Бүрэн хяналт, гэхдээ өөрөө удирдана.

### ECS / EKS — контейнер
- **ECS** (Elastic Container Service) — AWS-ийн контейнер платформ.
- **EKS** (Elastic Kubernetes Service) — managed Kubernetes (Module 04-02).

### Lambda — serverless
Сервергүйгээр функц ажиллуулах (Module 07-03).

```
EC2 (VM)  →  ECS/EKS (контейнер)  →  Lambda (serverless)
их хяналт  →                      →  бага удирдлага
```

> 🔑 Compute сонголт нь Module 06-02-ийн IaaS→PaaS дэвшилттэй ижил: EC2 (их хяналт, их ажил) → Lambda (бага ажил, бага хяналт). Хэрэгцээгээр сонгоно.

---

## 2. Storage сервисүүд (хадгалалт)

Module 05-03-ийн 3 төрөл cloud-д:

### S3 (Simple Storage Service) — object storage
Зураг, видео, файл, backup (Module 05-03-ийн object). Хамгийн түгээмэл cloud storage.
- HTTP API-аар хандана (URL).
- Бараг хязгааргүй масштаб.

### EBS (Elastic Block Store) — block storage
EC2-ийн виртуал диск (Module 05-03-ийн block). VM-ийн систем, DB.

### EFS (Elastic File System) — file storage
Хуваалцсан файлын систем (Module 05-03-ийн file).

> 🔑 Full-stack апп-д: хэрэглэгчийн зураг → **S3** (object), VM диск → **EBS** (block), хуваалцсан файл → **EFS** (file). Module 05-03-ийн төрлүүд яг энд хэрэгжинэ.

---

## 3. Database сервисүүд (DBaaS)

Cloud нь managed database (DBaaS — Module 06-02) санал болгоно — DB-ийг өөрөө суулгах, удирдах шаардлагагүй:

### RDS (Relational Database Service)
Managed SQL DB — PostgreSQL, MySQL (full-stack курсын Module 06!).
- Provider нь нөөцлөлт, шинэчлэлт, масштаблалтыг хариуцна.
- Чи зөвхөн DB ашиглана.

### DynamoDB — NoSQL
AWS-ийн managed NoSQL DB (full-stack Module 05-ийн MongoDB-тэй төстэй санаа).

### ElastiCache — Redis/Memcached
Managed cache (full-stack Module 14-03-ийн Redis caching).

> 💡 Full-stack курсын MongoDB Atlas (Module 05) бол DBaaS жишээ. AWS RDS нь PostgreSQL-ийг (Module 06) managed болгоно — чи DB суулгахгүйгээр ашиглана. Энэ нь хөгжүүлэлтийг хялбарчилна.

---

## 4. Сүлжээний сервисүүд

Module 05-ийн сүлжээний виртуалчлал cloud-д:

### VPC (Virtual Private Cloud)
Cloud доторх **өөрийн тусгаарлагдсан виртуал сүлжээ** (Module 05-02-ийн SDN дээр). Өөрийн IP муж, subnet, firewall дүрэм.

### Elastic Load Balancer (ELB)
Ачааллыг олон сервер/контейнерт тараах (Module 14-02 full-stack, Module 04-03 Service).

### CloudFront — CDN
Статик контентыг хэрэглэгчид ойр хүргэх (full-stack Module 14-03-ийн CDN).

### Route 53 — DNS
Домэйн нэрийн систем (full-stack Module 00-01-ийн DNS).

---

## 5. Бусад чухал сервисүүд (товч)

Cloud provider-ууд **олон зуун** сервистэй. Гол ангиллууд:
- 🔐 **IAM** (Identity and Access Management) — хэн юунд хандах эрх (Module 08-д үзнэ).
- 📊 **Monitoring** (CloudWatch) — лог, хяналт, дохиолол.
- 🤖 **ML/AI** — машин сургалтын сервисүүд.
- 📨 **Messaging** (SQS, SNS) — message queue, pub/sub (full-stack Module 14-05).

> Эдгээрийг бүгдийг мэдэх шаардлагагүй. Гол ангиллууд (compute, storage, DB, network) ба тэдгээрийн зорилгыг ойлгоход хангалттай.

---

## 6. Full-stack апп cloud-д (нэгтгэл)

Full-stack курсын апп-ийг AWS-д байрлуулбал:

```
Хэрэглэгч → Route 53 (DNS) → CloudFront (CDN, frontend)
                              ↓
                          ELB (load balancer)
                              ↓
                    EC2/ECS (backend серверүүд)
                         ↓        ↓
                    RDS (DB)   S3 (зураг)   ElastiCache (Redis)
```

> 🔑 Энэ бол full-stack курсын Module 14-ийн архитектурын cloud хэрэгжүүлэлт! DNS, CDN, load balancer, серверүүд, DB, cache, storage — бүгд cloud сервисээр. Виртуалчлал, cloud-ийн мэдлэг full-stack-тай нэгдэж байна.

---

## 📝 Дүгнэлт

- **Compute:** EC2 (VM, IaaS), ECS/EKS (контейнер), Lambda (serverless). Их хяналт → бага удирдлага.
- **Storage:** S3 (object — зураг/видео), EBS (block — диск), EFS (file). Module 05-03-ийн төрлүүд.
- **Database (DBaaS):** RDS (SQL — PostgreSQL/MySQL), DynamoDB (NoSQL), ElastiCache (Redis). Managed — өөрөө удирдахгүй.
- **Network:** VPC (виртуал сүлжээ), ELB (load balancer), CloudFront (CDN), Route 53 (DNS).
- Бусад: IAM (эрх), monitoring, ML, messaging.
- Full-stack апп = DNS + CDN + LB + серверүүд + DB + cache + storage (бүгд cloud сервис).

---

## ✅ Өөрийгөө шалгах

1. EC2, ECS/EKS, Lambda гурвыг хяналтын түвшингээр эрэмбэл.
2. S3, EBS, EFS тус бүр Module 05-03-ийн аль storage төрөлд хамаарах вэ?
3. RDS гэж юу вэ? Full-stack курсын ямар DB-тэй холбоотой вэ?
4. DBaaS-ийн давуу тал юу вэ? (өөрөө удирдахтай харьцуул)
5. VPC, ELB, CloudFront, Route 53 тус бүрийн үүргийг хэл.
6. Full-stack апп-ийг cloud сервисээр зур (DNS-ээс DB хүртэл).

---

➡️ Дараагийн хичээл: [`03-serverless.md`](./03-serverless.md)
