# ARCH — эх сурвалжийн бүртгэл

[Төлөвлөгөө](PLAN.md) · [Нэгдсэн зам](../../README.md)

**2026-11-11-нд вебээр нээсэн.** Эдгээр нь architecture-ийн шалгуур, хэмжилтийн эх; манай хувийн номын сангийн хүчин чадал/өртөг/production ажиллагааг хэмжсэн нотолгоо биш.

| Эх, яг хэсэг | Нэгж ба зориулалт | Шалгасан хүрээ, хязгаар |
| --- | --- | --- |
| [Google SRE: Service Level Objectives](https://sre.google/sre-book/service-level-objectives/), Indicators, Collecting Indicators | ARCH-01–02,07: хэрэглэгчийн үр дүнг хэмжих үзүүлэлт ба зорилт | Бүлэг нээгдсэн; хэрэглэгч талын асуудлыг server metrics дангаар барьж чадахгүйг тайлбарлах хүрээ сонгов. Google-ийн бодит scale-г манай төсөлтэй адилтгахгүй. |
| [Google SRE: Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/), The Four Golden Signals, Worrying About Your Tail | ARCH-07,09: latency/traffic/errors/saturation, хэмжилтийн window | Бүлэг нээгдсэн. Monitoring system суулгаагүй, live alert туршаагүй; хэмжүүр байгаа нь бүх failure-г барина гэж үзэхгүй. |
| [AWS Well-Architected: The pillars of the framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/the-pillars-of-the-framework.html), six pillars | ARCH-01,08,10: reliability/security/performance/cost/operations/sustainability-гаар сонголт харьцуулах | Албан ёсны overview нээгдсэн. Provider-neutral шийдвэрийн асуултаар хэрэглэнэ; AWS account, paid resource, одоогийн үнэ баталсан гэсэн үг биш. |

Өөрчилсөн сургалтын кейс: хувийн локал номын сангаас зохиомол жижиг веб үйлчилгээ рүү шилжих хоёр workload. Тоо, cost variable, acceptance болон failure scenario нь суралцах зорилготой assumption байна. Хичээл бэлтгэхэд сонгосон DB/cache/queue-ийн бодит consistency/durability/API ба архитектурын холбогдох primary paper-ийг нэмж нээнэ.
