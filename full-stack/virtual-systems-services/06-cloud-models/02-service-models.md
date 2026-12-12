# 02 — IaaS, PaaS, SaaS (сервисийн загвар)

> Cloud-ийн хамгийн чухал ойлголт. Cloud үйлчилгээ нь "хэр их хариуцлага хэрэглэгчид үлдэх"-ээр 3 загварт хуваагдана. Шалгалтад **хамгийн их** асуудаг сэдэв.

## 🎯 Зорилго

- IaaS, PaaS, SaaS-ийг гүн ойлгох
- Тус бүрийн хариуцлагын хуваарь
- Аль нь хэзээ тохирох

---

## 1. Гол санаа — хариуцлагын түвшин

Cloud сервисийн 3 загвар нь "**хэр их зүйлийг provider хариуцах vs хэрэглэгч хариуцах**"-аар ялгаатай:

```
IaaS → бага provider хариуцна (хэрэглэгч их хяналт)
PaaS → дунд
SaaS → их provider хариуцна (хэрэглэгч бага хяналт)
```

> 🍕 **Алдартай зүйрлэл — "Pizza as a Service":**
> - **On-premise:** гэртээ бүх орцоор пицца хийх (бүгдийг өөрөө).
> - **IaaS:** бэлэн зуурсан гурил авах (зарим нь бэлэн, өөрөө жигнэх).
> - **PaaS:** хүргэлтийн пицца захиалах (бэлэн, гэртээ идэх).
> - **SaaS:** ресторанд очиж идэх (бүгд бэлэн).
> Хэр их өөрөө хийх vs бэлэн авах гэдгээр ялгаатай.

---

## 2. IaaS — Infrastructure as a Service

**IaaS** нь хамгийн доод түвшний **дэд бүтцийг** (виртуал сервер, хадгалалт, сүлжээ) түрээслүүлнэ. Хэрэглэгч үүн дээр OS, программ, бүгдийг өөрөө суулгаж удирдана.

**Provider хариуцна:** физик hardware, виртуалчлал, сүлжээ, хадгалалт.
**Хэрэглэгч хариуцна:** OS, программ, өгөгдөл, тохиргоо.

**Жишээ:**
- AWS EC2 (виртуал сервер).
- Google Compute Engine.
- Azure Virtual Machines.

> 🔑 IaaS = "виртуал сервер түрээслэх". Чи VM авч, дээр нь юу ч суулгана. Хамгийн их **уян хатан, хяналттай**, гэхдээ хамгийн их ажил (OS, аюулгүй байдал өөрөө). Module 00-03-ийн "сервер" түрээслэх нь IaaS.

---

## 3. PaaS — Platform as a Service

**PaaS** нь аппликейшн **хөгжүүлэх, ажиллуулах платформ** өгнө. Хэрэглэгч зөвхөн **код**-оо байршуулна — OS, сервер, масштаблалтыг provider хариуцна.

**Provider хариуцна:** hardware, виртуалчлал, OS, runtime, масштаблалт.
**Хэрэглэгч хариуцна:** зөвхөн код ба өгөгдөл.

**Жишээ:**
- Heroku, Render, Vercel (full-stack курсын Module 10-07!).
- Google App Engine.
- AWS Elastic Beanstalk.

> 🔑 PaaS = "код байршуулахад л болно". Сервер удирдахгүй — зүгээр кодоо push хийнэ, платформ ажиллуулна. Full-stack курсын Module 10-07-д Render/Vercel дээр deploy хийсэн нь **PaaS** жишээ! Хурдан, амар, гэхдээ хяналт бага.

---

## 4. SaaS — Software as a Service

**SaaS** нь бэлэн **программ хангамжийг** интернэтээр ашиглуулна. Хэрэглэгч зүгээр л ашиглана — юу ч суулгах, удирдах шаардлагагүй.

**Provider хариуцна:** бараг бүгд (hardware-аас программ хүртэл).
**Хэрэглэгч хариуцна:** зөвхөн өөрийн өгөгдөл, тохиргоо.

**Жишээ:**
- Gmail, Google Docs.
- Microsoft 365, Slack.
- Dropbox, Zoom, Netflix.

> 🔑 SaaS = "бэлэн программ ашиглах". Browser-ээр нээгээд ашиглана — суулгах, шинэчлэх, серверийн талаар санаа зовохгүй. Хамгийн **амар**, гэхдээ хамгийн **бага хяналт** (provider-ийн боломжоор хязгаарлагдсан).

---

## 5. Хариуцлагын харьцуулалт (чухал диаграм!)

```
                On-prem   IaaS    PaaS    SaaS
Аппликейшн      [Чи]     [Чи]    [Чи]    [Provider]
Өгөгдөл         [Чи]     [Чи]    [Чи]    [Чи]
Runtime         [Чи]     [Чи]    [Provider][Provider]
OS              [Чи]     [Чи]    [Provider][Provider]
Виртуалчлал     [Чи]     [Provider][Provider][Provider]
Сервер          [Чи]     [Provider][Provider][Provider]
Хадгалалт       [Чи]     [Provider][Provider][Provider]
Сүлжээ          [Чи]     [Provider][Provider][Provider]

← их хяналт/ажил                бага хяналт/ажил →
```

> 🔑 Диаграм нь анхны layer map. Бодит service contract-оор IAM/configuration, data protection/key/retention, application dependency, incident/restore acceptance customer-д үлдэнэ. SaaS сонгосон нь data/access хариуцлагагүй болсон гэсэн үг биш.

---

## 6. Аль нь хэзээ?

| Загвар | Хэзээ | Жишээ хэрэглэгч |
|--------|-------|------------------|
| **IaaS** | Бүрэн хяналт, тусгай тохиргоо хэрэгтэй | Системийн админ, тусгай дэд бүтэц |
| **PaaS** | Зөвхөн код дээр төвлөрөх, хурдан deploy | Хөгжүүлэгч (full-stack!) |
| **SaaS** | Бэлэн шийдэл ашиглах | Эцсийн хэрэглэгч, бизнес |

**Жишээ — full-stack апп deploy:**
- **IaaS:** AWS EC2 VM авч, Node, DB, бүгдийг өөрөө суулгах (их хяналт, их ажил).
- **PaaS:** Render-д кодоо push хийх (хурдан, амар — Module 10-07).
- **SaaS:** өөр (бэлэн апп ашиглах, deploy биш).

> 🔑 Хөгжүүлэгчид (чи) ихэвчлэн **PaaS** (хурдан) эсвэл **IaaS** (хяналт) ашиглана. SaaS бол эцсийн хэрэглэгчид (Gmail ашиглах гэх мэт).

---

## 7. Бусад "as a Service" (товч)

Сүүлийн үед олон "XaaS" гарсан:
- **FaaS** (Function as a Service) — serverless функц (Module 07-03).
- **DBaaS** (Database as a Service) — cloud DB (MongoDB Atlas — full-stack Module 05!).
- **CaaS** (Containers as a Service) — контейнер платформ.

> Full-stack курсын Module 05-д MongoDB Atlas ашигласан нь **DBaaS** — cloud дээрх бэлэн DB үйлчилгээ. Эдгээр нь IaaS/PaaS/SaaS-ийн тусгай хувилбарууд.

---

## 📝 Дүгнэлт

- Cloud сервис 3 загвар — **хариуцлагын түвшин**-ээр ялгаатай (provider vs хэрэглэгч).
- **IaaS** — дэд бүтэц (виртуал сервер). Их хяналт, их ажил. Жнь: AWS EC2.
- **PaaS** — платформ (зөвхөн код байршуулна). Дунд. Жнь: Render, Heroku, Vercel.
- **SaaS** — бэлэн программ. Бага ажил, бага хяналт. Жнь: Gmail, Slack.
- Дээшээ (SaaS) → provider илүү хариуцна; доошоо (IaaS) → чи илүү хариуцна.
- Хөгжүүлэгч: PaaS (хурдан) эсвэл IaaS (хяналт). FaaS, DBaaS зэрэг тусгай хувилбарууд.

---

## ✅ Өөрийгөө шалгах

1. IaaS, PaaS, SaaS-ийг "Pizza as a Service" зүйрлэлээр тайлбарла.
2. Гурвыг **хариуцлагын түвшин**-ээр эрэмбэл (хэн илүү хариуцах).
3. Тус бүрийн 2 жишээ нэрлэ.
4. Render дээр deploy хийх нь аль загвар вэ? (full-stack Module 10-07)
5. MongoDB Atlas аль загвар вэ? (full-stack Module 05)
6. Дараахыг ангилл: Gmail, AWS EC2, Heroku, Slack, Azure VM.

---

**Нэмэлт тайлбар, 2026-11-12:** [NIST SP800-145](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-145.pdf) ба [AWS shared responsibility](https://aws.amazon.com/compliance/shared-responsibility-model/)-ийн холбогдох хэсгийг нээж model-ийг automatic security/price баталгаа гэж үзэхгүйгээр тулгав. [05-ын responsibility/cost lab](./05-responsibility-cost-lab.md)-д нэг workload-ийн owner/нэгжтэй тооцоог шалгана.

➡️ Дараагийн хичээл: [`03-deployment-models.md`](./03-deployment-models.md)
