# 05 — Git workflow, баг, PR

> Module 00-04-д Git-ийн үндсийг үзсэн. Одоо багаар ажиллах, branch, pull request зэрэг мэргэжлийн Git урсгалыг гүнзгийрүүлнэ.

## 🎯 Зорилго

- Branch-аар ажиллах урсгал
- Pull Request (PR)
- Merge conflict шийдэх
- Сайн commit, багийн дадал

---

## 1. Яагаад branch урсгал хэрэгтэй вэ?

Module 00-04-ийн branch-ийг сана. Шууд `main` дээр ажиллавал:
- 🔥 Дуусаагүй/эвдэрхий код main-д орно.
- 👥 Багийн гишүүд бие биенийхээ кодыг дарна.
- ↩️ Алдаа гарвал буцахад хэцүү.

**Branch урсгал** нь хүн бүр өөрийн салаанд ажиллаж, бэлэн болсон үед main-д нэгтгэх боломж олгоно.

---

## 2. Feature branch урсгал (хамгийн түгээмэл)

```
main ────●────●────●────────●──── (тогтвортой, production)
              \              /
               ●────●────●──   feature/login (шинэ боломж)
```

Алхмууд:
```bash
# 1. main-аас шинэ branch үүсгэх
git checkout main
git pull                          # хамгийн сүүлийн main-г авах
git checkout -b feature/login     # шинэ branch үүсгэж шилжих

# 2. Ажиллах, commit хийх
git add .
git commit -m "Add login form"

# 3. GitHub руу push
git push -u origin feature/login

# 4. GitHub дээр Pull Request үүсгэх (доор)
# 5. Шалгагдаж, батлагдсаны дараа main-д merge
```

> 🔑 Branch нэрлэх заншил: `feature/...` (шинэ боломж), `fix/...` (засвар), `refactor/...`. Тодорхой нэр өг.

---

## 3. Pull Request (PR) — кодын хяналт

**Pull Request** нь "миний branch-ийг main-д нэгтгэхийг хүсье" гэсэн хүсэлт. Энэ нь:
- 👀 Бусдад кодыг **хянах** (code review) боломж.
- 💬 Санал, тайлбар бичих.
- ✅ Тест автоматаар ажиллах (CI — Module 10-08).
- 📝 Өөрчлөлтийн түүх, баримт.

**Урсгал:**
```
1. Branch push хийнэ
2. GitHub-д "Compare & pull request" дарна
3. Тайлбар бичнэ (юу өөрчилсөн, яагаад)
4. Багийн гишүүн хянана (review)
5. Зөвшөөрвөл "Merge" дарна → main-д нэгдэнэ
6. Branch-ийг устгана
```

> Ганцаараа ажиллаж байсан ч PR хийх нь сайн дадал — өөрчлөлтөө цэгцтэй баримтжуулна, түүх үлдэнэ.

---

## 4. Merge conflict — зөрчил шийдэх

Хоёр хүн (эсвэл хоёр branch) **нэг мөрийг** өөр өөрөөр өөрчилбөл Git автоматаар нэгтгэж чадахгүй — **conflict** гарна:

```
<<<<<<< HEAD
const title = "Миний апп";
=======
const title = "Бидний апп";
>>>>>>> feature/branch
```

**Шийдэх:**
1. Conflict тэмдэглэгээг (`<<<`, `===`, `>>>`) ол.
2. Аль кодыг үлдээх (эсвэл хоёуланг нэгтгэх)-ийг шийд.
3. Тэмдэглэгээг **устга**, зөв кодоо үлдээ.
4. `git add` → `git commit`.

> ⚠️ Conflict бол хэвийн, айх зүйл биш. Тайван шийд — аль өөрчлөлт зөв болохыг бод, тэмдэглэгээг арилга. VS Code conflict-ийг визуалаар шийдэх товчтой.

---

## 5. Сайн commit message (сэргээлт + гүнзгий)

Module 00-04-ийн commit message-ийг сайжруулъя:

```bash
# ❌ Муу
git commit -m "update"
git commit -m "fix bug"
git commit -m "asdf"

# ✅ Сайн (Conventional Commits загвар)
git commit -m "feat: add user login endpoint"
git commit -m "fix: handle empty email in validation"
git commit -m "refactor: extract auth logic to service"
git commit -m "docs: update API readme"
```

**Conventional Commits** загвар:
- `feat:` — шинэ боломж.
- `fix:` — алдаа засвар.
- `refactor:` — кодын бүтэц (зан төлөв өөрчлөгдөхгүй).
- `docs:` — баримт.
- `test:` — тест.
- `chore:` — тохиргоо, хамаарал.

> Тодорхой commit message нь түүхийг ойлгомжтой болгож, багт тустай.

---

## 6. Хэрэгтэй Git командууд (гүнзгий)

```bash
# Branch удирдах
git branch                    # branch-ууд жагсаах
git checkout -b new-branch    # үүсгэж шилжих
git branch -d branch-name     # устгах
git switch main               # шилжих (шинэ синтакс)

# Өөрчлөлт хянах
git diff                      # хадгалаагүй өөрчлөлт
git log --oneline --graph     # түүх графикаар

# Буцаах
git restore file.js           # файлын өөрчлөлт буцаах (commit-аас өмнө)
git revert <commit>           # commit-ийг буцаах (шинэ commit-оор)

# Түр хадгалах
git stash                     # одоогийн ажлыг түр хураах
git stash pop                 # буцааж сэргээх
```

> `git stash` — дуусгаагүй ажлаа түр хойш тавьж, өөр branch руу шилжихэд тустай.

> ⚠️ `git restore file.js` нь commit хийгээгүй өөрчлөлтийг устгана. Эхлээд `git diff -- file.js`-ээр яг юу алдагдахыг шалгаад, хэрэгтэй бол commit эсвэл `git stash` хий.

---

## 7. .gitignore (сэргээлт)

Module 00-04, 07-07-ийг сана — эдгээрийг **хэзээ ч** push хийж болохгүй:

```
node_modules
.env
.env.local
dist
build
*.log
.DS_Store
coverage
```

> Ялангуяа `.env` (нууц) ба `node_modules` (том). Push хийхээсээ өмнө `git status`-аар шалга.

`.gitignore` нь **өмнө нь commit хийгдсэн** файлыг автоматаар Git-ээс гаргахгүй. Secret нэгэнт remote руу push болсон бол зөвхөн файлыг устгах хангалтгүй: key/token-оо даруй rotate хийж, `git rm --cached .env`-ээр tracking-ийг зогсоон, шаардлагатай бол багийнхаа баталсан history-cleanup procedure-г хэрэглэ.

---

## 8. Багийн дадал

- 🌿 **main-ийг тогтвортой** байлга (зөвхөн ажилладаг код).
- 🔀 **Feature branch**-д ажилла, PR-ээр нэгтгэ.
- 📝 **Тодорхой commit message** (conventional).
- 🔄 **Байнга pull** (бусдын өөрчлөлтийг авах, conflict багасгах).
- 👀 **Code review** хий (PR хянах).
- 🧪 **Тест pass** болсон код л merge (Module 10-08 CI).
- 📦 **Жижиг PR** — нэг PR нэг зорилго (хянахад амар).

---

## 📝 Дүгнэлт

- **Feature branch урсгал:** main-аас branch → ажиллах → push → PR → merge.
- **Pull Request (PR)** — кодын хяналт, тайлбар, тест, баримт. Ганцаараа ч хийх нь сайн.
- **Merge conflict** — нэг мөр зөрчилдвөл; тэмдэглэгээ арилгаж зөв кодоо үлдээ (айх зүйл биш).
- **Conventional commits:** `feat:`, `fix:`, `refactor:`, `docs:`, `test:`.
- Командууд: `checkout -b`, `diff`, `restore`, `revert`, `stash`.
- `.gitignore`: `.env`, `node_modules` заавал.
- Багт: main тогтвортой, feature branch, тодорхой commit, байнга pull, review, жижиг PR.

---

## ✅ Дасгал

1. Төсөлдөө `feature/...` branch үүсгэж, өөрчлөлт хийж, push хий.
2. GitHub дээр Pull Request үүсгэ, тайлбар бич.
3. PR-ийг main-д merge хийж, branch-ийг устга.
4. Санаатай merge conflict үүсгээд (нэг мөрийг хоёр branch-д өөрчлөх), шийдэж үз.
5. Conventional commit (`feat:`, `fix:`) загвараар хэдэн commit хий.
6. `git stash` ашиглаж, дуусгаагүй ажлаа түр хадгалаад сэргээ.

---

➡️ Дараагийн хичээл: [`06-environment-config.md`](./06-environment-config.md)
