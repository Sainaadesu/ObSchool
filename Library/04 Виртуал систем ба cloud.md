---
cssclasses:
  - library-shelf
---
# Виртуал систем ба cloud

[[AI Course Library|← Номын сан]] · [[full-stack/virtual-systems-services/README|Курсийн танилцуулга]] · [[full-stack/virtual-systems-services/ROADMAP|Эхийн дараалал]] · [[full-stack/virtual-systems-services/GLOSSARY|Нэр томьёо]]

Виртуал систем ба сервисийн тусдаа цуглуулга. VM, CPU/санах ой/I/O, container, Kubernetes, cloud болон шалгалтын бэлтгэл. Модулийн дугаар нь энэ цуглуулгын дотоод дугаар.

## Номоо сонгох

- [[Library/04 Виртуал систем ба cloud#00-introduction|Модуль 00 — Танилцуулга ба суурь ойлголт]]
- [[Library/04 Виртуал систем ба cloud#01-virtualization-basics|Модуль 01 — Виртуалчлалын үндэс]]
- [[Library/04 Виртуал систем ба cloud#02-cpu-memory-io|Модуль 02 — CPU, санах ой, I/O виртуалчлал]]
- [[Library/04 Виртуал систем ба cloud#03-containers-docker|Модуль 03 — Контейнер ба Docker]]
- [[Library/04 Виртуал систем ба cloud#04-orchestration-kubernetes|Модуль 04 — Container orchestration (Kubernetes)]]
- [[Library/04 Виртуал систем ба cloud#05-network-storage-virt|Модуль 05 — Сүлжээ ба хадгалалтын виртуалчлал]]
- [[Library/04 Виртуал систем ба cloud#06-cloud-models|Модуль 06 — Үүлэн тооцооллын загвар]]
- [[Library/04 Виртуал систем ба cloud#07-cloud-practice|Модуль 07 — Cloud практик]]
- [[Library/04 Виртуал систем ба cloud#08-security-performance-review|Модуль 08 — Аюулгүй байдал, гүйцэтгэл, шалгалт]]

## 00-introduction

[[full-stack/virtual-systems-services/00-introduction/README|Модуль 00 — Танилцуулга ба суурь ойлголт · танилцуулга]]

- [[full-stack/virtual-systems-services/00-introduction/01-what-is-virtualization|01 — Виртуалчлал гэж юу вэ, түүх, яагаад]]
- [[full-stack/virtual-systems-services/00-introduction/02-computing-resources|02 — Тооцоолох нөөц (CPU, санах ой, хадгалалт, сүлжээ)]]
- [[full-stack/virtual-systems-services/00-introduction/03-why-cloud|03 — Уламжлалт сервер vs Cloud]]

## 01-virtualization-basics

[[full-stack/virtual-systems-services/01-virtualization-basics/README|Модуль 01 — Виртуалчлалын үндэс · танилцуулга]]

- [[full-stack/virtual-systems-services/01-virtualization-basics/01-vm-and-hypervisor|01 — Виртуал машин ба Hypervisor]]
- [[full-stack/virtual-systems-services/01-virtualization-basics/02-hypervisor-types|02 — Hypervisor-ийн төрлүүд (Type 1 vs Type 2)]]
- [[full-stack/virtual-systems-services/01-virtualization-basics/03-virtualization-types|03 — Виртуалчлалын төрлүүд (full, para, hardware-assisted)]]
- [[full-stack/virtual-systems-services/01-virtualization-basics/04-vm-lifecycle|04 — VM-ийн амьдралын мөчлөг (snapshot, clone)]]
- [[full-stack/virtual-systems-services/01-virtualization-basics/05-isolated-snapshot-lab|05 — Тусгаар VM-ийн snapshot, restore ба clone-ийг шалгах]]


## 02-cpu-memory-io

[[full-stack/virtual-systems-services/02-cpu-memory-io/README|Модуль 02 — CPU, санах ой, I/O виртуалчлал · танилцуулга]]

- [[full-stack/virtual-systems-services/02-cpu-memory-io/01-cpu-virtualization|01 — CPU виртуалчлал, protection rings]]
- [[full-stack/virtual-systems-services/02-cpu-memory-io/02-memory-virtualization|02 — Санах ойн виртуалчлал]]
- [[full-stack/virtual-systems-services/02-cpu-memory-io/03-io-virtualization|03 — I/O виртуалчлал]]
- [[full-stack/virtual-systems-services/02-cpu-memory-io/04-live-migration|04 — Live migration, нөөцийн удирдлага]]
- [[full-stack/virtual-systems-services/02-cpu-memory-io/05-page-device-migration-lab|05 — Хаяг, төхөөрөмжийн хүсэлт, migration-ийн тоон мөр]]


## 03-containers-docker

[[full-stack/virtual-systems-services/03-containers-docker/README|Модуль 03 — Контейнер ба Docker · танилцуулга]]

- [[full-stack/virtual-systems-services/03-containers-docker/01-containers-vs-vm|01 — Контейнер гэж юу вэ, VM-ээс ялгаа]]
- [[full-stack/virtual-systems-services/03-containers-docker/02-namespaces-cgroups|02 — Linux namespaces ба cgroups]]
- [[full-stack/virtual-systems-services/03-containers-docker/03-docker-basics|03 — Docker: image, container, командууд]]
- [[full-stack/virtual-systems-services/03-containers-docker/04-dockerfile-images|04 — Dockerfile, image бүтээх, Docker Hub]]
- [[full-stack/virtual-systems-services/03-containers-docker/05-docker-compose|05 — Docker Compose, олон контейнер]]
- [[full-stack/virtual-systems-services/03-containers-docker/06-persistence-recovery-lab|06 — Контейнер солигдоход өгөгдөл үлдэх ба нөөцөөс сэргээх]]


## 04-orchestration-kubernetes

[[full-stack/virtual-systems-services/04-orchestration-kubernetes/README|Модуль 04 — Container orchestration (Kubernetes) · танилцуулга]]

- [[full-stack/virtual-systems-services/04-orchestration-kubernetes/01-why-orchestration|01 — Яагаад orchestration хэрэгтэй вэ]]
- [[full-stack/virtual-systems-services/04-orchestration-kubernetes/02-kubernetes-architecture|02 — Kubernetes архитектур]]
- [[full-stack/virtual-systems-services/04-orchestration-kubernetes/03-pods-services-deployments|03 — Pod, Service, Deployment]]
- [[full-stack/virtual-systems-services/04-orchestration-kubernetes/04-scaling-config|04 — Scaling, ConfigMap, Secret, volume]]
- [[full-stack/virtual-systems-services/04-orchestration-kubernetes/05-namespace-fault-rollout-lab|05 — Нэг namespace-д probe, алдаа, rollout-ийг шалгах]]


## 05-network-storage-virt

[[full-stack/virtual-systems-services/05-network-storage-virt/README|Модуль 05 — Сүлжээ ба хадгалалтын виртуалчлал · танилцуулга]]

- [[full-stack/virtual-systems-services/05-network-storage-virt/01-network-virtualization|01 — Сүлжээний виртуалчлал, VLAN, virtual switch]]
- [[full-stack/virtual-systems-services/05-network-storage-virt/02-sdn|02 — Software-Defined Networking (SDN)]]
- [[full-stack/virtual-systems-services/05-network-storage-virt/03-storage-virtualization|03 — Хадгалалтын виртуалчлал (block/file/object)]]
- [[full-stack/virtual-systems-services/05-network-storage-virt/04-san-nas|04 — SAN, NAS, cloud storage]]
- [[full-stack/virtual-systems-services/05-network-storage-virt/05-network-storage-contract-lab|05 — Хүсэлтийн зам ба хадгалалтын contract-ийг шалгах]]


## 06-cloud-models

[[full-stack/virtual-systems-services/06-cloud-models/README|Модуль 06 — Үүлэн тооцооллын загвар · танилцуулга]]

- [[full-stack/virtual-systems-services/06-cloud-models/01-what-is-cloud|01 — Cloud гэж юу вэ, онцлог шинжүүд]]
- [[full-stack/virtual-systems-services/06-cloud-models/02-service-models|02 — IaaS, PaaS, SaaS (сервисийн загвар)]]
- [[full-stack/virtual-systems-services/06-cloud-models/03-deployment-models|03 — Public, private, hybrid, community (байршуулалтын загвар)]]
- [[full-stack/virtual-systems-services/06-cloud-models/04-cloud-economics|04 — Cloud-ийн эдийн засаг, pricing]]
- [[full-stack/virtual-systems-services/06-cloud-models/05-responsibility-cost-lab|05 — Нэг workload-ийн хариуцлага ба нэгжтэй зардал]]


## 07-cloud-practice

[[full-stack/virtual-systems-services/07-cloud-practice/README|Модуль 07 — Cloud практик · танилцуулга]]

- [[full-stack/virtual-systems-services/07-cloud-practice/01-cloud-providers|01 — AWS, Azure, GCP — танилцуулга]]
- [[full-stack/virtual-systems-services/07-cloud-practice/02-compute-storage-services|02 — Compute, storage, DB сервисүүд]]
- [[full-stack/virtual-systems-services/07-cloud-practice/03-serverless|03 — Serverless, FaaS (AWS Lambda)]]
- [[full-stack/virtual-systems-services/07-cloud-practice/04-iac|04 — Infrastructure as Code (Terraform)]]
- [[full-stack/virtual-systems-services/07-cloud-practice/05-durable-event-iac-lab|05 — Давхар event, durable effect ба IaC state review]]


## 08-security-performance-review

[[full-stack/virtual-systems-services/08-security-performance-review/README|Модуль 08 — Аюулгүй байдал, гүйцэтгэл, шалгалт · танилцуулга]]

- [[full-stack/virtual-systems-services/08-security-performance-review/01-virtualization-security|01 — Виртуалчлалын аюулгүй байдал]]
- [[full-stack/virtual-systems-services/08-security-performance-review/02-cloud-security|02 — Cloud аюулгүй байдал, shared responsibility]]
- [[full-stack/virtual-systems-services/08-security-performance-review/03-performance-scalability|03 — Гүйцэтгэл, масштаб, availability]]
- [[full-stack/virtual-systems-services/08-security-performance-review/04-exam-prep|04 — Шалгалтын бэлтгэл: нэгтгэл, гол ойлголт]]
- [[full-stack/virtual-systems-services/08-security-performance-review/05-security-load-recovery-dossier|05 — Эрх, ачаалал, сэргээх ажиллагааны dossier]]

