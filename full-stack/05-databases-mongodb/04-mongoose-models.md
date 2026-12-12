# 04 — Mongoose: schema, model, validation

> **Mongoose** бол MongoDB-д schema, validation, model API нэмдэг түгээмэл ODM. Албан ёсны MongoDB Node driver-ийг шууд ашиглах нь мөн зөв сонголт; төслийн хэрэгцээгээр сонгоно.

## 🎯 Зорилго

- Mongoose гэж юу вэ, яагаад ашигладаг
- Schema ба Model тодорхойлох
- Mongoose-аар CRUD хийх
- Schema validation

---

## 1. Mongoose гэж юу вэ?

**Mongoose** бол MongoDB-д зориулсан Node.js **ODM** (Object Data Modeling) сан. Энэ нь:
- **Schema** — баримтын бүтцийг тодорхойлно (MongoDB өөрөө уян хатан ч, Mongoose дүрэм нэмнэ).
- **Model** — тэр схемээр баримт үүсгэх, query хийх объект.
- **Validation** — өгөгдөл хадгалахаас өмнө шалгана.
- **Цэвэр API** — `find`, `save`, `create` зэрэг ойлгомжтой методууд.

> MongoDB driver нь Mongoose schema-г анхдагчаар тулгахгүй (MongoDB өөрийн collection schema validation-тай). Mongoose нь application талын model дүрэм, hooks, convenience API өгнө.

---

## 2. Холбох (connect)

```bash
npm install mongoose
```

Project root дахь `.env` (Git-д commit хийхгүй):

```dotenv
MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER/appdb
```

Node.js 24 LTS дээр server-ээ `node --env-file=.env server.js` гэж ажиллуулна.

`src/config/db.js`:

```javascript
import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI тохируулаагүй байна");

  await mongoose.connect(uri);
  console.log("✅ MongoDB-тэй холбогдлоо");
}
```

`server.js`-д:

```javascript
import { connectDB } from "./src/config/db.js";

try {
  await connectDB();
  app.listen(3000);
} catch (error) {
  console.error("❌ Сервер ассангүй:", error.message);
  process.exitCode = 1;
}
```

> `process.env.MONGODB_URI` — холболтын мөрийг `.env`-ээс уншина. Кодод шууд бичихгүй; `.env`-ийг `.gitignore`-д нэм. Production-д deployment platform-ийн secret manager/environment config хэрэглэнэ.

---

## 3. Schema — бүтэц тодорхойлох

Schema нь "энэ collection-ийн баримт ийм бүтэцтэй байх ёстой" гэдгийг заана.

`src/models/user.model.js`:

```javascript
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,        // заавал байх
      trim: true,            // эхэн/төгсгөлийн зайг авах
    },
    email: {
      type: String,
      required: true,
      unique: true,          // unique index үүсгэх хүсэлт; validator биш
      lowercase: true,
    },
    age: {
      type: Number,
      min: 0,
      max: 150,
    },
    role: {
      type: String,
      enum: ["user", "admin"],  // зөвхөн эдгээр утга
      default: "user",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,  // createdAt, updatedAt автоматаар нэмнэ
  }
);

// Method, middleware/plugin-аа model compile хийхээс ӨМНӨ нэмнэ.
userSchema.methods.getDisplayName = function () {
  return `${this.name} (${this.role})`;
};

// Mongoose 9 pre hook нь next callback авахгүй.
userSchema.pre("save", function () {
  if (this.isModified("email")) this.email = this.email.trim().toLowerCase();
});

const User = mongoose.model("User", userSchema);
export default User;
```

**Гол санаанууд:**
- Талбар бүрд **төрөл** (`String`, `Number`, `Boolean`, `Date`...) зааж өгнө.
- **Validation дүрэм:** `required`, `min/max`, `enum`; `trim` setter. `unique` нь validator биш, MongoDB unique index үүсгэх тохиргоо.
- **`default`** — өгөгдөөгүй бол анхдагч утга.
- **`timestamps: true`** — `createdAt`, `updatedAt` автомат.
- `mongoose.model("User", ...)` — "User" нэртэй model үүсгэнэ (MongoDB-д `users` collection болно — автомат олон тоо, жижиг үсэг).

---

## 4. Mongoose-аар CRUD

Model үүсгэсний дараа CRUD маш цэвэрхэн (бүгд Promise буцаана → async/await):

### CREATE

```javascript
import User from "./models/user.model.js";

// Арга 1
const user = await User.create({
  name: "Bat",
  email: "bat@mail.com",
  age: 25,
});

// Арга 2
const user2 = new User({ name: "Saraa", email: "saraa@mail.com" });
await user2.save();
```

### READ

```javascript
const allUsers = await User.find();                    // бүгд
const admins = await User.find({ role: "admin" });     // шүүсэн
const oneUser = await User.findById("507f1...");       // _id-аар
const byEmail = await User.findOne({ email: "bat@mail.com" });

// Module 04-ийн pagination/filter Mongoose-д:
const page2 = await User.find().sort({ createdAt: -1 }).skip(10).limit(10);
```

### UPDATE

```javascript
// Олж шинэчлээд ШИНЭ баримтыг буцаах
const updated = await User.findByIdAndUpdate(
  "507f1...",
  { age: 26 },
  { new: true, runValidators: true }  // new: шинэ хувилбар буцаа; runValidators: дүрэм шалга
);
```

> ⚠️ `{ new: true }` өгөхгүй бол **хуучин** (шинэчлэхээс өмнөх) баримт буцна. `runValidators: true` нь update үед ч schema дүрмийг шалгана.

### DELETE

```javascript
await User.findByIdAndDelete("507f1...");
await User.deleteMany({ isActive: false });
```

---

## 5. Validation ажиллагаа

Schema-д тодорхойлсон дүрмийг зөрчвөл Mongoose **алдаа шиднэ**:

```javascript
try {
  await User.create({ name: "" });  // name required, email required
} catch (error) {
  // error.name === "ValidationError"
  console.log(error.message);  // ямар талбар буруудсаныг хэлнэ
}
```

> Энэ нь Module 04-07-ийн error handling-тэй хослоно: Mongoose ValidationError-ийг барьж, 400 status буцаана. (Module 05-08-д хийнэ.)

### Custom validation

```javascript
const productSchema = new mongoose.Schema({
  price: {
    type: Number,
    required: true,
    validate: {
      validator: (value) => value > 0,
      message: "Үнэ эерэг байх ёстой",
    },
  },
});
```

---

## 6. Schema methods ба бусад боломж (товч)

Schema method-ийг дээр model compile хийхээс өмнө тодорхойлсон. Ашиглахдаа:

```javascript
const user = await User.findById(id);
if (user) console.log(user.getDisplayName());
```

> Method, `pre`/`post` middleware, plugin-ийг `mongoose.model(...)`-ийн **дараа** нэмбэл compiled model-д ерөнхийдөө үйлчлэхгүй. Mongoose 9-д async pre hook хэрэгтэй бол `schema.pre("save", async function () { await ... })` гэж Promise/`async` ашигла; хуучин `function (next) { next() }` signature ашиглахгүй.

---

## 7. Mongoose-ийн давуу тал (дүгнэлт)

Түүхий MongoDB driver vs Mongoose:

| | Түүхий driver | Mongoose |
|--|---------------|----------|
| Схем | байхгүй | ✅ тодорхой бүтэц |
| Validation | гараар | ✅ автомат |
| Default утга | гараар | ✅ автомат |
| timestamps | гараар | ✅ автомат |
| Код | дэлгэрэнгүй | ✅ цэвэрхэн |

> Mongoose нь model-centric API хэрэгтэй төсөлд тохиромжтой. Илүү нимгэн abstraction, MongoDB feature-үүдэд шууд хандах шаардлагатай бол official Node driver тохирч болно.

---

## 📝 Дүгнэлт

- **Mongoose** = MongoDB-д зориулсан ODM сан (schema, validation, цэвэр API).
- **`mongoose.connect(URI)`**-ээр холбоно (URI нь `.env`-д).
- **Schema** — баримтын бүтэц + дүрэм (`type`, `required`, `enum`, `default`, `timestamps`); `unique` нь DB index.
- **Model** — `mongoose.model("User", schema)`.
- **CRUD:** `create`, `find`, `findById`, `findByIdAndUpdate` (`{new:true}`), `findByIdAndDelete`. Бүгд async.
- **Validation** автомат — зөрчвөл ValidationError шиднэ.

---

## ✅ Дасгал

1. `mongoose` суулгаж, Atlas-тайгаа холбогдох `connectDB` функц бич.
2. `Product` schema/model үүсгэ: name (required, trim), price (required, min 0), category (enum), inStock (boolean, default true), timestamps.
3. `create`-ээр 3 бүтээгдэхүүн нэм, `find`-аар буцааж хар.
4. `findByIdAndUpdate`-ээр нэгийг шинэчил (`{ new: true }` ашигла).
5. Validation турш: required талбаргүй, сөрөг үнэтэй үүсгэж үзээд алдааг бари (`try/catch`).
6. `findByIdAndDelete`-ээр нэгийг устга.

---

➡️ Дараагийн хичээл: [`05-relationships.md`](./05-relationships.md)

> **Хувилбарын тэмдэглэл (2026-08-01):** Mongoose 9 + Node.js 24 LTS. [Mongoose middleware](https://mongoosejs.com/docs/middleware.html), [validation and unique index note](https://mongoosejs.com/docs/validation.html#the-unique-option-is-not-a-validator).
