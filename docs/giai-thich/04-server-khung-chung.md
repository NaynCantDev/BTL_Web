# 04. Server – Xử lý lỗi, tiện ích, route khung, seed

## `utils/asyncHandler.js`

```js
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
```
- Nhận vào 1 controller async `fn`, trả về 1 hàm middleware mới.
- `fn(...)` trả về Promise; nếu Promise bị lỗi → `.catch(next)` = `next(err)` → Express chuyển sang `errorHandler`.
- Lý do: Express 4 **không tự bắt** lỗi của hàm async → không bọc thì request bị treo. Bọc rồi thì không cần `try/catch` trong từng controller.

## `middleware/errorHandler.js`

```js
const notFound = (req, res, next) => {
  res.status(404).json({ message: `Không tìm thấy đường dẫn ${req.originalUrl}` });
};
```
Đặt sau mọi route: URL không khớp route nào → 404 dạng JSON (thay vì trang HTML mặc định của Express).

```js
const errorHandler = (err, req, res, next) => {
```
Middleware có **đủ 4 tham số** → Express hiểu đây là middleware xử lý lỗi (kể cả khi `next` không dùng).

```js
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Lỗi máy chủ';
```
Mặc định: lỗi 500 (lỗi phía server).

```js
  if (err.name === 'CastError') { statusCode = 400; message = 'ID không hợp lệ'; }
```
Gọi `/api/recipes/abc` – `abc` không phải ObjectId → Mongoose ném `CastError` → trả 400.

```js
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  }
```
Dữ liệu sai schema (thiếu trường bắt buộc, sai enum...) → gom các câu báo lỗi tiếng Việt trong schema thành 1 chuỗi.

```js
  if (err.code === 11000) { statusCode = 409; message = 'Dữ liệu đã tồn tại'; }
```
Vi phạm unique index (trùng email, đánh giá trùng) → 409 Conflict.

```js
  if (err.name === 'MulterError') { statusCode = 400; }
```
Lỗi upload (file quá dung lượng...) → 400 (Người 4).

```js
  if (statusCode === 500) console.error(err);
  res.status(statusCode).json({ message });
```
Chỉ in chi tiết lỗi 500 ra terminal để debug; client luôn nhận `{ message }` thống nhất.

## `utils/ownership.js`

```js
const isOwner = (ownerId, user) => {
  if (!ownerId || !user) return false;
  const id = ownerId._id || ownerId;
  return id.toString() === user._id.toString();
};
```
- Kiểm tra `user` có phải chủ của document không (vd `recipe.author`).
- `ownerId._id || ownerId`: nếu đã `.populate('author')` thì `author` là object → lấy `_id`; chưa populate thì chính nó là id.
- `.toString()`: ObjectId là object, so sánh bằng `===` luôn sai → phải đổi sang chuỗi.

```js
const isOwnerOrAdmin = (ownerId, user) => isOwner(ownerId, user) || (user && user.role === 'admin');
```
Chủ hoặc admin. Người 4 dùng khi xóa món, Người 3 khi xóa đánh giá. **Kiểm tra quyền sở hữu phải ở API**, client ẩn nút chỉ là phụ.

## `utils/notImplemented.js`

```js
const notImplemented = (owner, feature) => (req, res) => {
  res.status(501).json({ message: `[${owner}] Chức năng "${feature}" chưa được làm` });
};
```
Controller tạm cho chức năng chưa làm, trả **501 Not Implemented** kèm tên người phụ trách. Nhờ vậy server chạy được ngay từ đầu, ai làm xong phần nào thì thay phần đó.

## `middleware/upload.js` (khung cho Người 4)

```js
const upload = { single: () => (req, res, next) => next() };
```
Giả lập `upload.single('image')` của Multer nhưng không làm gì (chỉ gọi `next()`), để route `POST /api/recipes` không lỗi khi chưa cài Multer. Người 4 thay bằng cấu hình Multer thật (các bước ghi trong comment của file).

## Các controller/route khung

### `categoryController.js` / `categoryRoutes.js`

```js
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json(categories);
});
```
Lấy tất cả loại món, sắp xếp theo tên A→Z (`1` = tăng dần). Lead làm sẵn vì form đăng món (Người 4) và bộ lọc (Người 2) đều cần.

```js
router.get('/', getCategories);
router.post('/', protect, authorize('admin'), createCategory);
```
GET ai cũng gọi được; thêm/sửa/xóa chỉ admin (`protect` → `authorize('admin')`).

### `recipeController.js` – phần Lead làm sẵn

```js
const recipes = await Recipe.find({ status: 'approved' })
  .populate('category', 'name')
  .populate('author', 'name')
  .sort({ createdAt: -1 });
```
- Chỉ lấy món **đã duyệt**.
- `.populate('category', 'name')`: thay id loại món bằng object `{ _id, name }`; tham số 2 = chỉ lấy trường `name`.
- `.populate('author', 'name')`: chỉ lấy tên tác giả (không lộ email).
- `.sort({ createdAt: -1 })`: mới nhất trước (`-1` = giảm dần).

```js
const recipe = await Recipe.findById(req.params.id).populate(...);
if (!recipe) return res.status(404).json(...);
if (recipe.status !== 'approved' && !isOwnerOrAdmin(recipe.author, req.user)) {
  return res.status(404).json(...);
}
```
- `req.params.id`: phần `:id` trên URL.
- Món chưa duyệt: chỉ tác giả hoặc admin xem được (`req.user` có nhờ `optionalAuth`). Người khác nhận 404 như thể món không tồn tại.

### `recipeRoutes.js` – thứ tự route

```js
router.get('/', ctrl.getRecipes);
router.get('/search-by-ingredients', ...);
router.get('/top-rated', ...);
router.get('/mine', protect, ...);
router.get('/admin/all', protect, authorize('admin'), ...);
router.get('/:id', optionalAuth, ctrl.getRecipeById);
```
Express so khớp **từ trên xuống**. Nếu `/:id` đứng trước thì `GET /api/recipes/mine` sẽ hiểu `mine` là id → lỗi. Vì vậy các đường dẫn cố định luôn đặt trước `/:id`.

```js
router.post('/', protect, upload.single('image'), ctrl.createRecipe);
```
Chuỗi middleware: phải đăng nhập → nhận file ảnh từ field `image` → controller tạo món.

### `favoriteRoutes.js`, `mealPlanRoutes.js`

```js
router.use(protect);
```
Áp `protect` cho **mọi** route phía dưới trong file → không phải viết lại ở từng dòng.

### `reviewController.js`, `favoriteController.js`, `mealPlanController.js`
Chỉ có comment mô tả API cần làm + `notImplemented(...)`. Người phụ trách thay bằng code thật.

## `seed/seed.js`

```js
require('dotenv').config({ quiet: true });
await mongoose.connect(process.env.MONGO_URI);
```
Script chạy riêng (không qua `server.js`) nên phải tự đọc `.env` và tự kết nối DB.

```js
await Promise.all([User.deleteMany(), Category.deleteMany(), ...]);
```
Xóa sạch dữ liệu cũ của 5 collection, chạy song song (`Promise.all`) cho nhanh. **Cẩn thận**: không chạy seed lên DB thật đang có dữ liệu quan trọng.

```js
const [admin, member1, member2] = await User.create([ ... ]);
```
- Dùng `create` (không dùng `insertMany`) vì `create` gọi `save()` cho từng user → chạy hook mã hóa mật khẩu. `insertMany` bỏ qua hook → mật khẩu lưu dạng thường → không đăng nhập được.
- Destructuring mảng để lấy từng user ra dùng làm `author`.

```js
const categories = await Category.insertMany([...]);
const cat = Object.fromEntries(categories.map((c) => [c.name, c._id]));
```
Tạo loại món rồi đổi thành object `{ 'Món chính': id, ... }` để gán `category: cat['Món xào']` cho dễ đọc.

```js
await Recipe.insertMany([...]);
```
Tạo 6 công thức mẫu: 5 món `approved`, 1 món `pending` (để test chức năng duyệt của admin). Giữ lại kết quả (`const recipes = ...`) và đổi thành object `{ 'tên món': id }` để gắn đánh giá mẫu.

```js
const reviews = await Review.create([ ... ]);
```
Tạo 3 đánh giá mẫu **thật** (2 cho "Trứng chiên cà chua", 1 cho "Canh chua cá lóc"). Không gán cứng `avgRating` trên món: nếu gán cứng mà không có bản ghi `Review`, lần đầu có người đánh giá thì server tính lại từ collection `Review` và điểm bị "nhảy" (vd 4.5 điểm/2 lượt thành 5 điểm/1 lượt).

```js
const stats = {};
reviews.filter((rv) => !rv.isHidden).forEach(...);
await Promise.all(Object.entries(stats).map(([id, s]) => Recipe.findByIdAndUpdate(id, { avgRating, ratingCount })));
```
Cộng điểm theo từng món (bỏ đánh giá bị ẩn), rồi lưu `avgRating` (làm tròn 1 chữ số) và `ratingCount` vào món, cùng cách tính với `updateRecipeRating` của Người 3. Nhờ vậy dữ liệu mẫu luôn khớp với điểm server tính sau này.

```js
await mongoose.disconnect();
```
Ngắt kết nối để script tự kết thúc.

```js
seed().catch((err) => { console.error('Seed lỗi:', err); process.exit(1); });
```
Có lỗi thì in ra và thoát với mã lỗi.
