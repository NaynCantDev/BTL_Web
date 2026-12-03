# 03. Server – Đăng nhập, token và phân quyền

## JWT là gì (ngắn gọn)

JWT (JSON Web Token) là chuỗi dạng `xxxxx.yyyyy.zzzzz`:
- phần giữa chứa dữ liệu (`{ id, role, exp }`) – **ai cũng đọc được**, nên không bỏ mật khẩu vào;
- phần cuối là **chữ ký** tạo bằng `JWT_SECRET`. Sửa dữ liệu mà không có secret thì chữ ký sai → server từ chối.

Server **không lưu** token. Mỗi request client gửi token lên, server kiểm tra chữ ký là biết ai đang gọi.

## `utils/generateToken.js`

```js
const jwt = require('jsonwebtoken');

const generateToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};
```
- `jwt.sign(dữ_liệu, khóa_bí_mật, tùy_chọn)`: tạo token.
- Dữ liệu chỉ gồm `id` và `role` – đủ để biết là ai, không chứa thông tin nhạy cảm.
- `expiresIn`: hết hạn sau 7 ngày (đọc từ `.env`, không có thì mặc định `7d`).

## `middleware/auth.js`

### Lấy token từ header

```js
const getTokenFromHeader = (req) => {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  return null;
};
```
- Client gửi header `Authorization: Bearer eyJhbGci...`.
- `|| ''` để không lỗi khi không có header.
- `startsWith('Bearer ')`: đúng định dạng thì `split(' ')[1]` lấy phần token phía sau.
- Sai/không có → `null`.

### Từ token tìm ra user

```js
const getUserFromToken = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return await User.findById(decoded.id);
  } catch (error) {
    return null;
  }
};
```
- `jwt.verify`: kiểm tra chữ ký + hạn dùng. Sai chữ ký hoặc hết hạn → **ném lỗi** → rơi vào `catch` → trả `null`.
- Đúng → `decoded` = `{ id, role, iat, exp }` → tìm user trong DB theo `id`.
- Tìm lại trong DB (không tin hẳn vào `role` trong token) để: user bị xóa thì token cũ hết tác dụng; role đổi thì có hiệu lực ngay.

### `protect` – bắt buộc đăng nhập

```js
const protect = async (req, res, next) => {
  const token = getTokenFromHeader(req);
  if (!token) {
    return res.status(401).json({ message: 'Bạn cần đăng nhập để thực hiện chức năng này' });
  }
  const user = await getUserFromToken(token);
  if (!user) {
    return res.status(401).json({ message: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn' });
  }
  req.user = user;
  next();
};
```
- Middleware có 3 tham số `(req, res, next)`; gọi `next()` = cho đi tiếp tới controller.
- Không có token → **401 Unauthorized** (chưa xác thực).
- Token sai/hết hạn/user không còn → 401.
- Hợp lệ → gắn `req.user` để controller phía sau biết ai đang gọi (vd `req.user._id`).
- `return res...` để dừng hàm, không chạy `next()` nữa.

### `optionalAuth` – đăng nhập hay không đều được

```js
const optionalAuth = async (req, res, next) => {
  const token = getTokenFromHeader(req);
  if (token) {
    const user = await getUserFromToken(token);
    if (user) req.user = user;
  }
  next();
};
```
Dùng cho API mà Khách cũng gọi được nhưng **kết quả khác nhau theo người gọi**. Ví dụ `GET /api/recipes/:id`: món đang chờ duyệt chỉ tác giả/admin xem được. Token sai thì vẫn coi như Khách, không báo lỗi.

### `authorize` – giới hạn vai trò

```js
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Bạn không có quyền thực hiện thao tác này' });
    }
    next();
  };
};
```
- `...roles`: nhận nhiều tham số thành mảng, vd `authorize('admin')` → `roles = ['admin']`.
- Hàm trả về **một middleware** (hàm lồng hàm) → mỗi route tự chọn vai trò.
- Không đúng vai trò → **403 Forbidden** (đã biết là ai nhưng không có quyền). Phân biệt với 401 (chưa biết là ai).
- Phải đặt **sau** `protect`: `router.post('/', protect, authorize('admin'), createCategory)`.

## `controllers/authController.js`

```js
const toPublicUser = (user) => ({ _id: user._id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt });
```
Chọn lọc các trường an toàn để trả về client (không có password, favorites...).

### `register` – `POST /api/auth/register`

```js
const { name, email, password } = req.body;
```
Lấy dữ liệu client gửi lên (nhờ `express.json()`).

```js
if (!name || !email || !password) return res.status(400).json({ ... });
if (password.length < 6) return res.status(400).json({ ... });
```
Kiểm tra dữ liệu → thiếu/sai trả **400 Bad Request**.

```js
const existed = await User.findOne({ email: email.toLowerCase().trim() });
if (existed) return res.status(409).json({ message: 'Email này đã được đăng ký' });
```
Kiểm tra email đã có chưa → **409 Conflict**. (Unique index vẫn là lớp chặn cuối nếu 2 request đến cùng lúc.)

```js
const user = await User.create({ name, email, password });
```
- Tạo user. **Không** lấy `role` từ `req.body` → người dùng không thể tự gửi `role: 'admin'` để thành admin.
- `pre('save')` tự mã hóa mật khẩu.

```js
res.status(201).json({ token: generateToken(user), user: toPublicUser(user) });
```
**201 Created** + token → đăng ký xong là đăng nhập luôn.

### `login` – `POST /api/auth/login`

```js
const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
```
Tìm theo email; `+password` để lấy thêm trường mật khẩu (vì schema đặt `select: false`).

```js
if (!user || !(await user.matchPassword(password))) {
  return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
}
```
Không có user **hoặc** sai mật khẩu → cùng 1 câu báo lỗi, để kẻ xấu không dò được email nào đã đăng ký.

```js
res.json({ token: generateToken(user), user: toPublicUser(user) });
```
Đúng → trả token (mặc định 200).

### `getMe` – `GET /api/auth/me`

```js
res.json({ user: toPublicUser(req.user) });
```
`protect` đã tìm sẵn user và gắn vào `req.user` → chỉ cần trả về. Client gọi khi tải lại trang để biết token còn hợp lệ.

### `updateMe` – `PUT /api/auth/me`

```js
const user = await User.findById(req.user._id).select('+password');
```
Lấy user kèm mật khẩu để kiểm tra mật khẩu cũ.

```js
if (name !== undefined) { if (!name.trim()) return 400; user.name = name.trim(); }
```
Có gửi `name` thì cập nhật, không cho để trống.

```js
if (newPassword) {
  if (!currentPassword || !(await user.matchPassword(currentPassword))) return 400 'Mật khẩu hiện tại không đúng';
  if (newPassword.length < 6) return 400;
  user.password = newPassword;
}
```
Muốn đổi mật khẩu phải nhập đúng mật khẩu hiện tại. Gán mật khẩu mới dạng thường – `pre('save')` sẽ mã hóa vì `isModified('password')` = true.
(Trả 400 chứ không phải 401, vì 401 làm client tưởng token hết hạn và tự đăng xuất.)

```js
await user.save();
res.json({ user: toPublicUser(user) });
```
Lưu (dùng `save()` để chạy hook mã hóa và validate) rồi trả user mới.

### `asyncHandler(...)`
Mọi controller được bọc bằng `asyncHandler` → nếu có lỗi bất ngờ (mất kết nối DB...) sẽ chuyển sang `errorHandler` thay vì làm treo request. Xem file 04.

## `routes/authRoutes.js`

```js
router.post('/register', register);      // Khách
router.post('/login', login);            // Khách
router.get('/me', protect, getMe);       // Đã đăng nhập
router.put('/me', protect, updateMe);    // Đã đăng nhập
```
Middleware chạy **theo thứ tự từ trái sang phải**: `protect` chạy trước, hợp lệ mới tới `getMe`.

## Bảng mã trạng thái phần đăng nhập

| API | Thành công | Lỗi |
|-----|-----------|-----|
| `POST /api/auth/register` | 201 | 400 thiếu/sai dữ liệu, 409 trùng email |
| `POST /api/auth/login` | 200 | 400 thiếu dữ liệu, 401 sai email/mật khẩu |
| `GET /api/auth/me` | 200 | 401 chưa đăng nhập / token hết hạn |
| `PUT /api/auth/me` | 200 | 400 dữ liệu sai / mật khẩu cũ sai, 401 |
| Route có `authorize('admin')` | – | 403 khi không phải admin |
