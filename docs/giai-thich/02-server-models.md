# 02. Server – Thiết kế CSDL (Models)

## Sơ đồ quan hệ

```
User 1 ──── n Recipe        (Recipe.author  → ref User)
User n ──── n Recipe        (User.favorites → mảng ref Recipe)   [yêu thích]
Category 1 ── n Recipe      (Recipe.category → ref Category)
Recipe 1 ──── n Review      (Review.recipe → ref Recipe)
User 1 ────── n Review      (Review.user   → ref User)
User 1 ────── 1 MealPlan    (MealPlan.user → ref User, unique)
Recipe ⊃ ingredients[], steps[]      (LỒNG – embed)
MealPlan ⊃ slots[] (mỗi slot ref Recipe)
```

## Lý do chọn LỒNG (embed) hay THAM CHIẾU (ref)

| Dữ liệu | Chọn | Lý do |
|---------|------|-------|
| Nguyên liệu, bước làm trong Recipe | **Lồng** | Chỉ thuộc về đúng 1 công thức, luôn đọc cùng công thức, số lượng nhỏ. Lồng giúp 1 lần query lấy đủ, và dùng được `$in` / Aggregation trên `ingredients.name`. |
| Tác giả (author), loại món (category) | **Tham chiếu** | User và Category tồn tại độc lập, dùng chung cho nhiều công thức. Đổi tên loại món chỉ sửa 1 chỗ. Dùng `.populate()` khi cần tên. |
| Review | **Collection riêng + tham chiếu** | Số đánh giá tăng không giới hạn (tránh document Recipe quá lớn), cần ẩn/sửa/xóa từng cái, cần unique index (recipe, user) để chặn đánh giá 2 lần. |
| avgRating, ratingCount trong Recipe | **Lưu sẵn** (denormalize) | Danh sách/sắp xếp theo sao rất thường xuyên → không tính lại mỗi lần, chỉ cập nhật khi có đánh giá mới. |
| favorites trong User | **Mảng tham chiếu** | Mỗi người lưu vài chục món, đọc theo người dùng → để ngay trong User cho đơn giản. |
| MealPlan.slots | **Lồng**, mỗi slot tham chiếu Recipe | Lưới 21 ô thuộc về 1 người; món ăn thì tham chiếu để luôn lấy nguyên liệu mới nhất. |

---

## `models/User.js`

```js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
```
Nạp Mongoose để định nghĩa schema và bcrypt để mã hóa mật khẩu.

```js
const userSchema = new mongoose.Schema({ ... }, { timestamps: true });
```
Tạo khuôn (schema) cho collection `users`. `timestamps: true` → Mongoose tự thêm `createdAt`, `updatedAt`.

```js
name: { type: String, required: [true, 'Vui lòng nhập họ tên'], trim: true, maxlength: [50, '...'] },
```
- `type: String`: kiểu chuỗi.
- `required: [true, 'thông báo']`: bắt buộc; thiếu thì báo lỗi với câu tiếng Việt.
- `trim: true`: tự xóa khoảng trắng đầu/cuối.
- `maxlength`: tối đa 50 ký tự.

```js
email: { ..., unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ'] },
```
- `unique: true`: tạo **unique index** → MongoDB không cho 2 user trùng email.
- `lowercase: true`: tự chuyển về chữ thường (`An@Demo.com` = `an@demo.com`).
- `match`: phải khớp biểu thức chính quy dạng `xxx@yyy.zz`.

```js
password: { ..., minlength: [6, '...'], select: false },
```
- `select: false`: **mặc định không lấy trường này** khi query → tránh lỡ trả mật khẩu ra API. Khi cần (đăng nhập) phải ghi `.select('+password')`.

```js
role: { type: String, enum: ['member', 'admin'], default: 'member' },
```
Vai trò. `enum` = chỉ nhận 1 trong 2 giá trị. Mặc định là thành viên. (Khách = người chưa đăng nhập, không lưu trong DB.)

```js
favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Recipe' }],
```
Mảng id các công thức yêu thích, `ref: 'Recipe'` để `.populate('favorites')` lấy được thông tin món.

```js
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});
```
- `pre('save')`: hook chạy **trước khi lưu** user.
- Dùng `function` thường (không dùng arrow) để `this` là document đang lưu.
- `isModified('password')`: chỉ mã hóa khi mật khẩu vừa được đặt/đổi. Nếu chỉ đổi tên mà mã hóa lại → mật khẩu đã hash bị hash lần 2 → không đăng nhập được.
- `genSalt(10)`: tạo chuỗi "muối" ngẫu nhiên (độ khó 10) → 2 người cùng mật khẩu vẫn ra 2 hash khác nhau.
- `hash`: mã hóa một chiều, không giải ngược được.

```js
userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};
```
Thêm phương thức cho mỗi user: so sánh mật khẩu người dùng nhập với hash trong DB. Trả về Promise `true/false`.

```js
userSchema.set('toJSON', { transform: (doc, ret) => { delete ret.password; delete ret.__v; return ret; } });
```
Mỗi khi user bị chuyển thành JSON (vd `res.json(user)`) → xóa `password` và `__v`. Lớp bảo vệ thứ 2 để mật khẩu không bao giờ lộ ra.

```js
module.exports = mongoose.model('User', userSchema);
```
Tạo Model `User` (collection `users`) và xuất ra.

## `models/Category.js`

Loại món: `name` bắt buộc, **unique** (không trùng tên), `description` tùy chọn. Admin quản lý (Người 2).

## `models/Recipe.js`

```js
const ingredientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, lowercase: true },
  quantity: { type: Number, default: 0, min: 0 },
  unit: { type: String, trim: true, default: '' },
}, { _id: false });
```
- Schema con cho 1 nguyên liệu.
- `lowercase: true` ở `name`: lưu "Cà chua" thành "cà chua" → tìm theo nguyên liệu (Người 2) và gộp danh sách đi chợ (Người 5) không bị lệch hoa/thường.
- `quantity` là **số** để có thể nhân khẩu phần, cộng dồn.
- `{ _id: false }`: không tạo `_id` cho từng nguyên liệu (không cần).

```js
const stepSchema = new mongoose.Schema({
  content: { type: String, required: true, trim: true },
  image: { type: String, default: '' },
  timer: { type: Number, default: 0, min: 0 },
}, { _id: false });
```
1 bước làm: nội dung, ảnh minh họa (tùy chọn), `timer` = số phút hẹn giờ cho chế độ nấu từng bước (0 = không hẹn).

| Trường Recipe | Ý nghĩa |
|---------------|---------|
| `title` | Tên món, bắt buộc, tối đa 120 ký tự. |
| `description` | Mô tả ngắn. |
| `image` | Đường dẫn ảnh, vd `/uploads/1700-abc.jpg` hoặc link Cloudinary. |
| `category` | Tham chiếu loại món. |
| `cookTime` | Thời gian nấu (phút), ≥ 1 – dùng để lọc. |
| `difficulty` | `easy` / `medium` / `hard` – client đổi sang Dễ/Trung bình/Khó. |
| `servings` | Số khẩu phần gốc – dùng để tính lại nguyên liệu khi đổi khẩu phần. |
| `calories` | kcal/khẩu phần (phần dinh dưỡng nâng cao). |
| `ingredients`, `steps` | Mảng schema con ở trên (lồng). |
| `author` | Tham chiếu User tạo món, bắt buộc – dùng để **kiểm tra quyền sở hữu**. |
| `status` | `pending` (mặc định) → admin duyệt thành `approved` hoặc `rejected`. Khách chỉ thấy `approved`. |
| `avgRating`, `ratingCount` | Điểm trung bình và số lượt đánh giá, Người 3 cập nhật. |

```js
recipeSchema.index({ 'ingredients.name': 1 });
```
Tạo index trên tên nguyên liệu → truy vấn `$in` tìm theo nguyên liệu nhanh hơn.

## `models/Review.js`

| Trường | Ý nghĩa |
|--------|---------|
| `recipe`, `user` | Ai đánh giá món nào (tham chiếu). |
| `rating` | 1–5 (`min`, `max` để Mongoose chặn giá trị sai). |
| `comment` | Bình luận. |
| `isHidden` | Admin ẩn bình luận vi phạm (không xóa hẳn). |

```js
reviewSchema.index({ recipe: 1, user: 1 }, { unique: true });
```
**Unique index kép**: cặp (món, người) không được trùng → kể cả khi gửi 2 request cùng lúc, MongoDB vẫn chặn đánh giá lần 2 (lỗi mã `11000`, `errorHandler` đổi thành 409).

## `models/MealPlan.js`

```js
const mealSlotSchema = new mongoose.Schema({
  day: { type: Number, min: 0, max: 6, required: true },
  meal: { type: String, enum: ['breakfast', 'lunch', 'dinner'], required: true },
  recipe: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe', required: true },
  servings: { type: Number, default: 1, min: 1 },
}, { _id: false });
```
1 ô trong lưới 7×3: ngày (0 = Thứ 2 … 6 = Chủ nhật), bữa, món, số khẩu phần. Chỉ lưu những ô đã chọn món (ô trống không lưu).

```js
user: { type: ObjectId, ref: 'User', required: true, unique: true },
slots: [mealSlotSchema],
```
`unique: true` → mỗi người đúng 1 thực đơn tuần.
