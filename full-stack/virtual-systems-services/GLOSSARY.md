# 📖 Нэр томьёоны тайлбар (Glossary)

Хичээлд тааралдах гол техник нэр томьёонуудын Монгол-Англи тайлбар. Шалгалтад чухал. Модуль ахих тусам нэмэгдэнэ.

---

## Виртуалчлал (Virtualization)

| Англи | Монгол / Тайлбар |
|-------|------------------|
| **Virtualization** | Физик нөөцийг abstraction хийж логик нөөц болгон тусгаарлах/нэгтгэн үзүүлэх технологи |
| **Virtual Machine (VM)** | Virtual hardware interface дээр guest OS ажиллуулах тусгаарлагдсан software environment |
| **Hypervisor** | Гипервизор — VM-үүдийг үүсгэж, удирддаг программ хангамж |
| **Host** | Хост — виртуалчлал ажиллаж буй физик компьютер |
| **Guest** | Зочин — хост дээр ажиллаж буй VM (доторх үйлдлийн систем) |
| **Type 1 hypervisor** | Bare-metal — hardware дээр шууд ажиллах гипервизор |
| **Type 2 hypervisor** | Hosted — үйлдлийн систем дээр ажиллах гипервизор |
| **Full virtualization** | Бүрэн виртуалчлал — guest OS өөрчлөхгүйгээр ажиллуулах |
| **Paravirtualization** | Para-виртуалчлал — guest OS-ийг өөрчилж хурдасгах |
| **Hardware-assisted** | CPU-ийн virtualization mode/control (Intel VT-x, AMD-V); full/PV аргатай хосолж болно |
| **Snapshot** | VM/disk-ийн тухайн үеийн state; backup-ийг орлохгүй |
| **Live migration** | VM state-ийг богино switchover pause-тай өөр host руу зөөж downtime багасгах |

---

## Контейнер (Containers)

| Англи | Монгол / Тайлбар |
|-------|------------------|
| **Container** | Image-аас үүссэн process/filesystem/network isolation-тай running/stopped instance |
| **Docker** | OCI container image/container workflow-ийн өргөн хэрэглэгддэг хэрэгслийн нэг |
| **Image** | Immutable filesystem layers ба runtime metadata-гийн загвар; host kernel/runtime secret агуулахгүй |
| **Namespace** | Linux namespace — процессыг тусгаарлах механизм |
| **cgroups** | Control groups — нөөц (CPU/санах ой) хязгаарлах механизм |
| **Dockerfile** | Image бүтээх заавар файл |
| **Container registry** | Image хадгалах сан (жнь: Docker Hub) |
| **Orchestration** | Олон контейнерийг автоматаар удирдах |
| **Kubernetes (K8s)** | Өргөн хэрэглэгддэг open-source container orchestrator |
| **Pod** | Kubernetes-ийн scheduling/deployment-ийн хамгийн жижиг нэгж (1+ container, shared context) |

---

## Cloud computing

| Англи | Монгол / Тайлбар |
|-------|------------------|
| **Cloud computing** | On-demand self-service, pooled, elastic, measured computing service model |
| **IaaS** | Infrastructure as a Service — дэд бүтэц түрээслэх (VM, сүлжээ) |
| **PaaS** | Platform as a Service — хөгжүүлэлтийн платформ |
| **SaaS** | Software as a Service — бэлэн программ (жнь: Gmail) |
| **FaaS** | Function as a Service — serverless функц |
| **Public cloud** | Нийтийн cloud (AWS, Azure — олон нийтэд) |
| **Private cloud** | Хувийн cloud (зөвхөн нэг байгууллагад) |
| **Hybrid cloud** | Эрлийз — public + private хослол |
| **Serverless** | Server provisioning/OS ажиллагааг provider abstraction хийсэн managed execution; workload responsibility customer-д хэвээр |
| **IaC** | Infrastructure as Code — дэд бүтцийг кодоор удирдах |
| **CapEx / OpEx** | Хөрөнгийн зардал / Үйл ажиллагааны зардал |
| **Multi-tenancy** | Олон үйлчлүүлэгч нэг нөөцийг хуваах |

---

## Сүлжээ ба хадгалалт

| Англи | Монгол / Тайлбар |
|-------|------------------|
| **VLAN** | Виртуал LAN — нэг физик сүлжээг логикоор хуваах |
| **Virtual switch** | Виртуал сүлжээний шилжүүлэгч (VM-үүдийг холбох) |
| **SDN** | Software-Defined Networking — сүлжээг программаар удирдах |
| **Block storage** | Блок хадгалалт (диск шиг, жнь: AWS EBS) |
| **File storage** | Файл хадгалалт (файлын систем, жнь: NAS) |
| **Object storage** | Объект хадгалалт (жнь: AWS S3) |
| **SAN** | Storage Area Network — block-storage access өгдөг тусгай сүлжээ; хурд implementation/workload-оос хамаарна |
| **NAS** | Network Attached Storage — сүлжээний файл хадгалалт |

---

## Аюулгүй байдал, гүйцэтгэл

| Англи | Монгол / Тайлбар |
|-------|------------------|
| **Isolation** | Тусгаарлалт — VM/контейнер хоорондын хамгаалалт |
| **Shared responsibility** | Хуваалцсан хариуцлага (cloud provider vs хэрэглэгч) |
| **High availability (HA)** | Тодорхой SLO-д usable байх магадлалыг өсгөх architecture/operations |
| **Scalability** | Масштаблах чадвар |
| **Elasticity** | Нөөцийг demand-д хурдан тэлэх/хумих capability; autoscaling policy/config тусдаа |
| **VM escape** | VM-ээс хост руу "оргох" халдлага (аюул) |
| **SLA** | Measurement, exclusion, eligibility, remedy заасан үйлчилгээний гэрээ |
