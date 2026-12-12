# Cloud нэмэлт лабораториудын бие даасан шалгуур

2026-11-12. Багшийн fixture/static PASS нь суралцагчийн эзэмшил биш. Зөвхөн өөрийн тусгаарласан орчинд өөрчилсөн кейсээр батална. Үндсэн service/data, бусдын cluster/account-д хүрэхгүй.

## CLOUD-01-05

[05 — Тусгаар VM-ийн snapshot, restore ба clone-ийг шалгах](01-virtualization-basics/05-isolated-snapshot-lab.md) · [Суулт](SESSIONS.md#cloud-01-05)

Snapshot/clone-ийн state ба хамаарах disk chain, guest шалгалт, гадаад өгөгдлийн хязгаар; model PASS-г VM runtime гэж нэрлэхгүй.

Өөрийн command/config/version, expected/actual/raw output, авсан тусламж, шинэ кейс, restore/cleanup ба ажиллуулаагүй хүрээг хадгал. Уншсан, copied fixture эсвэл ганц aggregate тоогоор тэнцүүлэхгүй.

## CLOUD-02-05

[05 — Хаяг, төхөөрөмжийн хүсэлт, migration-ийн тоон мөр](02-cpu-memory-io/05-page-device-migration-lab.md) · [Суулт](SESSIONS.md#cloud-02-05)

Offset ба permission, device request/VM exit, dirty-rate тооцоо ба convergence; тоон fixture-ийг actual live migration гэж нэрлэхгүй.

Өөрийн command/config/version, expected/actual/raw output, авсан тусламж, шинэ кейс, restore/cleanup ба ажиллуулаагүй хүрээг хадгал. Уншсан, copied fixture эсвэл ганц aggregate тоогоор тэнцүүлэхгүй.

## CLOUD-03-06

[06 — Контейнер солигдоход өгөгдөл үлдэх ба нөөцөөс сэргээх](03-containers-docker/06-persistence-recovery-lab.md) · [Суулт](SESSIONS.md#cloud-03-06)

PG18 data mount зөв, recreate дараах хадгалалт, source-оос тусдаа шинэ restore target, ordered content/constraints; config PASS нь Docker runtime биш.

Өөрийн command/config/version, expected/actual/raw output, авсан тусламж, шинэ кейс, restore/cleanup ба ажиллуулаагүй хүрээг хадгал. Уншсан, copied fixture эсвэл ганц aggregate тоогоор тэнцүүлэхгүй.

## CLOUD-04-05

[05 — Нэг namespace-д probe, алдаа, rollout-ийг шалгах](04-orchestration-kubernetes/05-namespace-fault-rollout-lab.md) · [Суулт](SESSIONS.md#cloud-04-05)

Зөв context/namespace, rollout/probe/service fault ялгалт, restore/cleanup; offline YAML/kustomize нь API admission/scheduling/runtime биш.

Өөрийн command/config/version, expected/actual/raw output, авсан тусламж, шинэ кейс, restore/cleanup ба ажиллуулаагүй хүрээг хадгал. Уншсан, copied fixture эсвэл ганц aggregate тоогоор тэнцүүлэхгүй.

## CLOUD-05-05

[05 — Хүсэлтийн зам ба хадгалалтын contract-ийг шалгах](05-network-storage-virt/05-network-storage-contract-lab.md) · [Суулт](SESSIONS.md#cloud-05-05)

OS name lookup-г заавал DNS packet гэж үзэхгүй; route/NAT/filter/listener-ийн нотолгоо тусдаа; storage API/failure contract ба сонголтын учир ил.

Өөрийн command/config/version, expected/actual/raw output, авсан тусламж, шинэ кейс, restore/cleanup ба ажиллуулаагүй хүрээг хадгал. Уншсан, copied fixture эсвэл ганц aggregate тоогоор тэнцүүлэхгүй.

## CLOUD-06-05

[05 — Нэг workload-ийн хариуцлага ба нэгжтэй зардал](06-cloud-models/05-responsibility-cost-lab.md) · [Суулт](SESSIONS.md#cloud-06-05)

Зардлын мөр бүр rate/unit/usage ба assumption-тай, omitted costs ил; зохиомол rates-ийг одоогийн үнэ гэж хэлэхгүй; responsibility matrix contract-тай нийцнэ.

Өөрийн command/config/version, expected/actual/raw output, авсан тусламж, шинэ кейс, restore/cleanup ба ажиллуулаагүй хүрээг хадгал. Уншсан, copied fixture эсвэл ганц aggregate тоогоор тэнцүүлэхгүй.

## CLOUD-07-05

[05 — Давхар event, durable effect ба IaC state review](07-cloud-practice/05-durable-event-iac-lab.md) · [Суулт](SESSIONS.md#cloud-07-05)

Persistent key scope/payload conflict, effect+receipt нэг transaction, шинэ process replay ба restore; Terraform model/static-г CLI/cloud runtime гэж нэрлэхгүй.

Өөрийн command/config/version, expected/actual/raw output, авсан тусламж, шинэ кейс, restore/cleanup ба ажиллуулаагүй хүрээг хадгал. Уншсан, copied fixture эсвэл ганц aggregate тоогоор тэнцүүлэхгүй.

## CLOUD-08-05

[05 — Эрх, ачаалал, сэргээх ажиллагааны dossier](08-security-performance-review/05-security-load-recovery-dossier.md) · [Суулт](SESSIONS.md#cloud-08-05)

Алдааны latency бодитоор хэмжигдсэн, errors тусдаа; read-only load-ийн хил ил, RPO/RTO ба source/restore content тулгалт, permission/secret negative кейс; production SLO амлахгүй.

Өөрийн command/config/version, expected/actual/raw output, авсан тусламж, шинэ кейс, restore/cleanup ба ажиллуулаагүй хүрээг хадгал. Уншсан, copied fixture эсвэл ганц aggregate тоогоор тэнцүүлэхгүй.
