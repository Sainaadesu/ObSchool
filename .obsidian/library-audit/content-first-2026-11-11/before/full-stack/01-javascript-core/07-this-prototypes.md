# 07 — `this`, prototype, class

> JavaScript-ийн хамгийн их төөрөгдүүлдэг сэдэв — `this`. Энэ хичээлд `this`-ийг тодорхой болгож, объект хооронд шинж чанар хуваалцах механизм (prototype), орчин үеийн `class` синтаксийг үзнэ.

## 🎯 Зорилго

- `this` юуг заадгийг контекстээр нь ойлгох
- Arrow function `this`-ийг яагаад өөрөөр зохицуулдгийг мэдэх
- Prototype ба class-ийн суурь

---

## 1. `this` гэж юу вэ?

`this` бол функц **хэрхэн дуудагдсанаас** хамаардаг тусгай түлхүүр үг. Энэ нь "одоо аль объекттой ажиллаж байна вэ?" гэдгийг заадаг.

> ⚠️ `this`-ийн утга нь **функцийг хаана зарласнаас биш, хэрхэн дуудсанаас** хамаарна. Энэ бол гол төөрөгдөл.

### Объектын метод дотор

```javascript
const person = {
  name: "Bat",
  greet() {
    console.log(`Сайн уу, би ${this.name}`);
  },
};

person.greet();  // "Сайн уу, би Bat"
// this = person (учир нь person.greet() гэж дуудсан)
```

Энд `this` нь `person`-ийг заана, учир нь `person.greet()` гэж **person дээр** дуудсан.

### Энгийн (бие даасан) функц дотор

```javascript
function show() {
  console.log(this);
}
show();  // strict mode-д undefined; эсвэл global object
```

Объектгүйгээр дуудвал `this` тодорхойгүй (эсвэл global). Тиймээс л төөрөгддөг.

---

## 2. `this`-ийн нийтлэг алдаа ба arrow function

Энгийн функц дотор `this` "алдагддаг":

```javascript
const user = {
  name: "Bat",
  hobbies: ["ном", "хөгжим"],
  showHobbies() {
    this.hobbies.forEach(function (hobby) {
      console.log(`${this.name} ${hobby} сонирхдог`);
      // ❌ this.name = undefined! (callback дотор this алдагдсан)
    });
  },
};
```

**Шийдэл — arrow function:** Arrow function нь өөрийн `this`-гүй. Тэр нь **гадаад scope-ийн `this`-ийг өвлөнө**:

```javascript
const user = {
  name: "Bat",
  hobbies: ["ном", "хөгжим"],
  showHobbies() {
    this.hobbies.forEach((hobby) => {
      console.log(`${this.name} ${hobby} сонирхдог`);
      // ✅ this.name = "Bat" (arrow function гадаад this-ийг өвлөсөн)
    });
  },
};
user.showHobbies();
```

> 📌 **Дүрэм:** Объектын метод дотор callback бичихэд **arrow function** ашигла — `this` зөв хадгалагдана. Энэ бол arrow function-ийн гол давуу тал.

---

## 3. Prototype — JavaScript-ийн өвлөлт

JavaScript нь объект хооронд шинж чанар/метод хуваалцахдаа **prototype** механизм ашигладаг.

Энгийнээр: объект бүр өөр объект руу заасан "далд холбоос" (prototype)-той. Хэрэв шинж чанар тухайн объектод байхгүй бол JavaScript prototype руу нь очиж хайдаг — үүнийг **prototype chain** гэнэ.

```javascript
const arr = [1, 2, 3];
arr.map(x => x * 2);  // map-ийг бид зараагүй ч ажиллана
// учир: map нь Array.prototype дээр байгаа, arr түүнийг өвлөдөг
```

Чи өдөр бүр ашигладаг `.map()`, `.length`, `.toUpperCase()` зэрэг бүгд prototype-аас ирдэг. Та өдөр тутамд prototype-ийг шууд бичих нь ховор, гэхдээ **class** үүн дээр тогтдог тул ойлгох нь чухал.

---

## 4. Class — объектын "загвар"

`class` нь ижил бүтэцтэй олон объект үүсгэх **загвар** (template). (Доороо prototype ашигладаг, гэхдээ илүү ойлгомжтой синтакс.)

```javascript
class Person {
  // constructor — шинэ объект үүсгэхэд ажиллана
  constructor(name, age) {
    this.name = name;
    this.age = age;
  }

  // метод
  greet() {
    console.log(`Сайн уу, би ${this.name}, ${this.age} настай`);
  }
}

// new-ээр объект (instance) үүсгэх:
const bat = new Person("Bat", 25);
const saraa = new Person("Saraa", 24);

bat.greet();    // "Сайн уу, би Bat, 25 настай"
saraa.greet();  // "Сайн уу, би Saraa, 24 настай"
```

- `constructor` — `new` хийхэд автоматаар ажиллаж, эхний утгуудыг тохируулна.
- `this` — үүсгэгдэж буй тэр **тодорхой объектыг** заана.
- `new Person(...)` — шинэ instance (хувь) үүсгэнэ.

### Өвлөлт (inheritance) — `extends`

```javascript
class Animal {
  constructor(name) {
    this.name = name;
  }
  eat() {
    console.log(`${this.name} идэж байна`);
  }
}

class Dog extends Animal {
  bark() {
    console.log(`${this.name}: Хав хав!`);
  }
}

const dog = new Dog("Бараа");
dog.eat();   // "Бараа идэж байна" (Animal-аас өвлөсөн)
dog.bark();  // "Бараа: Хав хав!" (Dog-ийн өөрийн)
```

`Dog` нь `Animal`-ийн бүх шинж чанарыг **өвлөж**, дээр нь өөрийн нэмнэ.

> 💡 **Хаана хэрэглэгдэх вэ?** Mongoose model, зарим backend бүтэц, алдааны класс (Module 01-09) зэрэгт class хэрэглэгдэнэ. React-ийн орчин үеийн хувилбар class-ийг бараг ашиглахаа больсон (hooks руу шилжсэн) ч ойлгох нь хэрэгтэй.

---

## 📝 Дүгнэлт

- **`this`** нь функц **хэрхэн дуудагдсанаас** хамаарна. Объектын метод дотор → тэр объект.
- Callback дотор `this` алдагддаг → **arrow function** ашиглан зас (гадаад `this`-ийг өвлөнө).
- **Prototype** — объект хооронд метод хуваалцах механизм. `.map`, `.length` бүгд эндээс.
- **Class** — объектын загвар. `constructor`, метод, `new`-ээр instance үүсгэх.
- **`extends`** — өвлөлт.

---

## ✅ Дасгал

1. `Car` класс үүсгэ: `brand`, `model`, `year` талбартай. `getInfo()` метод нь "2020 Toyota Prius" гэх мэт мэдээлэл буцаана.
2. `new`-ээр 2 машин үүсгэж, `getInfo()`-г дууд.
3. **`this` алдаа:** Доорх кодын яагаад `undefined` гарахыг тайлбарлаж, **arrow function**-аар зас:
   ```javascript
   const team = {
     name: "Манай баг",
     members: ["A", "B"],
     list() {
       this.members.forEach(function (m) {
         console.log(`${this.name}: ${m}`);
       });
     },
   };
   team.list();
   ```
4. `Student` класс үүсгэ, `Person`-оос `extends` хий (нэр, нас өвлө), `study()` метод нэм.

---

➡️ Дараагийн хичээл: [`08-modules.md`](./08-modules.md)
