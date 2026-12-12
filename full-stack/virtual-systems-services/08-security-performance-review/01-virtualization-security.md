# 01 — Виртуалчлалын аюулгүй байдал

> Виртуалчлал шинэ боломжуудтай хамт шинэ аюулыг авчирдаг. Энэ хичээлд виртуалчлалын аюулгүй байдлын ойлголтыг үзнэ.

## 🎯 Зорилго

- Виртуалчлалын аюулгүй байдлын онцлог
- Isolation ба түүний эрсдэл
- VM/контейнерийн аюулгүй байдлын зөвлөмж

---

## 1. Виртуалчлалын аюулгүй байдлын хоёр тал

Виртуалчлал нь аюулгүй байдалд **давуу ба сул тал** хоёуланг авчирна:

**Давуу тал:**
- 🛡️ **Isolation** (тусгаарлалт, Module 01-01) — VM/контейнер хоорондоо тусгаарлагдсан. Нэг эвдэрвэл бусад нь хэвийн.
- 🧪 **Sandbox** — аюултай зүйлийг тусгаарлагдсан VM-д турших.
- 🔄 **Immutable rebuild/known-good backup** — compromise-ийн дараа trusted image/backup-аас сэргээж, credential rotate, root cause шалгах. Snapshot өөрөө compromised state/secret агуулж болох тул “цэвэр” гэж бүү таа.

**Сул тал:**
- 🎯 **Шинэ халдлагын гадаргуу** — hypervisor өөрөө халдлагын бай.
- 🔓 **Isolation эвдрэх эрсдэл** — VM escape (доор).
- 📈 **Нийлмэл байдал** — олон VM удирдах, тус бүрийг хамгаалах.

---

## 2. Isolation — гол хамгаалалт

Module 01-01-ийг сана: hypervisor нь VM-үүдийг **тусгаарладаг**. Энэ бол виртуалчлалын аюулгүй байдлын суурь.

```
VM 1 (халдвар авсан) 🦠  │  VM 2 (хэвийн) ✅
                         │
        Isolation (hypervisor хана)
```

Зөв тохируулж, patch хийсэн boundary нь нэг VM-ийн blast radius-ийг хязгаарлана. Гэхдээ shared network/storage/identity, hypervisor bug, credential reuse-ээр тархаж болно; isolation **төгс биш**.

---

## 3. VM Escape — хамгийн ноцтой аюул

**VM escape** бол халдагч VM-ээс "оргож" (escape), доорх **hypervisor эсвэл бусад VM** руу нэвтрэх халдлага. Isolation-ийг эвдэнэ.

```
Халдагч VM доторх → hypervisor-ийн эмзэг байдлыг ашиглах
                  → hypervisor руу гарах 🔥
                  → бусад VM-д хүрэх
```

> ⚠️ VM escape нь өндөр нөлөөтэй эрсдэл. Амжилттай escape хийлээ гээд “бүх систем”-д автоматаар хүрэхгүй ч host/neighbor workload-ийн blast radius өснө. Hypervisor/firmware patch, workload separation, least privilege management plane, monitoring чухал.

> 🔑 Контейнер host kernel хуваалцдаг тул kernel compromise-ийн boundary VM-ээс өөр. Гэхдээ VM ч автоматаар аюулгүй биш. Threat model-оор VM, sandboxed runtime, microVM, dedicated node, container control-оос сонго.

---

## 4. Бусад виртуалчлалын аюулууд

### VM sprawl (VM үржих)
VM хялбар үүсдэг тул хяналтгүй олон VM үүсч, мартагдаж, шинэчлэгдэхгүй үлдэх — аюулгүй байдлын цоорхой.

### Hypervisor эмзэг байдал
Hypervisor эвдэрвэл бүх VM эрсдэлд. Тиймээс hypervisor-ийг байнга шинэчлэх (patch) чухал.

### Snapshot/template-ийн эрсдэл
Хуучин snapshot/template-д хуучин (эмзэг) программ, нууц мэдээлэл үлдэж болзошгүй.

### Side-channel халдлага
Нэг физик сервер дээрх VM-үүд нөөц хуваалцдаг тул, нарийн халдлагаар бусад VM-ийн өгөгдлийг "тагнах" онолын эрсдэл.

---

## 5. Виртуалчлалын аюулгүй байдлын зөвлөмж

- 🔄 **Hypervisor, OS-ийг байнга шинэчлэх** (patch) — эмзэг байдлыг засах.
- 🔒 **Isolation хадгалах** — VM-үүдийг зөв тусгаарлах, сүлжээг хуваах (VLAN — Module 05-01).
- 📊 **VM sprawl хянах** — хэрэглэгдэхгүй VM устгах, бүртгэх.
- 🧹 **Snapshot/template цэвэр байлгах** — нууц мэдээлэлгүй, шинэчилсэн.
- 🔐 **Хандалтын хяналт** — хэн VM/hypervisor удирдах эрхтэйг хязгаарлах.
- 🛡️ **Контейнерт нэмэлт хамгаалалт** — image-ийг шалгах, хамгийн бага эрх.

---

## 6. Контейнерийн аюулгүй байдал (нэмэлт)

Контейнер (Module 03) өөрийн аюулгүй байдлын анхаарах зүйлстэй:
- 📦 **Image-ийн аюул** — Docker Hub-аас татсан image-д хортой код байж болзошгүй. Найдвартай эх сурвалжаас, шалгасан image ашиглах.
- 🔓 **Хамгийн бага эрх** — контейнерийг root биш, хязгаарлагдсан эрхээр ажиллуулах.
- 🔍 **Image scanning** — image-д эмзэг байдал байгаа эсэхийг шалгах хэрэгсэл.
- 🧾 Trusted publisher, immutable digest/signature/provenance/SBOM шалгах; scan нь unknown/logic flaw-г бүрэн илрүүлэхгүй.
- 🧱 Root бус user, read-only root filesystem, capability drop, seccomp/AppArmor/SELinux, resource limit, network policy; Docker socket/host mount/privileged mode-оос зайлсхий.

> Энэ нь full-stack курсын Module 07-06-ийн web security-тэй ойролcoo санаа — найдваргүй эх сурвалжид итгэхгүй, хамгийн бага эрх.

---

## 📝 Дүгнэлт

- Виртуалчлал аюулгүй байдалд **давуу** (isolation, sandbox, snapshot) ба **сул** (шинэ халдлагын гадаргуу, нийлмэл) тал авчирна.
- **Isolation** — гол хамгаалалт (VM-үүд тусгаарлагдсан), гэхдээ төгс биш.
- **VM escape** — хамгийн ноцтой аюул (VM-ээс hypervisor руу оргох). Ховор ч аюултай.
- Container shared-kernel boundary VM-ээс өөр; threat model-оор VM/microVM/sandboxed runtime/dedicated node/container control сонго.
- Бусад аюул: VM sprawl, hypervisor эмзэг, snapshot эрсдэл, side-channel.
- Зөвлөмж: patch, isolation, sprawl хянах, цэвэр template, хандалтын хяналт, image шалгах.

---

## ✅ Өөрийгөө шалгах

1. Виртуалчлалын аюулгүй байдлын давуу ба сул талыг хэл.
2. Isolation яагаад гол хамгаалалт вэ?
3. VM escape гэж юу вэ? Яагаад ноцтой вэ?
4. Яагаад контейнерийн isolation VM-ээс сул вэ?
5. VM sprawl гэж юу вэ? Ямар эрсдэлтэй вэ?
6. Виртуалчлалын аюулгүй байдлын 3 зөвлөмж хэл.

---

➡️ Дараагийн хичээл: [`02-cloud-security.md`](./02-cloud-security.md)
