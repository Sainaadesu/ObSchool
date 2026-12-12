# 04 — Infrastructure as Code (Terraform)

> Дэд бүтцийг гараар биш, **кодоор** удирдах. Орчин үеийн cloud, DevOps-ийн чухал зарчим.

## 🎯 Зорилго

- Infrastructure as Code (IaC) гэж юу вэ
- Яагаад хэрэгтэй вэ
- Terraform, declarative IaC

---

## 1. Асуудал — дэд бүтцийг гараар удирдах

Cloud-д сервер, сүлжээ, DB үүсгэхэд ихэвчлэн **гараар** (web console дээр товшиж) хийдэг. Гэхдээ:

- 🔧 **Давтагдашгүй** — гараар хийсэн алхмыг яг давтахад хэцүү.
- 📝 **Баримтгүй** — юу хийснээ санахгүй, бусдад тайлбарлахад хэцүү.
- ⚠️ **Алдаатай** — гараар тохируулахад алдаа гарна.
- 🐌 **Удаан** — олон нөөц гараар үүсгэх цаг их.
- 🔄 **Орчин хооронд зөрүү** — dev/prod орчин ялгаатай болно (full-stack Module 10-06).

Шийдэл: **Infrastructure as Code**.

---

## 2. Infrastructure as Code (IaC) гэж юу вэ?

**IaC** бол дэд бүтцийг (сервер, сүлжээ, DB) **кодоор тодорхойлж, удирдах**. Гараар товшихын оронд файлд бичээд, автоматаар үүсгэнэ.

```
Гараар:  Web console дээр товшиж сервер үүсгэх (давтагдашгүй)
IaC:     Файлд бичих → автоматаар үүсгэх (давтагдах, баримттай)
```

> 🔑 IaC нь "дэд бүтцийг программ шиг" удирдана — Git-д хадгалах (full-stack Module 00-04), хувилбар хянах, code review хийх, автоматаар үүсгэх. Дэд бүтэц нь код болж хувирна.

---

## 3. IaC-ийн давуу тал

- 🔄 **Давтагдах** — ижил дэд бүтцийг олон удаа, олон орчинд (dev/prod ижил — Module 10-06 full-stack).
- 📝 **Review хийх эх сурвалж** — code нь intent-ийг харуулна; runtime drift, state, provider console, runbook/diagram-ийг орлох бүрэн баримт биш.
- 🔢 **Хувилбар хяналт** — Git-д хадгалж, түүх хянах (full-stack Module 00-04).
- ⚡ **Хурдан** — олон нөөц нэг командаар.
- 👥 **Багт** — code review, хамтран ажиллах.
- ↩️ **Өөрчлөлт төлөвлөх** — өмнөх config руу буцах боломжтой ч replacement/destructive action ба data migration автоматаар аюулгүй rollback болохгүй.

> Энэ нь full-stack курсын Docker Compose (Module 03-05)-той **ойролцоо** санаа — desired config-ийг файлд бичнэ. IaC нь cloud resource API, dependency, state, lifecycle-ийг удирдах хүрээтэй.

---

## 4. Terraform — өргөн хэрэглэгддэг IaC хэрэгслийн нэг

**Terraform** (HashiCorp) бол declarative IaC хэрэгслийн нэг; OpenTofu, provider-native хэрэгслүүд зэрэг сонголт бий. Version/license/provider ecosystem-ийг төслийн шаардлагаар үнэлнэ.

```hcl
terraform {
  required_version = ">= 1.10, < 2.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

# Conceptual жишээ: var.ami_id нь тухайн region-д баталгаажуулсан image ID.
variable "ami_id" {
  type = string
}

resource "aws_instance" "web" {
  ami           = var.ami_id
  instance_type = "t3.micro"
  tags = {
    Name = "MyWebServer"
  }
}
```

Энэ кодыг ажиллуулахад:
```bash
terraform plan    # юу болохыг харуулах (урьдчилан)
terraform apply   # дэд бүтцийг үүсгэх
terraform destroy # бүх managed resource устгах DESTRUCTIVE төлөвлөгөө
```

Энэ snippet дангаараа runnable production config биш: credentials/region, network, IAM, encryption, remote state, policy, tags, image lookup/validation нэмнэ. `.terraform.lock.hcl`-ийг review/commit хийж provider checksum/version-ийг тогтворжуул.

### State бол аюулгүй байдлын чухал өгөгдөл

Terraform state/plan-д resource ID төдийгүй sensitive value орж болно. State-ийг Git-д бүү commit. Access-controlled, encrypted remote backend, locking/versioning, backup/restore, least-privilege CI identity хэрэглэ. `sensitive = true` нь CLI display-г багасгахаас state доторх value-г шифрлэхгүй.

> 🔑 Terraform зөвхөн өөрийн state/config-д удирдагдсан resource-ийг reconcile хийнэ; account дахь бүх “илүү” resource-ийг автоматаар устгахгүй. Provider side effect, eventual consistency, replacement, external drift-ээс шалтгаалан declarative apply ч үргэлж safe/idempotent биш. Plan-ийг account/workspace/region/resource address-аар шалгана.

`terraform destroy`-ийн өмнө зөв account, workspace, state backend, plan, resource owner, data/backup/retention-ийг хоёр дахин шалга. Production-д protected approvalгүйгээр бүү ажиллуул; `-auto-approve`/broad `-target`-ийг routine shortcut болгохгүй.

---

## 5. Declarative vs Imperative

IaC хоёр хандлагатай:

- **Declarative (тунхаглалт)** — "юу хүсч байгаа" (эцсийн байдал). Terraform, Kubernetes. *"3 сервер байх ёстой."*
- **Imperative (тушаалт)** — "яаж хийх" (алхмууд). Скрипт. *"Сервер үүсгэ, дараа нь өөр сервер үүсгэ, дараа нь гурав дахийг..."*

> Declarative хэрэгсэл desired state ба dependency plan гаргахад тустай. Дахин apply хийхэд convergence зорьдог ч provider/API side effect, drift, non-deterministic data source, replacement-ээс шалтгаалан “дахин ажиллуулах үргэлж аюулгүй” биш.

---

## 6. IaC ба DevOps/CI-CD

IaC нь DevOps (full-stack Module 10)-ийн чухал хэсэг:

```
Код (апп)        → Git → CI/CD → deploy
Код (дэд бүтэц)   → Git → CI/CD → үүсгэх (IaC)
```

> 🔑 CI нь format/validate/security policy хийж, **untrusted PR дээр plan** үүсгэн review-д өгнө. Production `apply`-г protected branch/environment, reviewed saved plan, manual approval, short-lived OIDC/workload identity, least privilege, concurrency lock-аар ажиллуул. Fork/PR code-д production credential өгөхгүй, plan/state artifact-ийн sensitive data-г хамгаална. “Commit бүр автоматаар apply” нь аюулгүй default биш.

---

## 7. Бусад IaC хэрэгслүүд (товч)

- **Terraform/OpenTofu** — олон provider plugin-тэй declarative IaC.
- **AWS CloudFormation** — зөвхөн AWS.
- **Ansible** — тохиргоо удирдах (configuration management).
- **Pulumi** — програмчлалын хэлээр (Python, TS) IaC.

> Нэг workflow/language олон provider-тэй ажиллах нь tooling lock-in-ийг багасгаж болох ч `aws_instance`, VPC, managed DB зэрэг resource/schema/semantics provider-specific хэвээр. Terraform өөрөө cloud vendor lock-in-ийг арилгахгүй.

---

## 📝 Дүгнэлт

- Дэд бүтцийг **гараар** удирдах нь давтагдашгүй, баримтгүй, алдаатай, удаан.
- **IaC (Infrastructure as Code)** — дэд бүтцийг **кодоор** тодорхойлж удирдах.
- Давуу: давтагдах, баримтжуулагдсан, хувилбар хяналт (Git), хурдан, багт, буцаах.
- **Terraform** — өргөн хэрэглэгддэг declarative IaC хэрэгслийн нэг.
- `terraform plan` (review) → approved `apply`; `destroy` бол бүх managed target-д destructive бөгөөд тусгай хамгаалалттай.
- **Declarative** (юу хүсэх) vs **imperative** (яаж хийх). Declarative давамгай (Kubernetes, React-тэй ижил).
- IaC нь DevOps/CI-CD-ийн хэсэг (дэд бүтэц ч кодоор, GitOps).

---

## ✅ Өөрийгөө шалгах

1. Дэд бүтцийг гараар удирдах ямар асуудалтай вэ?
2. IaC гэж юу вэ? Гол давуу тал нь?
3. Terraform гэж юу вэ? `plan`, `apply`, `destroy` юу хийдэг вэ?
4. Declarative ба imperative-ийн ялгааг тайлбарла.
5. IaC нь full-stack курсын ямар ойлголтуудтай холбоотой вэ (Git, Compose, Kubernetes)?
6. Яагаад declarative хандлага давамгайлдаг вэ?

---

## 🎉 Модуль 07 дууслаа!

Чи одоо:
- ✅ Гол cloud provider-ууд (AWS/Azure/GCP), region/AZ
- ✅ Cloud сервисүүд (compute, storage, DB, network)
- ✅ Serverless, FaaS (Lambda)
- ✅ Infrastructure as Code (Terraform)

Cloud-ийн практик талыг үзлээ. Сүүлийн модульд аюулгүй байдал, гүйцэтгэл, шалгалтын бэлтгэлийг үзнэ.

---

➡️ Дараагийн модуль: [`../08-security-performance-review/README.md`](../08-security-performance-review/README.md)
