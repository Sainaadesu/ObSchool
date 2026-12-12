# 06 — HTML, CSS ба accessibility-ийн суурь

> JavaScript хуудасны үйлдлийг удирдана. Харин **HTML** нь утга, бүтэц; **CSS** нь харагдах байдал, байрлалыг хариуцна. Сайн суурьтай хуудас mouse-гүй, keyboard болон screen reader-ээр ч ашиглагддаг.

## 🎯 Зорилго

- Утгатай (semantic) HTML бүтэц сонгох
- Form-ийн `label`, input, button-ийг зөв холбох
- CSS cascade, specificity, box model-ийг ойлгох
- Flexbox, Grid, responsive layout ашиглах
- Keyboard focus болон ARIA-ийн үндсэн зарчмыг хэрэглэх
- Нэг accessible responsive хуудас гараар бүтээх

---

## 1. HTML — харагдац биш, утга ба бүтэц

HTML элементийг “ямар харагдах вэ?” гэдгээр бус, “ямар үүрэгтэй вэ?” гэдгээр сонгоно.

```html
<header>Сайтын толгой</header>
<nav aria-label="Үндсэн цэс">...</nav>
<main>
  <section aria-labelledby="courses-title">
    <h2 id="courses-title">Хичээлүүд</h2>
    <article>Нэг бие даасан хичээл</article>
  </section>
</main>
<footer>Сайтын хөл</footer>
```

Түгээмэл semantic элементүүд:

| Элемент | Зориулалт |
|---|---|
| `<header>`, `<footer>` | Хуудас эсвэл хэсгийн толгой, хөл |
| `<nav>` | Гол навигацын холбоосууд |
| `<main>` | Тухайн хуудасны үндсэн, давтагдахгүй агуулга |
| `<section>` | Нэг сэдэвтэй, ихэвчлэн гарчигтай хэсэг |
| `<article>` | Дангаараа ойлгогдох нийтлэл, карт, бичлэг |
| `<button>` | Үйлдэл хийх (`submit`, цэс нээх) |
| `<a href="...">` | Өөр хуудас/байршил руу очих |

> `div` буруу биш. Гэхдээ тохирох semantic элемент байвал түүнийг эхэлж сонго. Энэ нь keyboard, screen reader, SEO-д утгыг нь ойлгуулна.

Гарчгийг агуулгын логик шатлалаар хэрэглэ: хуудасны үндсэн гарчгийг ихэвчлэн `<h1>`, түүний дэд хэсгийг `<h2>`, цааш `<h3>` болгоно. Зөвхөн том/жижиг харагдуулахын тулд түвшин алгасахгүй; хэмжээг CSS-ээр өөрчилнө.

---

## 2. Accessible form

`placeholder` нь label-ийг орлохгүй: бичиж эхлэхэд алга болдог, нэр нь тодорхой биш байж болно.

```html
<form id="signup-form">
  <div class="field">
    <label for="email">Имэйл</label>
    <input
      id="email"
      name="email"
      type="email"
      autocomplete="email"
      aria-describedby="email-help"
      required
    />
    <small id="email-help">Жишээ: bat@example.com</small>
  </div>

  <button type="submit">Бүртгүүлэх</button>
</form>
```

- `for="email"` ба `id="email"` хоёр таарна. Label дээр дарахад input focus авна.
- `name` нь form илгээгдэхэд талбарын түлхүүр болно.
- Зөв `type` нь browser-ийн keyboard, built-in validation-д тусална.
- `autocomplete` нь хэрэглэгчид мэдээллээ хурдан, алдаагүй бөглөхөд тусална.
- Товчны `type`-ийг тодорхой бич. Form доторх default button нь `submit` байдаг.

Алдааг зөвхөн улаан өнгөөр ялгахгүй; текстээр тайлбарлаж, input-тэй холбоно:

```html
<p id="email-error" class="error" role="alert">
  Зөв имэйл оруулна уу.
</p>
```

JavaScript validation нэмэх үед `aria-invalid="true"` болон `aria-describedby="email-help email-error"`-ийг зөвхөн алдаатай үед тохируулна.

---

## 3. CSS cascade, specificity, inheritance

Нэг элементэд хэд хэдэн дүрэм таарвал browser дараахыг тооцно:

1. Чухлын түвшин ба эх үүсвэр.
2. **Specificity** — selector хэр тодорхой вэ (`#id` > `.class` > `element`).
3. Specificity ижил бол доор бичигдсэн дүрэм ялна.

```css
p { color: #334155; }
.intro { color: #0f766e; }
```

`<p class="intro">` дээр `.intro` илүү тодорхой тул ногоовтор өнгө ялна. `!important`-ийг ердийн зохион байгуулалтын хэрэгсэл болгохгүй; cascade-аа ойлгож selector-оо энгийн байлга.

Зарим шинж (`color`, `font-family`) хүүхэд элементэд өвлөгдөнө. Харин `margin`, `border` зэрэг ихэнх layout шинж өвлөгдөхгүй.

---

## 4. Box model

Элемент бүрийг дөрвөн давхар хайрцаг гэж бод:

```text
margin → border → padding → content
```

Бүх элементэд хэмжээг ойлгомжтой болгох нийтлэг суурь:

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}
```

`box-sizing: border-box` үед зарласан `width` дотор content + padding + border багтана. `margin` нь гаднах зай, `padding` нь хүрээний доторх зай.

---

## 5. Flexbox ба Grid

**Flexbox** — нэг чиглэлд байрлуулахад сайн: цэс, товчны мөр, босоо stack.

```css
.nav-list {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
}
```

**Grid** — мөр, багана бүхий хоёр хэмжээст layout-д сайн:

```css
.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  gap: 1rem;
}
```

`auto-fit + minmax` нь зай хүрэлцэхэд олон багана, жижиг дэлгэцэд нэг багана болгоно.

---

## 6. Responsive дизайн

Эхлээд жижиг дэлгэцийн үндсэн хэв маягийг бичээд, зай нэмэгдэхэд media query-ээр өргөжүүлж болно:

```css
.page {
  width: min(100% - 2rem, 70rem);
  margin-inline: auto;
}

@media (min-width: 48rem) {
  .hero {
    grid-template-columns: 2fr 1fr;
  }
}
```

- Fixed өргөнөөс илүү `%`, `rem`, `min()`, `max-width` хэрэглэ.
- Browser-ийг нарийсгаж horizontal scroll гарч байгаа эсэхийг шалга.
- `<meta name="viewport" content="width=device-width, initial-scale=1" />`-ийг марталгүй оруул.

---

## 7. Keyboard, focus ба ARIA

Keyboard-аар шалгах хамгийн энгийн арга: mouse-аа тавиад `Tab`, `Shift+Tab`, `Enter`, `Space` ашигла.

```css
:focus-visible {
  outline: 3px solid #f59e0b;
  outline-offset: 3px;
}
```

Focus хүрээг `outline: none` гэж арилгаж болохгүй. Загварыг өөрчилж болно, гэхдээ хаана байгааг тод харагдуул.

ARIA-ийн гол зарчим:

1. Эхлээд native HTML хэрэглэ: clickable `div` биш `<button>`.
2. Native HTML-д байхгүй утгыг л ARIA-аар нэм.
3. ARIA нь элементийн үйлдлийг автоматаар хийдэггүй. `role="button"` өгсөн `div`-д keyboard ажиллагааг өөрөө бүрэн бичих шаардлагатай.

Тиймээс “ARIA нэмсэн = accessible” биш. **Зөв HTML + keyboard ажиллагаа + ойлгомжтой нэр + харагдах focus** нийлж байж хүртээмжтэй болно.

---

## 8. Дадлага — accessible course page

`index.html`:

```html
<!doctype html>
<html lang="mn">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Миний сурах төлөвлөгөө</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <a class="skip-link" href="#main">Үндсэн агуулга руу алгасах</a>

    <header class="site-header">
      <nav class="page nav" aria-label="Үндсэн цэс">
        <a class="brand" href="./index.html">Full-stack зам</a>
        <ul class="nav-list">
          <li><a href="#courses">Хичээлүүд</a></li>
          <li><a href="#signup">Бүртгэл</a></li>
        </ul>
      </nav>
    </header>

    <main id="main" class="page">
      <section class="hero" aria-labelledby="page-title">
        <div>
          <p class="eyebrow">Сууриа бататга</p>
          <h1 id="page-title">Өдөр бүр бага багаар суръя</h1>
          <p>Унших, гараар бичих, шалгах гэсэн мөчлөгөөр ахина.</p>
        </div>
        <aside aria-label="Өнөөдрийн зорилго">
          <strong>Өнөөдөр:</strong> нэг хичээл, нэг дасгал
        </aside>
      </section>

      <section id="courses" aria-labelledby="courses-title">
        <h2 id="courses-title">Эхлэх гурван сэдэв</h2>
        <div class="course-grid">
          <article><h3>HTML</h3><p>Утга ба бүтэц.</p></article>
          <article><h3>CSS</h3><p>Layout ба responsive дизайн.</p></article>
          <article><h3>JavaScript</h3><p>Үйлдэл ба төлөв.</p></article>
        </div>
      </section>

      <section id="signup" aria-labelledby="signup-title">
        <h2 id="signup-title">Сануулагч авах</h2>
        <form>
          <label for="email">Имэйл</label>
          <input id="email" name="email" type="email" autocomplete="email" required />
          <button type="submit">Бүртгүүлэх</button>
        </form>
      </section>
    </main>

    <footer class="page"><p>Өдөр бүр нэг алхам.</p></footer>
  </body>
</html>
```

`styles.css`:

```css
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; color: #172033; background: #f7f8fc; font: 1rem/1.6 system-ui, sans-serif; }
a { color: #075985; }
.page { width: min(100% - 2rem, 70rem); margin-inline: auto; }
.site-header { border-bottom: 1px solid #dbe2ea; background: #fff; }
.nav, .nav-list { display: flex; align-items: center; gap: 1rem; }
.nav { justify-content: space-between; min-height: 4rem; }
.nav-list { margin: 0; padding: 0; list-style: none; }
.brand { color: #172033; font-weight: 800; text-decoration: none; }
.hero { display: grid; gap: 1rem; padding-block: 3rem; }
.eyebrow { color: #0f766e; font-weight: 700; text-transform: uppercase; }
.course-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 1rem; }
article, aside, form { padding: 1rem; border: 1px solid #dbe2ea; border-radius: .75rem; background: #fff; }
form { display: grid; gap: .75rem; max-width: 32rem; }
input, button { min-height: 2.75rem; padding: .6rem .75rem; font: inherit; }
button { border: 0; border-radius: .5rem; color: #fff; background: #075985; cursor: pointer; }
:focus-visible { outline: 3px solid #f59e0b; outline-offset: 3px; }
.skip-link { position: absolute; left: 1rem; top: -5rem; padding: .75rem; background: #fff; }
.skip-link:focus { top: 1rem; }
footer { padding-block: 3rem; }
@media (min-width: 48rem) { .hero { grid-template-columns: 2fr 1fr; align-items: center; } }
```

Шалгах дараалал:

1. `index.html`-ийг browser-т нээ.
2. Цонхоо нарийсгаж cards нэг багана болж байгаа эсэхийг хар.
3. Mouse ашиглахгүй `Tab`-аар бүх link, input, button-д хүр.
4. Focus хүрээ харагдаж, дараалал нь утгатай эсэхийг шалга.
5. Form-оо хоосон илгээж browser-ийн validation-ийг ажигла.

---

## 📝 Дүгнэлт

- Semantic HTML нь контентын утга, бүтцийг тодорхойлно.
- Form control бүр харагдахуйц `label`-тай, зөв `type` ба `name`-тай байна.
- Cascade нь specificity ба бичсэн дарааллаар дүрэм сонгоно; box model нь content, padding, border, margin-аас бүрдэнэ.
- Flexbox нэг чиглэлд, Grid хоёр хэмжээст layout-д тохиромжтой.
- Responsive дизайн fixed өргөнөөс зайлсхийж, жижиг дэлгэцээс эхэлнэ.
- Native HTML-ийг эхэлж сонго; keyboard focus-ийг бүү нуу; ARIA-г зөвхөн хэрэгтэй утгыг нөхөхөд хэрэглэ.

Албан ёсны лавлагаа: [MDN HTML](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content), [MDN CSS layout](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout), [WAI accessibility fundamentals](https://www.w3.org/WAI/fundamentals/accessibility-intro/).

---

## ✅ Дасгал

1. Дээрх хоёр файлыг гараар бичиж, browser-т ажиллуул.
2. Course card бүрд “Хичээл нээх” холбоос нэм. Үйлдэл биш тул `<button>` биш `<a>` сонго.
3. Form-д нэрийн input, харагдах label, туслах тайлбар нэм.
4. 320px орчим өргөнд horizontal scroll үүсэхгүйг шалга.
5. Keyboard-аар skip link, nav, form руу дарааллаар хүрч чаддагаа баталгаажуул.
6. Нэмэлт: өнгөний contrast-ийг browser DevTools-ийн Accessibility хэсгээр шалга.

---

➡️ Дараагийн модуль: [`../01-javascript-core/README.md`](../01-javascript-core/README.md)
