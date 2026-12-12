# 04 — Cloud-ийн эдийн засаг, pricing

> Cloud-ийн санхүүгийн тал. Яагаад cloud зардал хэмнэдэг (эсвэл хэмнэдэггүй) вэ? Pricing загвар, зардлыг хэрхэн удирдах вэ?

## 🎯 Зорилго

- CapEx vs OpEx (гүнзгий)
- Cloud pricing загварууд
- Зардал удирдах зарчим

---

## 1. CapEx vs OpEx (сэргээлт + гүнзгий)

Module 00-03-д товч үзсэн. CapEx/OpEx нь санхүүгийн **хандлага**, deployment model-тэй нэг нэгээрээ тэнцэх ангилал биш:

- **CapEx:** урт хугацааны хөрөнгө авах урьдчилсан зардал, жнь: сервер.
- **OpEx:** ажиллуулах зардал, жнь: ажилтан/цахилгаан/support/subscription/usage bill.

```
On-premise (CapEx):
  Эхэнд: $$$$ (сервер худалдаж авах, том нэг удаагийн)
  Дараа: засвар, цахилгаан

Cloud (ихэвчлэн OpEx):
  Usage/subscription bill; upfront commitment/dedicated hardware ч байж болно
```

> 🔑 Cloud hardware CapEx-ийг usage/subscription OpEx болгох боломжтой. On-premise мөн тасралтгүй OpEx-тэй; cloud мөн commitment, minimum, egress, support зардалтай. Эрсдэл “бага” эсэхийг cash flow, lock-in, outage, unit economics, total cost of ownership-оор хэмж.

---

## 2. Cloud pricing загварууд

Cloud provider-ууд хэд хэдэн төлбөрийн загвар санал болгоно:

### Pay-as-you-go (ашигласан чинээгээ)
Хамгийн уян хатан — ашигласан нөөц (цаг, GB)-ийн төлөө л төлнө. Урьдчилсан амлалтгүй.

> Billing unit, minimum, stopped-resource/storage/IP charge нь service/provider/region/date-аас хамаарна; pricing calculator ба bill export-оор батал.

### Reserved instances (урьдчилан захиалах)
Тодорхой хугацаа/usage-г амлаж on-demand үнээс өөр rate авах боломж. Нэр, хугацаа, discount, flexibility нь provider/product/date-аас хамаарна.

> Тогтвортой, урт хугацааны ачаалалд хямд. Гэхдээ уян хатан биш (амлалт).

### Spot instances (үлдэгдэл хүчин чадал)
Provider-ийн spare capacity-г хямд rate-аар авах боломжтой ч interruption notice/availability contract-аар instance буцаагдаж болно.

> Batch/test-д тохиромжтой. Production-д ч stateless/redundant, checkpoint/idempotent, multi-pool fallback, interruption handling-тай workload-д ашиглаж болно; single critical replica-д тохирохгүй.

### Savings plans
Тодорхой хэмжээний хэрэглээ амлаж хямдрал авах (reserved-ийн уян хатан хувилбар).

---

## 3. Cloud зардлын бүтэц

Cloud-д юуны төлөө төлдөг вэ?

- 🖥️ **Compute** — сервер (VM) ажилласан цаг, vCPU/RAM.
- 💾 **Storage** — хадгалсан өгөгдөл (GB/сар).
- 🌐 **Network** — өгөгдөл дамжуулалт (ялангуяа **гадагшаа** — egress).
- 🔧 **Services** — DB, load balancer, бусад үйлчилгээ.

> ⚠️ **Egress:** Internet, cross-region, cross-zone, CDN origin болон service-to-service transfer-ийн үнэ өөр. Ingress ч бүх тохиолдолд үнэгүй гэж бүү таа. Provider-ийн одоогийн pricing/architecture-аар traffic path бүрийг тооц.

---

## 4. Cloud үргэлж хямд биш!

> ⚠️ **Чухал ойлголт:** Cloud нь **үргэлж** хямд биш. Зарим тохиолдолд on-premise хямд байж болно.

- 📈 **Тогтвортой, том ачаалал** — owned эсвэл committed capacity full TCO-оор хямд байж болно; hardware refresh, staff, power/cooling, facility, support, financing, utilization, opportunity cost бүгдийг тооцно.
- 💸 **Удирдлагагүй** — хэрэглээг хянахгүй бол зардал өсдөг (мартагдсан VM, том storage).
- 🔄 **Vendor lock-in** — нэг provider-т хэт холбогдвол шилжихэд хэцүү/үнэтэй.

**Cloud хямд байх тохиолдол:**
- 🚀 Startup, хувьсамтгай ачаалал, хурдан өсөх.
- 📊 Урьдчилан таамаглах боломжгүй ачаалал.

> 🔑 Cloud нь "магадгүй хямд" — нөхцлөөс хамаарна (full-stack курсын "it depends"). Хэрэглээг ухаалаг удирдах нь чухал.

---

## 5. Зардал удирдах зарчим (FinOps)

Cloud зардлыг хянах, оновчтой болгох дадал (**FinOps**):

- 📊 **Хяналт** — зардлыг байнга хянах (cloud dashboard).
- 🏷️ **Tagging** — нөөцийг шошголж, аль баг/төсөл хэдэн төлснийг мэдэх.
- 🔌 **Ашиглагдахгүйг цэвэрлэх** — owner/tag, dependency, data retention, snapshot/backup/restore хэрэгцээг шалгасны дараа approved cleanup хийх.
- 📉 **Right-sizing** — хэт том нөөц авахгүй (хэрэгцээнд тааруулах).
- 💰 **Reserved/Spot** — тохирох загвар сонгох (тогтвортойд reserved, тасалдаж болохуйцад spot).
- 🤖 **Auto-scaling** — зөв min/max/metric-тэй бол excess capacity-г багасгаж болох ч scale-out ба node/log/network cost өсгөж болно. HPA Pod-ыг scale хийхээс node capacity/billing-г өөрөө заавал scale хийхгүй.

- 🚨 **Guardrail** — budget/anomaly alert, quota/service-control policy; budget alert дангаараа resource-ийг автоматаар зогсоохгүй.
- 📐 **Unit economics** — request/customer/transaction тутмын cost, SLO ба business value-г owner/team-аар хариуцуулж хэмж.

> FinOps нь зөвхөн bill бууруулах биш — engineering, finance, product хамтран cloud-ийн business value, ownership, speed, quality, cost-ын trade-off-д хариуцлагатай шийдвэр гаргах operating practice.

---

## 6. Жишээ — full-stack апп зардал

Full-stack курсын апп-ийг cloud-д ажиллуулбал (Module 10-07):
- **Managed PaaS** — trial/free offer байж болох ч нөхцөл, sleep/limit, bandwidth/build/log charge өөрчлөгдөнө.
- **AWS (IaaS)** — EC2 (сервер) + RDS (DB) + S3 (зураг) — ашигласан чинээгээ.
- **Эхэндээ** бага usage-тай байж болох ч minimum, database, egress, observability, support зардал эхнээс гарч болно.

> Cloud жижиг capacity-аас хурдан эхлэх боломж өгч болно. “Бараг үнэгүй” гэж төсөвлөхгүй; pricing calculator, budget/alert, quota, load forecast, cost-per-user-ээр батал.

---

## 📝 Дүгнэлт

- **CapEx/OpEx** нь tendency: on-prem ба cloud аль аль нь хоёр төрлийн зардалтай байж болно.
- Pricing: **pay-as-you-go** (уян хатан), **reserved** (амлаж хямдрах), **spot** (хямд, тасалдаж болох), savings plans.
- Зардал: compute, storage, **network (egress — гадагшаа татахад төлбөртэй)**, services.
- ⚠️ Cloud **үргэлж хямд биш** — тогтвортой том ачаалалд on-premise хямд байж болно. Удирдлага чухал.
- **FinOps** — зардал удирдах дадал: хяналт, tagging, сул нөөц унтраах, right-sizing, reserved/spot, auto-scaling.
- Cloud: жижиг capacity-аас эхлэх боломжтой; үнэ/offer/scale cost-ийг хэмжиж guardrail тавина.

---

## ✅ Өөрийгөө шалгах

1. CapEx ба OpEx-ийн ялгааг тайлбарла. Cloud аль руу шилжүүлдэг вэ?
2. Pay-as-you-go, reserved, spot instances гурвыг тайлбарла. Хэзээ алийг сонгох вэ?
3. Egress зардал гэж юу вэ? Яагаад анхаарах ёстой вэ?
4. Cloud яагаад үргэлж хямд биш вэ? (2 шалтгаан)
5. FinOps гэж юу вэ? Зардал удирдах 3 арга хэл.
6. Spot capacity-г production-д ашиглахын тулд ямар interruption-tolerant design хэрэгтэй вэ?

---

## 🎉 Модуль 06 дууслаа!

Чи одоо:
- ✅ Cloud-ийн 5 онцлог шинж (NIST)
- ✅ IaaS, PaaS, SaaS (сервисийн загвар) — шалгалтын гол сэдэв!
- ✅ Public, private, hybrid, community (байршуулалт)
- ✅ Cloud эдийн засаг (CapEx/OpEx, pricing, FinOps)

Дараагийн модульд cloud-ийн **практик тал** — бодит platform (AWS/Azure/GCP), serverless, IaC руу орно.

---

➡️ Дараагийн модуль: [`../07-cloud-practice/README.md`](../07-cloud-practice/README.md)
