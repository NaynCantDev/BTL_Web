# Giải thích code (phần Lead)

Thư mục này giải thích **từng dòng / từng khối code** do Lead viết (trừ CSS), để cả nhóm đọc hiểu và để trả lời khi bảo vệ.

| File | Nội dung |
|------|----------|
| [01-server-khoi-dong.md](01-server-khoi-dong.md) | `package.json`, `.env`, `server.js`, `config/db.js`, `app.js` |
| [02-server-models.md](02-server-models.md) | Các model Mongoose + lý do chọn lồng (embed) hay tham chiếu (ref) |
| [03-server-auth.md](03-server-auth.md) | JWT, middleware `protect` / `optionalAuth` / `authorize`, `authController`, `authRoutes` |
| [04-server-khung-chung.md](04-server-khung-chung.md) | `errorHandler`, `asyncHandler`, `ownership`, `notImplemented`, các route khung, `seed.js` |
| [05-client-khoi-dong.md](05-client-khoi-dong.md) | `package.json`, `vite.config.js`, `index.html`, `main.jsx`, `App.jsx` |
| [06-client-api.md](06-client-api.md) | `axiosClient` (interceptor gắn token), các file `*Api.js` |
| [07-client-dang-nhap-phan-quyen.md](07-client-dang-nhap-phan-quyen.md) | `AuthContext`, `useAuth`, `ProtectedRoute`, `GuestRoute`, `AppRoutes` + sơ đồ luồng |
| [08-client-giao-dien-chung.md](08-client-giao-dien-chung.md) | `Layout`, `Navbar`, `Footer`, `Loading`, `TodoPage`, `RecipeCard`, `utils/*` |
| [09-client-cac-trang.md](09-client-cac-trang.md) | Login, Register, Profile, Home, 403/404, danh sách & chi tiết công thức, Admin |
| [10-client-redux-va-hook.md](10-client-redux-va-hook.md) | Redux store, `mealPlanSlice` (khung), `useDebounce` (khung) |

## Tóm tắt luồng đăng nhập trong 30 giây

1. Người dùng nhập email/mật khẩu → `LoginPage` gọi `login()` của `AuthContext`.
2. `AuthContext` gọi `POST /api/auth/login` → server kiểm tra mật khẩu bằng `bcrypt.compare` → trả về `{ token, user }`.
3. Client lưu `token` vào `localStorage`, lưu `user` vào state của Context → toàn bộ giao diện biết đã đăng nhập.
4. Mỗi request sau đó, `axiosClient` tự gắn header `Authorization: Bearer <token>`.
5. Ở server, middleware `protect` giải mã token → tìm user → gắn vào `req.user`; `authorize('admin')` chặn người không phải admin (403).
6. Tải lại trang: `AuthContext` thấy còn token → gọi `GET /api/auth/me` để lấy lại user. Token hết hạn → server trả 401 → client tự đăng xuất.
