# Sổ tay công thức nấu ăn

Ứng dụng web chia sẻ công thức nấu ăn. Mỗi công thức gồm nguyên liệu, các bước làm và ảnh minh họa. Người dùng tìm món theo tên hoặc theo nguyên liệu đang có, đánh giá món, lưu món yêu thích và lập thực đơn cho cả tuần kèm danh sách đi chợ.

**Công nghệ:** React 18 (Vite), React Router 6, Redux Toolkit, Context API, Axios; Node.js, Express 4, MongoDB, Mongoose, JWT, bcrypt, Multer.

**Bản chạy thử:** https://btl-web-rouge.vercel.app (API: https://so-tay-cong-thuc-nau-an.onrender.com/api/health)

> Server dùng gói Free của Render: sau 15 phút không có truy cập, server tạm dừng; lần truy cập đầu tiên sau đó mất khoảng 50 giây. Ảnh do người dùng tải lên bị mất khi server khởi động lại. Mỗi lần merge vào `main`, Render và Vercel tự deploy lại.

---

## Mục lục

1. [Cài đặt và chạy](#1-cài-đặt-và-chạy)
2. [Tài khoản demo và dữ liệu mẫu](#2-tài-khoản-demo-và-dữ-liệu-mẫu)
3. [Kiến trúc và cấu trúc thư mục](#3-kiến-trúc-và-cấu-trúc-thư-mục)
4. [Danh sách API và phân quyền](#4-danh-sách-api-và-phân-quyền)
5. [Thành viên và phân công](#5-thành-viên-và-phân-công)
6. [Quá trình phát triển](#6-quá-trình-phát-triển)
7. [Quy ước code](#7-quy-ước-code)
8. [Tài liệu giải thích code](#8-tài-liệu-giải-thích-code)

---

## 1. Cài đặt và chạy

**Yêu cầu:** Node.js 20 trở lên, Git, MongoDB (cài trên máy hoặc dùng cluster miễn phí trên [MongoDB Atlas](https://www.mongodb.com/atlas)).

```bash
# 1. Tải code
git clone https://github.com/NaynCantDev/BTL_Web.git
cd BTL_Web

# 2. Server
cd server
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
#   sửa MONGO_URI và JWT_SECRET trong .env
npm run seed                # tạo dữ liệu mẫu và tài khoản demo
npm run dev                 # http://localhost:5000

# 3. Client (mở terminal thứ hai)
cd client
npm install
npm run dev                 # http://localhost:5173
```

Kiểm tra server: http://localhost:5000/api/health trả về `{"status":"ok"}`. Khi chạy ở máy, client không cần file `.env` vì Vite đã chuyển tiếp `/api` sang cổng 5000.

| Lỗi | Cách xử lý |
|-----|------------|
| `Lỗi kết nối MongoDB` | MongoDB chưa chạy hoặc `MONGO_URI` sai. Với Atlas, thêm IP `0.0.0.0/0` trong *Network Access*. |
| Web báo lỗi 500/504 khi tải món | Server chưa chạy. Kiểm tra terminal của server. |
| `EADDRINUSE: 5000` | Cổng 5000 đang bị dùng. Tắt server cũ hoặc đổi `PORT` trong `.env` và proxy trong `client/vite.config.js`. |

---

## 2. Tài khoản demo và dữ liệu mẫu

Lệnh `npm run seed` (thư mục `server`) **xóa toàn bộ dữ liệu cũ** rồi tạo dữ liệu mẫu:

| Vai trò | Email | Mật khẩu |
|---------|-------|----------|
| Admin | `admin@demo.com` | `123456` |
| Thành viên | `an@demo.com` | `123456` |
| Thành viên | `binh@demo.com` | `123456` |
| Khách | không cần đăng nhập | |

Dữ liệu gồm 6 loại món, 6 công thức (5 đã duyệt, 1 chờ duyệt để kiểm tra chức năng duyệt) và 3 đánh giá; điểm trung bình của món được tính từ các đánh giá này. Dữ liệu mẫu mới được bổ sung vào `server/src/seed/seed.js`, không sửa tay trong database.

---

## 3. Kiến trúc và cấu trúc thư mục

Ứng dụng tách hai phần độc lập, giao tiếp qua REST API dạng JSON:

- **Client** (React, deploy trên Vercel): giao diện, định tuyến phía trình duyệt. Trạng thái đăng nhập dùng Context API; thực đơn tuần dùng Redux Toolkit.
- **Server** (Express, deploy trên Render): xác thực bằng JWT, kiểm tra quyền, xử lý nghiệp vụ, lưu dữ liệu vào MongoDB Atlas.

```
BTL_Web/
├── README.md
├── docs/
│   ├── quy-trinh-github.md     # Quy trình làm việc với GitHub của nhóm
│   └── giai-thich/             # Giải thích code từng phần
├── server/                     # API: Express + MongoDB
│   ├── .env.example
│   ├── uploads/                # Ảnh tải lên (không commit)
│   └── src/
│       ├── server.js           # Điểm khởi động
│       ├── app.js              # Cấu hình Express, gắn routes
│       ├── config/db.js        # Kết nối MongoDB
│       ├── models/             # User, Category, Recipe, Review, MealPlan
│       ├── middleware/         # auth (protect, authorize), errorHandler, upload
│       ├── controllers/        # Xử lý nghiệp vụ theo nhóm API
│       ├── routes/             # Khai báo URL -> controller
│       ├── utils/              # generateToken, asyncHandler, ownership
│       └── seed/seed.js        # Dữ liệu mẫu
└── client/                     # Giao diện: React + Vite
    ├── index.html
    ├── public/images/          # Ảnh mẫu của dữ liệu seed
    └── src/
        ├── main.jsx            # Gắn Redux Provider, Router, AuthProvider
        ├── App.jsx
        ├── index.css           # Style chung
        ├── api/                # axiosClient và các hàm gọi API
        ├── context/            # AuthContext
        ├── hooks/              # useAuth, useDebounce, useCountdown
        ├── routes/             # AppRoutes, ProtectedRoute
        ├── store/              # Redux Toolkit (thực đơn tuần)
        ├── components/         # layout, common, recipe, review
        ├── pages/              # Các trang, chia theo nhóm chức năng
        └── utils/              # constants, imageUrl
```

---

## 4. Danh sách API và phân quyền

| Method | URL | Vai trò | Mã trả về | Người thực hiện |
|--------|-----|---------|-----------|-----------------|
| POST | `/api/auth/register` | Khách | 201, 400, 409 | Hoàng |
| POST | `/api/auth/login` | Khách | 200, 400, 401 | Hoàng |
| GET | `/api/auth/me` | Thành viên, Admin | 200, 401 | Hoàng |
| PUT | `/api/auth/me` | Thành viên, Admin | 200, 400, 401 | Hoàng |
| GET | `/api/categories` | Tất cả | 200 | Hoàng |
| POST/PUT/DELETE | `/api/categories[/:id]` | Admin | 201/200, 400, 401, 403, 404, 409 | Phúc |
| GET | `/api/recipes` | Tất cả | 200 | Hoàng (cơ bản), Phúc (lọc, phân trang) |
| GET | `/api/recipes/search-by-ingredients?ingredients=a,b` | Tất cả | 200, 400 | Phúc |
| GET | `/api/recipes/top-rated` | Tất cả | 200 | Nhật |
| GET | `/api/recipes/:id` | Tất cả (món chưa duyệt: chủ món, Admin) | 200, 400, 404 | Hoàng |
| GET | `/api/recipes/mine` | Thành viên | 200, 401 | Hải |
| POST | `/api/recipes` | Thành viên | 201, 400, 401 | Hải |
| PUT | `/api/recipes/:id` | Chủ món | 200, 400, 401, 403, 404 | Hải |
| DELETE | `/api/recipes/:id` | Chủ món, Admin | 200, 401, 403, 404 | Hải |
| GET | `/api/recipes/admin/all?status=pending` | Admin | 200, 401, 403 | Hải |
| PATCH | `/api/recipes/:id/status` | Admin | 200, 400, 401, 403, 404 | Hải |
| GET | `/api/reviews/recipe/:recipeId` | Tất cả | 200 | Nhật |
| POST | `/api/reviews/recipe/:recipeId` | Thành viên | 201, 400, 401, 404, 409 | Nhật |
| PUT | `/api/reviews/:id` | Chủ đánh giá | 200, 400, 401, 403, 404 | Nhật |
| DELETE | `/api/reviews/:id` | Chủ đánh giá, Admin | 200, 401, 403, 404 | Nhật |
| GET | `/api/reviews` | Admin | 200, 401, 403 | Nhật |
| PATCH | `/api/reviews/:id/visibility` | Admin | 200, 401, 403, 404 | Nhật |
| GET/POST/DELETE | `/api/favorites[/:recipeId]` | Thành viên | 200/201, 401, 404 | Nhật |
| GET/PUT | `/api/meal-plan` | Thành viên | 200, 400, 401 | Hoàn |

**Mã lỗi chung:** `400` dữ liệu không hợp lệ, `401` chưa đăng nhập hoặc token hết hạn, `403` không đủ quyền, `404` không tìm thấy, `409` trùng dữ liệu, `500` lỗi server. Mọi lỗi trả về dạng `{ "message": "..." }`.

### Ma trận phân quyền

| Chức năng | Khách | Thành viên | Admin |
|-----------|:-----:|:----------:|:-----:|
| Xem, tìm, lọc công thức | Có | Có | Có |
| Tìm theo nguyên liệu | Có | Có | Có |
| Đăng ký, đăng nhập | Có | | |
| Đăng công thức | Không | Có | Có |
| Sửa, xóa công thức | Không | Chỉ món của mình | Xóa mọi món |
| Đánh giá và bình luận (1 lần/món) | Không | Có | Có |
| Lưu món yêu thích | Không | Có | Có |
| Thực đơn tuần, danh sách đi chợ | Không | Có | Có |
| Duyệt công thức | Không | Không | Có |
| Ẩn bình luận vi phạm | Không | Không | Có |
| Quản lý loại món | Không | Không | Có |
| Thống kê món đánh giá cao nhất | Không | Không | Có |

Quyền được kiểm tra ở server; client chỉ ẩn nút cho phù hợp, không thay thế kiểm tra ở server.

```js
// server/src/middleware/auth.js
router.get('/', handler);                                           // Khách gọi được
router.get('/:id', optionalAuth, handler);                          // Có token thì có req.user
router.post('/', protect, handler);                                 // Bắt buộc đăng nhập (401)
router.patch('/:id/status', protect, authorize('admin'), handler);  // Chỉ admin (403)

// server/src/utils/ownership.js
if (!isOwner(recipe.author, req.user)) {
  return res.status(403).json({ message: 'Bạn chỉ được sửa công thức của mình' });
}
```

---

## 5. Thành viên và phân công

| Vai trò | Họ tên | GitHub | Phạm vi phụ trách |
|---------|--------|--------|-------------------|
| Lead (Người 1) | Nguyễn Tiến Hoàng - Tech lead | `NaynCantDev` | Khung dự án, xác thực và phân quyền, giao diện chung, dữ liệu mẫu, review và merge PR, deploy |
| Người 2 | Trần Đình Phúc | `callmegh207` | Tìm kiếm, bộ lọc, tìm theo nguyên liệu, quản lý loại món |
| Người 3 | Vũ Nguyễn Minh Nhật | `minhnhat140907-prog` | Đánh giá, điểm trung bình, yêu thích, kiểm duyệt bình luận, thống kê |
| Người 4 | Nguyễn Xuân Hải | `ngxhai07-cmd` | Đăng, sửa, xóa công thức, tải ảnh, duyệt công thức, giao diện responsive |
| Người 5 | Vũ Khải Hoàn | `NopeGvc` | Thực đơn tuần, danh sách đi chợ, chế độ nấu từng bước |

### Lead (Người 1) - Nguyễn Tiến Hoàng

- Khung client và server, kết nối MongoDB, xử lý lỗi tập trung (`asyncHandler`, `errorHandler`), script seed.
- Đăng ký, đăng nhập bằng JWT; mật khẩu băm bằng bcrypt; `GET/PUT /api/auth/me`.
- Middleware `protect`, `optionalAuth`, `authorize` và hàm `isOwner`, `isOwnerOrAdmin`.
- Client: `AuthContext` và `useAuth`; Axios interceptor tự gắn token và tự đăng xuất khi nhận `401`; định tuyến theo vai trò (`ProtectedRoute`, `GuestRoute`), trang 403/404.
- Giao diện chung: Navbar responsive, trang chủ, trang hồ sơ.
- Review và merge 14 PR; deploy server lên Render, client lên Vercel, database lên MongoDB Atlas.

### Người 2 - Trần Đình Phúc

- `GET /api/recipes` hỗ trợ tìm theo tên, lọc theo loại món, độ khó, thời gian nấu và phân trang. Từ khóa được escape trước khi đưa vào biểu thức chính quy, nên ký tự đặc biệt như `(`, `*` không gây lỗi server.
- `GET /api/recipes/search-by-ingredients` dùng Aggregation Pipeline: lọc món chứa ít nhất một nguyên liệu, đếm số nguyên liệu khớp bằng `$setIntersection`, sắp xếp theo số khớp rồi theo điểm; thông tin tác giả chỉ trả về tên.
- Admin thêm, sửa, xóa loại món; chặn trùng tên không phân biệt hoa thường (`409`), chặn xóa loại đang được dùng (`400`).
- Client: hook `useDebounce` để không gọi API mỗi lần gõ phím; trang danh sách có bộ lọc kết hợp và chế độ tìm theo nguyên liệu dạng thẻ; trang quản lý loại món.

### Người 3 - Vũ Nguyễn Minh Nhật

- Đánh giá 1-5 sao kèm bình luận; mỗi người một đánh giá cho một món, chặn bằng kiểm tra ở controller và unique index trên `(recipe, user)` (`409`). Muốn đánh giá lại thì sửa đánh giá cũ.
- Điểm trung bình và số lượt đánh giá tính lại bằng Aggregation (`$group`, `$avg`) sau mọi thao tác tạo, sửa, xóa, ẩn.
- Lưu món yêu thích bằng `$addToSet` và `$pull`.
- Admin ẩn hoặc hiện bình luận vi phạm; thống kê món có điểm cao nhất.
- Client: component chấm sao, khu vực đánh giá trên trang chi tiết, trang yêu thích, trang quản lý đánh giá.

### Người 4 - Nguyễn Xuân Hải

- Đăng, sửa, xóa công thức; dữ liệu gửi bằng `FormData`, nguyên liệu và các bước được kiểm tra trước khi lưu. Chỉ chủ món được sửa (`403` nếu không phải); sửa xong món quay về trạng thái chờ duyệt.
- Tải ảnh bằng Multer: chỉ nhận JPEG, PNG, WebP, tối đa 2 MB.
- Xóa món thì xóa luôn đánh giá của món và bỏ món khỏi danh sách yêu thích của mọi người.
- Admin duyệt hoặc từ chối công thức mới.
- Client: form có danh sách nguyên liệu và các bước thêm, bớt động, xem trước ảnh; trang "Món của tôi"; trang duyệt món. Nâng cấp giao diện chung cho PC và điện thoại, trang chủ và thẻ món theo bản thiết kế.

### Người 5 - Vũ Khải Hoàn

- Thực đơn 7 ngày x 3 bữa quản lý bằng Redux Toolkit (`createSlice`, `createAsyncThunk`), lưu trên server nên tải lại trang không mất dữ liệu. Đăng xuất thì xóa thực đơn trong store.
- Server chỉ nhận món đã duyệt hoặc món của chính người dùng; món không còn hợp lệ được bỏ khỏi thực đơn thay vì làm lỗi cả thực đơn.
- Danh sách đi chợ gộp nguyên liệu cùng tên và cùng đơn vị bằng `reduce`, nhân theo tỉ lệ khẩu phần.
- Phần nâng cao: chỉnh khẩu phần, chế độ nấu từng bước có đồng hồ đếm ngược (hook `useCountdown`), tổng calo, in thực đơn.

---

## 6. Quá trình phát triển

Nhóm làm việc theo mô hình **GitHub Flow**: `main` luôn ở trạng thái chạy được; mỗi chức năng phát triển trên một nhánh riêng, gửi Pull Request, Lead review rồi merge bằng merge commit để giữ nguyên lịch sử commit của từng người. Quy trình chi tiết: [`docs/quy-trinh-github.md`](docs/quy-trinh-github.md).

### Các giai đoạn

| Thời gian | Giai đoạn | Kết quả |
|-----------|-----------|---------|
| 03/12/2026 | Khởi tạo | Lead dựng khung client, server, model, xác thực, phân quyền; khai báo sẵn toàn bộ route và hàm giữ chỗ cho từng thành viên để giảm xung đột |
| 04/12/2026 | Phát triển song song | Các thành viên mở PR #1-#5, #7 trên nhánh riêng: đánh giá, đăng công thức, giao diện, thực đơn tuần |
| 05/12/2026 | Deploy | Server lên Render, client lên Vercel, database lên MongoDB Atlas (PR #6, #9, #10) |
| 05-08/12/2026 | Review và hoàn thiện | Review từng PR, yêu cầu sửa khi phát hiện lỗi, kiểm tra lại rồi merge #7, #11, #12 |
| 08/12/2026 | Hoàn thành | Toàn bộ API hoạt động trên bản deploy |

### Cách kiểm tra trước khi merge

Mỗi PR được kiểm tra theo ba bước:

1. **Đọc code:** đúng phạm vi được giao, đúng quy ước, không lộ dữ liệu người dùng.
2. **Ghép thử với `main`:** không xung đột, client build thành công.
3. **Chạy thử API trên database tạm:** gọi các trường hợp đúng và trường hợp lỗi (ký tự đặc biệt, sai quyền, trùng dữ liệu), sau đó xóa database tạm. Database của bản deploy không bị ảnh hưởng.

PR chưa đạt nhận *Request changes* kèm hướng sửa cụ thể; thành viên sửa trên cùng nhánh, PR tự cập nhật và được kiểm tra lại.

### Kết quả

- 14 Pull Request, 5 thành viên, toàn bộ 24 nhóm API ở mục 4 đã hoạt động.
- Bản deploy: https://btl-web-rouge.vercel.app

---

## 7. Quy ước code

- **Server:** controller bọc bằng `asyncHandler`; lỗi dự đoán được trả về `res.status(4xx).json({ message: '...' })` với đúng mã trạng thái ở mục 4.
- **Phân quyền:** luôn kiểm tra ở server bằng `protect`, `authorize`, `isOwner`.
- **Client:** gọi API qua các file trong `src/api/`; hiển thị lỗi bằng `getErrorMessage(err)`; mỗi trang xử lý đủ ba trạng thái đang tải, lỗi, rỗng.
- **Đăng nhập:** chỉ lấy thông tin qua `useAuth()`, không đọc trực tiếp `localStorage` trong component.
- **CSS:** dùng class chung trong `index.css` và biến màu như `var(--color-primary)`; CSS riêng của trang đặt trong file `.css` cạnh component.
- **Giao diện điện thoại:** kiểm tra ở chiều rộng 375px.
- **Đặt tên:** component `PascalCase.jsx`, hàm và biến `camelCase`, hằng số `UPPER_CASE`.
- **Commit:** `<loại>(<phạm vi>): <mô tả>`, với loại là `feat`, `fix`, `style`, `refactor`, `docs`, `chore`.

---

## 8. Tài liệu giải thích code

Thư mục [`docs/giai-thich/`](docs/giai-thich/README.md) giải thích code theo từng phần (khung dự án, xác thực, phân quyền, Context, Redux, đánh giá, công thức, thực đơn). Mỗi thành viên viết một file cho phần mình phụ trách, dùng cho báo cáo và khi bảo vệ.
