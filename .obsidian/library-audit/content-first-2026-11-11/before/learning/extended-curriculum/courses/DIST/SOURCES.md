# DIST — эх сурвалжийн бүртгэл

[Төлөвлөгөө](PLAN.md) · [Нэгдсэн зам](../../README.md)

**2026-11-11-нд нээж шалгасан.** Доорх нь author/university эхүүд. Paper нээгдсэн нь өөрийн protocol зөв эсвэл lab ажилласан нотолгоо биш.

| Эх, яг хэсэг | Хэрэглэх нэгж | Шалгасан хүрээ, хязгаар |
| --- | --- | --- |
| [MIT 6.5840 schedule](https://pdos.csail.mit.edu/6.5840/schedule.html), RPC and Threads; Fault Tolerance: Raft; Consistency and Linearizability; Distributed Transactions; Verification | DIST-01–09 | Албан ёсны Spring2026 индекс нээгдсэн. Topic/lab-ийн хилд тулгасан; Go labs, бүх paper, live course access-ийг туршаагүй. |
| [Ongaro, Ousterhout: Raft extended paper](https://raft.github.io/raft.pdf), §2 replicated state machine, §5 leader election/log replication/safety | DIST-05–07 | 18 хуудаст author paper нээгдсэн. Жижиг trace-ийн механизмд тулгах эх; бүрэн implementation эсвэл formal proof хийсэн гэж үзэхгүй. |
| [Lamport: Time, Clocks, and the Ordering of Events](https://lamport.azurewebsites.net/pubs/time-clocks.pdf), The Partial Ordering, Logical Clocks | DIST-04 | 8 хуудаст author-hosted paper нээгдсэн. Event order ба physical time-ийн ялгаанд хэрэглэнэ; энэ удаа clock synchronization system ажиллуулаагүй. |

Номын зээлэлт, request ID, алдагдсан reply, тодорхой seed-тэй scheduler гэсэн жишээ нь энэ төлөвлөгөөний өөрийн зохиомол сургалтын нөхцөл. Raft-ийн safety санааг тайлбарлах нь бүхэл алгоритмыг өөрөө нотолсонтой адил биш. Хичээл бэлтгэхэд consistency-ийн нарийн тодорхойлолт болон сонгосон protocol/library-ийн API, durability нөхцөлийг дахин нээнэ.
