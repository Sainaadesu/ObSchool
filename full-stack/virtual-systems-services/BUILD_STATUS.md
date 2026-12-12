# Cloud нэмэлт материалын бэлтгэл ба шалгалт

2026-11-12. Энэ нь материалын бүртгэл; learner PROGRESS биш. Бүхэл runtime/live cloud баталгаа гэж уншихгүй.

| Нэмэлт | Бэлтгэл ба нотолгооны хил |
| --- | --- |
| [CLOUD-01-05](01-virtualization-basics/05-isolated-snapshot-lab.md) | Snapshot/clone-ийн state ба хамаарах disk chain, guest шалгалт, гадаад өгөгдлийн хязгаар; model PASS-г VM runtime гэж нэрлэхгүй. |
| [CLOUD-02-05](02-cpu-memory-io/05-page-device-migration-lab.md) | Offset ба permission, device request/VM exit, dirty-rate тооцоо ба convergence; тоон fixture-ийг actual live migration гэж нэрлэхгүй. |
| [CLOUD-03-06](03-containers-docker/06-persistence-recovery-lab.md) | PG18 data mount зөв, recreate дараах хадгалалт, source-оос тусдаа шинэ restore target, ordered content/constraints; config PASS нь Docker runtime биш. |
| [CLOUD-04-05](04-orchestration-kubernetes/05-namespace-fault-rollout-lab.md) | Зөв context/namespace, rollout/probe/service fault ялгалт, restore/cleanup; offline YAML/kustomize нь API admission/scheduling/runtime биш. |
| [CLOUD-05-05](05-network-storage-virt/05-network-storage-contract-lab.md) | OS name lookup-г заавал DNS packet гэж үзэхгүй; route/NAT/filter/listener-ийн нотолгоо тусдаа; storage API/failure contract ба сонголтын учир ил. |
| [CLOUD-06-05](06-cloud-models/05-responsibility-cost-lab.md) | Зардлын мөр бүр rate/unit/usage ба assumption-тай, omitted costs ил; зохиомол rates-ийг одоогийн үнэ гэж хэлэхгүй; responsibility matrix contract-тай нийцнэ. |
| [CLOUD-07-05](07-cloud-practice/05-durable-event-iac-lab.md) | Persistent key scope/payload conflict, effect+receipt нэг transaction, шинэ process replay ба restore; Terraform model/static-г CLI/cloud runtime гэж нэрлэхгүй. |
| [CLOUD-08-05](08-security-performance-review/05-security-load-recovery-dossier.md) | Алдааны latency бодитоор хэмжигдсэн, errors тусдаа; read-only load-ийн хил ил, RPO/RTO ба source/restore content тулгалт, permission/secret negative кейс; production SLO амлахгүй. |

Долоон нэмэлтийн exact local fixture/static нотолгоо [cloud-remaining](../../learning/course-quality-review/implementation/cloud-remaining.md)-д; хөндлөн [review](../../learning/course-quality-review/implementation/cloud-review.md) дууссан, шийдээгүй олдворгүй. CLOUD03-ийн PostgreSQL18 mount/recreate/new-volume restore нь official source/static review-тэй, Docker daemon боломжгүй тул runtime pending. VM/K8s/Terraform/Linux/hosted cloud ажиллуулаагүйг тус тус ил үлдээнэ.

[Нийт аудит ба бодит явц](../../learning/course-quality-review/README.md) · [Суулт](SESSIONS.md) · [Шалгуур](CHECKPOINT.md)
