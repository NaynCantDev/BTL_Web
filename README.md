# 🍲 Sổ tay công thức nấu ăn

Cộng đồng chia sẻ công thức nấu ăn: mỗi công thức có nguyên liệu, các bước làm kèm ảnh; người dùng tìm món theo nguyên liệu đang có và lập thực đơn cho cả tuần.

**Công nghệ:** React 18 (Vite) · React Router 6 · Redux Toolkit · Context API · Axios · Node.js + Express 4 · MongoDB + Mongoose · JWT · bcrypt · Multer

**Bản chạy thử (deploy):** https://btl-web-rouge.vercel.app · API: https://so-tay-cong-thuc-nau-an.onrender.com/api/health

> Server dùng gói Free của Render: sau 15 phút không ai truy cập sẽ "ngủ", lần mở đầu tiên mất khoảng 50 giây để thức dậy (không cần deploy lại). Ảnh upload sẽ mất khi server khởi động lại. Mỗi lần merge vào `main`, Render và Vercel tự deploy lại.

---

## Mục lục

1. [Cài đặt và chạy](#1-cài-đặt-và-chạy)
2. [Tài khoản demo & script seed](#2-tài-khoản-demo--script-seed)
3. [Cấu trúc thư mục](#3-cấu-trúc-thư-mục)
4. [Danh sách API & ma trận phân quyền](#4-danh-sách-api--ma-trận-phân-quyền)
5. [Phân công chi tiết](#5-phân-công-chi-tiết)
6. [Quy trình làm việc với GitHub](#6-quy-trình-làm-việc-với-github-bắt-buộc-đọc)
7. [Quy ước code chung](#7-quy-ước-code-chung)
8. [Tài liệu giải thích code](#8-tài-liệu-giải-thích-code)

---

## 1. Cài đặt và chạy

### Yêu cầu
- **Node.js ≥ 20** (kiểm tra: `node -v`)
- **MongoDB**: cài MongoDB Community trên máy **hoặc** tạo cluster miễn phí trên [MongoDB Atlas](https://www.mongodb.com/atlas)
- **Git**

### Các bước

```bash
# 1. Tải code về
git clone https://github.com/NaynCantDev/BTL_Web.git
cd BTL_Web

# 2. Cài và cấu hình server
cd server
npm install
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
#   -> mở .env, sửa MONGO_URI (nếu dùng Atlas) và JWT_SECRET
npm run seed                # tạo dữ liệu mẫu + tài khoản demo
npm run dev                 # server chạy ở http://localhost:5000

# 3. Mở terminal THỨ HAI, cài và chạy client
cd client
npm install
npm run dev                 # web chạy ở http://localhost:5173
```

Mở trình duyệt: **http://localhost:5173**

> Kiểm tra server: mở http://localhost:5000/api/health → thấy `{"status":"ok"}` là được.
> Khi chạy local client **không cần** file `.env` (Vite đã proxy `/api` sang cổng 5000).

### Lỗi thường gặp

| Lỗi | Cách sửa |
|-----|----------|
| `Lỗi kết nối MongoDB` | Chưa bật MongoDB, hoặc `MONGO_URI` sai. Với Atlas: vào *Network Access* thêm IP `0.0.0.0/0`. |
| Web báo `Request failed with status code 500/504` khi tải món | Server chưa chạy hoặc đã tắt. Kiểm tra terminal server. |
| API trả `501 ... chưa được làm` | Bình thường – chức năng đó chưa có người làm xong. |
| `EADDRINUSE: 5000` | Cổng 5000 đang bị chiếm: tắt server cũ hoặc đổi `PORT` trong `.env` (nhớ đổi cả proxy trong `client/vite.config.js`). |

---

## 2. Tài khoản demo & script seed

Chạy `npm run seed` trong thư mục `server`. Script **xóa sạch** dữ liệu cũ rồi tạo:

| Vai trò | Email | Mật khẩu |
|---------|-------|----------|
| Admin | `admin@demo.com` | `123456` |
| Thành viên | `an@demo.com` | `123456` |
| Thành viên | `binh@demo.com` | `123456` |
| Khách | (không cần đăng nhập) | |

Kèm 6 loại món, 6 công thức mẫu (5 đã duyệt, 1 **chờ duyệt** để test chức năng duyệt của admin) và 3 đánh giá mẫu (điểm trung bình của món được tính từ chính các đánh giá này).

> ⚠️ Mỗi người khi làm phần của mình mà cần thêm dữ liệu mẫu (vd đánh giá mẫu) thì **bổ sung vào `server/src/seed/seed.js`**, không sửa tay trong DB.

---

## 3. Cấu trúc thư mục

```
BTL_Web/
├── README.md
├── docs/giai-thich/            # Giải thích từng dòng code (mỗi người viết phần của mình)
├── server/                     # API: Express + MongoDB
│   ├── .env.example
│   ├── uploads/                # Ảnh upload (không commit ảnh)
│   └── src/
│       ├── server.js           # Điểm khởi động
│       ├── app.js              # Cấu hình Express, gắn routes
│       ├── config/db.js        # Kết nối MongoDB
│       ├── models/             # User, Category, Recipe, Review, MealPlan
│       ├── middleware/         # auth (protect/authorize), errorHandler, upload
│       ├── controllers/        # Xử lý logic từng nhóm API
│       ├── routes/             # Khai báo URL -> controller
│       ├── utils/              # generateToken, asyncHandler, ownership...
│       └── seed/seed.js        # Dữ liệu mẫu
└── client/                     # Giao diện: React + Vite
    ├── index.html
    └── src/
        ├── main.jsx            # Gắn Redux Provider, Router, AuthProvider
        ├── App.jsx
        ├── index.css           # Style chung (biến màu, nút, card, form...)
        ├── api/                # axiosClient + các hàm gọi API theo nhóm
        ├── context/            # AuthContext (thông tin đăng nhập)
        ├── hooks/              # useAuth, useDebounce, ...
        ├── routes/             # AppRoutes (sơ đồ route), ProtectedRoute
        ├── store/              # Redux Toolkit (thực đơn tuần)
        ├── components/         # layout/ (Navbar, Footer), common/ (RecipeCard...)
        ├── pages/              # Mỗi trang 1 file, chia theo nhóm chức năng
        └── utils/              # constants, imageUrl
```

---

## 4. Danh sách API & ma trận phân quyền

Ký hiệu: ✅ đã làm (có trên `main`) · 🔄 đã có PR, đang review (trên `main` vẫn trả `501`) · ⏳ đang chờ người phụ trách (trả `501`)

| Method | URL | Vai trò | Mã trả về | Người làm |
|--------|-----|---------|-----------|-----------|
| POST | `/api/auth/register` | Khách | 201, 400, 409 | ✅ Lead |
| POST | `/api/auth/login` | Khách | 200, 400, 401 | ✅ Lead |
| GET | `/api/auth/me` | Thành viên, Admin | 200, 401 | ✅ Lead |
| PUT | `/api/auth/me` | Thành viên, Admin | 200, 400, 401 | ✅ Lead |
| GET | `/api/categories` | Tất cả | 200 | ✅ Lead |
| POST/PUT/DELETE | `/api/categories[/:id]` | Admin | 201/200, 400, 401, 403, 404, 409 | 🔄 Người 2 (PR #12) |
| GET | `/api/recipes` | Tất cả | 200 | ✅ Lead (cơ bản) → 🔄 Người 2 thêm lọc (PR #12) |
| GET | `/api/recipes/search-by-ingredients?ingredients=a,b` | Tất cả | 200, 400 | 🔄 Người 2 (PR #12) |
| GET | `/api/recipes/top-rated` | Tất cả | 200 | ✅ Người 3 |
| GET | `/api/recipes/:id` | Tất cả (món chưa duyệt: chủ/Admin) | 200, 400, 404 | ✅ Lead |
| GET | `/api/recipes/mine` | Thành viên | 200, 401 | ✅ Người 4 |
| POST | `/api/recipes` | Thành viên | 201, 400, 401 | ✅ Người 4 |
| PUT | `/api/recipes/:id` | Chủ món | 200, 400, 401, 403, 404 | ✅ Người 4 |
| DELETE | `/api/recipes/:id` | Chủ món, Admin | 200, 401, 403, 404 | ✅ Người 4 |
| GET | `/api/recipes/admin/all?status=pending` | Admin | 200, 401, 403 | ✅ Người 4 |
| PATCH | `/api/recipes/:id/status` | Admin | 200, 400, 401, 403, 404 | ✅ Người 4 |
| GET | `/api/reviews/recipe/:recipeId` | Tất cả | 200 | ✅ Người 3 |
| POST | `/api/reviews/recipe/:recipeId` | Thành viên | 201, 400, 401, 404, 409 | ✅ Người 3 |
| PUT | `/api/reviews/:id` | Chủ đánh giá | 200, 400, 401, 403, 404 | ✅ Người 3 |
| DELETE | `/api/reviews/:id` | Chủ đánh giá, Admin | 200, 401, 403, 404 | ✅ Người 3 |
| GET | `/api/reviews` | Admin | 200, 401, 403 | ✅ Người 3 |
| PATCH | `/api/reviews/:id/visibility` | Admin | 200, 401, 403, 404 | ✅ Người 3 |
| GET/POST/DELETE | `/api/favorites[/:recipeId]` | Thành viên | 200/201, 401, 404 | ✅ Người 3 |
| GET/PUT | `/api/meal-plan` | Thành viên | 200, 400, 401 | ✅ Người 5 |

**Ý nghĩa mã lỗi chung:** `400` dữ liệu sai · `401` chưa đăng nhập/token hết hạn · `403` không đủ quyền · `404` không tìm thấy · `409` trùng dữ liệu · `500` lỗi server. Server luôn trả lỗi dạng `{ "message": "..." }`.

### Ma trận phân quyền (chức năng)

| Chức năng | Khách | Thành viên | Admin |
|-----------|:-----:|:----------:|:-----:|
| Xem, tìm, lọc công thức | ✅ | ✅ | ✅ |
| Tìm theo nguyên liệu | ✅ | ✅ | ✅ |
| Đăng ký / đăng nhập | ✅ | – | – |
| Đăng công thức | ❌ | ✅ | ✅ |
| Sửa/xóa công thức | ❌ | Chỉ của mình | Xóa mọi món |
| Đánh giá + bình luận (1 lần/món) | ❌ | ✅ | ✅ |
| Lưu yêu thích | ❌ | ✅ | ✅ |
| Thực đơn tuần, danh sách đi chợ | ❌ | ✅ | ✅ |
| Duyệt công thức | ❌ | ❌ | ✅ |
| Ẩn bình luận vi phạm | ❌ | ❌ | ✅ |
| Quản lý loại món | ❌ | ❌ | ✅ |
| Xem món đánh giá cao nhất (thống kê) | ❌ | ❌ | ✅ |

**Cách dùng middleware phân quyền ở server** (đã viết sẵn trong `server/src/middleware/auth.js`):

```js
router.get('/', handler);                                   // Khách cũng gọi được
router.get('/:id', optionalAuth, handler);                  // Khách gọi được, có token thì có req.user
router.post('/', protect, handler);                         // Phải đăng nhập (401 nếu chưa)
router.patch('/:id/status', protect, authorize('admin'), handler);  // Chỉ admin (403 nếu không phải)
```

**Kiểm tra chủ sở hữu** (dùng `server/src/utils/ownership.js`):

```js
const { isOwner, isOwnerOrAdmin } = require('../utils/ownership');
if (!isOwner(recipe.author, req.user)) {
  return res.status(403).json({ message: 'Bạn chỉ được sửa công thức của mình' });
}
```

**Ở client** (đã có `useAuth`):

```jsx
const { user, isAuthenticated, isAdmin } = useAuth();
{isAuthenticated && <button>Đánh giá</button>}
{user?._id === recipe.author?._id && <button>Sửa</button>}
```

---

## 5. Phân công chi tiết

### Tổng quan

| Thành viên | Phụ trách | Nhánh Git gợi ý |
|-----------|-----------|-----------------|
| **Lead (Người 1)** | Khung dự án, đăng nhập/token, phân quyền route Khách/Thành viên/Admin, AuthContext, style chung, seed, review PR, deploy, ghép báo cáo | `feature/auth`, `chore/...` |
| **Người 2** | Tìm kiếm & bộ lọc, tìm theo nguyên liệu (Aggregation), `useDebounce`, admin quản lý loại món | `feature/search` |
| **Người 3** | Đánh giá 1–5 sao + bình luận, điểm trung bình, yêu thích, admin ẩn bình luận, top món | `feature/review` |
| **Người 4** | Form đăng/sửa món (nguyên liệu & bước thêm/bớt động), upload ảnh, sửa/xóa đúng món của mình, admin duyệt món | `feature/recipe-form` |
| **Người 5** | Thực đơn tuần 7×3 (Redux Toolkit), danh sách đi chợ (reduce), nâng cao: khẩu phần, hẹn giờ nấu, dinh dưỡng, in PDF | `feature/meal-plan` |

> **Đã có sẵn cho tất cả:** models, middleware `protect`/`optionalAuth`/`authorize`, `isOwner`, `asyncHandler`, `errorHandler`, các hàm gọi API ở `client/src/api/*`, `useAuth`, `RecipeCard`, `Loading`, class CSS chung, trang giữ chỗ cho từng người. **Mọi route đã được khai báo** trong `server/src/routes/*` và `client/src/routes/AppRoutes.jsx` → thường bạn **không cần sửa** 2 file `app.js` và `AppRoutes.jsx` (giảm xung đột).
>
> Tìm phần của mình: tìm chữ `NGƯỜI 2` / `NGƯỜI 3`... (hoặc `TODO`) trong toàn bộ project (VS Code: `Ctrl + Shift + F`).

---

### 👤 Người 2 – Tìm kiếm nâng cao & bộ lọc

**Mục tiêu:** khách tìm món theo tên, lọc theo loại món / thời gian nấu / độ khó; tìm theo nhiều nguyên liệu, món khớp nhiều nhất hiện trước.

**Server – file cần sửa:** `server/src/controllers/recipeController.js`, `server/src/controllers/categoryController.js`

1. **Mở rộng `getRecipes`** (hàm đã có): đọc `req.query`:
   - `q` → tìm theo tên: `{ title: { $regex: q, $options: 'i' } }` (`i` = không phân biệt hoa thường)
   - `category` → `{ category: id }`
   - `difficulty` → `easy | medium | hard`
   - `maxTime` → `{ cookTime: { $lte: Number(maxTime) } }`
   - (tùy chọn) `page`, `limit` → `.skip().limit()` và trả thêm tổng số
   - Luôn giữ điều kiện `status: 'approved'`.
2. **Viết `searchByIngredients`** (`GET /api/recipes/search-by-ingredients?ingredients=trứng gà,cà chua`):
   - Tách chuỗi → mảng, `trim()` + `toLowerCase()` từng phần tử (nguyên liệu trong DB lưu chữ thường). Mảng rỗng → `400`.
   - Dùng **Aggregation**:
     ```js
     Recipe.aggregate([
       { $match: { status: 'approved', 'ingredients.name': { $in: list } } },
       { $addFields: {
           matchCount: { $size: { $setIntersection: ['$ingredients.name', list] } },
           totalIngredients: { $size: '$ingredients' },
       } },
       { $sort: { matchCount: -1, avgRating: -1 } },
       { $lookup: { from: 'categories', localField: 'category', foreignField: '_id', as: 'category' } },
       { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
     ]);
     ```
3. **Admin quản lý loại món:** `createCategory` (201, trùng tên 409), `updateCategory` (404 nếu không có), `deleteCategory` (400 nếu còn công thức dùng loại này: `Recipe.exists({ category: id })`).

**Client – file cần sửa:**
- `client/src/hooks/useDebounce.js` – viết hook debounce thật (`useState` + `useEffect` + `setTimeout` + cleanup `clearTimeout`).
- `client/src/pages/recipes/RecipeListPage.jsx` – thay khung `placeholder-box` bằng: ô tìm kiếm (dùng `useDebounce`, 400–500ms), select loại món (`categoryApi.getAll()`), select độ khó, select thời gian (≤15, ≤30, ≤60 phút); và chế độ "Tìm theo nguyên liệu": nhập nguyên liệu → Enter thêm thành tag, bấm ✕ để bỏ → gọi `recipeApi.searchByIngredients(list)` → hiện "Khớp 2/3 nguyên liệu" trên mỗi món.
- (gợi ý) Lưu bộ lọc lên URL bằng `useSearchParams` để F5 không mất.
- `client/src/pages/admin/AdminCategoriesPage.jsx` – bảng loại món + form thêm/sửa/xóa.

**Hoàn thành khi:** gõ tên món không gọi API mỗi phím (xem tab Network), lọc kết hợp được nhiều điều kiện, tìm 3 nguyên liệu thì món khớp 3 đứng trên món khớp 1; admin thêm/sửa/xóa được loại món, thành viên gọi API đó bị 403.

---

### 👤 Người 3 – Đánh giá, điểm trung bình, yêu thích

**Mục tiêu:** thành viên chấm 1–5 sao + bình luận; điểm trung bình & số lượt tự cập nhật; lưu món yêu thích; admin ẩn bình luận vi phạm, xem top món.

> **Về "đánh giá nhiều lần nhưng không spam":** đề yêu cầu *mỗi người 1 lần/món, server chặn lần 2*. Vì vậy: **lần đầu** → tạo mới (`POST`); **muốn đánh giá lại** → **sửa** đánh giá cũ (`PUT`), không tạo bản ghi mới. `POST` lần 2 → `409`. Chống spam thêm: có thể không cho sửa liên tục (vd chỉ cho sửa sau 1 phút: so sánh `updatedAt`).

**Server – file cần sửa:** `server/src/controllers/reviewController.js`, `server/src/controllers/favoriteController.js`, `getTopRated` trong `recipeController.js`

1. `createReview`: kiểm tra món tồn tại & đã duyệt (404), `rating` là số nguyên 1–5 (400), đã có đánh giá của user này cho món này → `409` (kiểm tra bằng `Review.findOne` **và** unique index đã có trong model làm lớp chặn cuối) → tạo → gọi hàm `updateRecipeRating(recipeId)` → `201`.
2. Viết hàm `updateRecipeRating(recipeId)` dùng Aggregation `$match` (bỏ `isHidden`) + `$group` với `$avg` và `$sum` (gợi ý có trong file) → cập nhật `avgRating` (làm tròn 1 chữ số), `ratingCount`. Gọi lại sau **mọi** thao tác tạo/sửa/xóa/ẩn đánh giá.
3. `updateReview` / `deleteReview`: dùng `isOwner` / `isOwnerOrAdmin` (403 nếu không phải).
4. `getRecipeReviews`: lọc `isHidden: false`, `populate('user', 'name')`, mới nhất trước.
5. Admin: `getAllReviews` (populate user + recipe title), `setReviewVisibility`.
6. Yêu thích: `getFavorites` (`User.findById(req.user._id).populate('favorites')`), `addFavorite` (`$addToSet`), `removeFavorite` (`$pull`).
7. `getTopRated`: món `approved`, `ratingCount > 0`, sort `{ avgRating: -1, ratingCount: -1 }`, `limit`.

**Client – file cần sửa/tạo:**
- Tạo `client/src/components/review/StarRating.jsx` (5 ngôi sao bấm chọn được) và `ReviewSection.jsx` (danh sách đánh giá + form) → gắn vào `RecipeDetailPage.jsx` thay khung `placeholder-box`.
- Khách: chỉ xem đánh giá + nút "Đăng nhập để đánh giá". Thành viên đã đánh giá: hiện đánh giá của mình với nút Sửa/Xóa thay cho form tạo mới.
- Sau khi gửi: cập nhật lại điểm trung bình trên trang (tải lại món hoặc dùng số server trả về).
- Nút ❤️ Yêu thích trên `RecipeDetailPage`; trang `client/src/pages/user/FavoritesPage.jsx`.
- `client/src/pages/admin/AdminReviewsPage.jsx` (bảng + nút Ẩn/Hiện) và bảng top món trong `AdminDashboard.jsx`.

**Hoàn thành khi:** đánh giá lần 2 bằng `POST` bị 409 (thử bằng Postman), sửa đánh giá thì điểm trung bình đổi đúng, ẩn bình luận thì không còn hiện & điểm tính lại.

---

### 👤 Người 4 – Đăng/sửa/xóa công thức & upload ảnh

**Mục tiêu:** thành viên đăng/sửa/xóa công thức của mình với danh sách nguyên liệu và các bước thêm/bớt động, kèm ảnh; admin duyệt công thức mới.

**Server – file cần sửa:** `server/src/middleware/upload.js`, các hàm Người 4 trong `server/src/controllers/recipeController.js`

1. `upload.js`: cấu hình Multer (`diskStorage` vào `server/uploads`, tên file `Date.now()-tên-gốc`), `fileFilter` chỉ nhận `image/jpeg|png|webp`, `limits.fileSize` 2MB. Lỗi định dạng → 400 (đã có chỗ bắt `MulterError` trong `errorHandler`; với lỗi `fileFilter` hãy gắn `err.statusCode = 400`).
2. `createRecipe`: dữ liệu gửi bằng **FormData** nên `ingredients`, `steps` là chuỗi → `JSON.parse` (bọc `try/catch`, lỗi → 400). Ảnh: `req.file ? '/uploads/' + req.file.filename : ''`. Gán `author: req.user._id`, `status: 'pending'` (không lấy từ body). → `201`.
3. `updateRecipe`: tìm món (404) → **`isOwner(recipe.author, req.user)` không đúng → 403** → cập nhật các trường; có ảnh mới thì thay ảnh (có thể xóa file cũ bằng `fs.unlink`). Sau khi sửa đặt lại `status: 'pending'` để admin duyệt lại.
4. `deleteRecipe`: `isOwnerOrAdmin` → xóa món + xóa các `Review` của món + bỏ khỏi `favorites` của user (`User.updateMany({}, { $pull: { favorites: id } })`).
5. `getMyRecipes`: `Recipe.find({ author: req.user._id })` mọi trạng thái.
6. Admin: `getAllRecipesForAdmin` (lọc `?status=`), `updateRecipeStatus` (chỉ nhận `approved`/`rejected`, sai → 400).

**Client – file cần sửa:**
- `client/src/pages/recipes/RecipeFormPage.jsx`: form đầy đủ. Nguyên liệu là mảng state `[{ name, quantity, unit }]`: nút "+ Thêm nguyên liệu" (`setIngredients([...ingredients, { name:'', quantity:'', unit:'' }])`), nút ✕ (`filter` theo index), sửa 1 ô (`map`). Bước làm tương tự `[{ content, timer }]`. Chọn ảnh: kiểm tra đuôi và ≤2MB ở client, xem trước bằng `URL.createObjectURL(file)`. Gửi:
  ```js
  const fd = new FormData();
  fd.append('title', title);
  fd.append('ingredients', JSON.stringify(ingredients));
  fd.append('steps', JSON.stringify(steps));
  if (file) fd.append('image', file);
  await recipeApi.create(fd);
  ```
  Chế độ sửa (`/recipes/:id/edit`): tải dữ liệu cũ đổ vào form.
- `client/src/pages/recipes/MyRecipesPage.jsx`: danh sách món của tôi + trạng thái + Sửa/Xóa (hỏi xác nhận).
- Nút Sửa/Xóa trên `RecipeDetailPage.jsx` (biến `isOwner` đã có sẵn).
- `client/src/pages/admin/AdminRecipesPage.jsx`: bảng món chờ duyệt + Duyệt/Từ chối.

**Hoàn thành khi:** đăng nhập `an@demo.com` không sửa/xóa được món của `binh@demo.com` (gọi thẳng API bằng Postman cũng bị 403); upload file `.pdf` hoặc ảnh > 2MB bị server từ chối; món mới không hiện ở trang chủ cho tới khi admin duyệt.

---

### 👤 Người 5 – Thực đơn tuần & phần nâng cao

**Mục tiêu:** lưới thực đơn 7 ngày × 3 bữa quản lý bằng **Redux Toolkit**; sinh danh sách đi chợ gộp nguyên liệu trùng (cùng tên + cùng đơn vị) bằng **reduce**; phần nâng cao.

**Server – file cần sửa:** `server/src/controllers/mealPlanController.js`
- `getMealPlan`: `MealPlan.findOne({ user: req.user._id }).populate('slots.recipe', 'title image ingredients servings calories')`; chưa có → `{ slots: [] }`.
- `saveMealPlan`: kiểm tra `slots` là mảng, mỗi phần tử `day` 0–6, `meal` hợp lệ → `findOneAndUpdate({ user }, { slots }, { upsert: true, new: true, runValidators: true })`.

**Client – file cần sửa:**
- `client/src/store/mealPlanSlice.js`: reducers `setMeal`, `removeMeal`, `changeServings`; `createAsyncThunk` `fetchMealPlan`, `saveMealPlan` + `extraReducers` (pending/fulfilled/rejected); selector `selectShoppingList`:
  ```js
  // gộp theo khóa "tên|đơn vị", nhân theo tỉ lệ khẩu phần
  const list = slots.reduce((acc, slot) => {
    const ratio = slot.servings / slot.recipe.servings;
    slot.recipe.ingredients.forEach((ing) => {
      const key = `${ing.name}|${ing.unit}`;
      acc[key] = acc[key] || { name: ing.name, unit: ing.unit, quantity: 0 };
      acc[key].quantity += ing.quantity * ratio;
    });
    return acc;
  }, {});
  return Object.values(list);
  ```
- `client/src/pages/mealplan/MealPlanPage.jsx`: lưới 7×3 (dùng `DAYS`, `MEALS` trong `utils/constants.js`), mỗi ô chọn món (modal/select tìm món), chọn khẩu phần, nút Lưu. Trên điện thoại hiển thị theo từng ngày (cuộn dọc).
- `client/src/pages/mealplan/ShoppingListPage.jsx`: danh sách đi chợ đã gộp, checkbox đã mua.
- **Nâng cao** (trên `RecipeDetailPage.jsx`):
  - Ô chỉnh khẩu phần → `quantity * (khẩu phần mới / recipe.servings)` (làm tròn hợp lý).
  - Chế độ nấu từng bước: hiện 1 bước/lần, nút Trước/Sau, bước có `timer` thì có đồng hồ đếm ngược (nên viết custom hook `useCountdown`), hết giờ báo bằng âm thanh/thông báo.
  - Dinh dưỡng: tổng calo của thực đơn ngày/tuần từ `recipe.calories × servings`.
  - In thực đơn ra PDF: nút "In" gọi `window.print()`; CSS `@media print` đã có sẵn trong `index.css` (thêm class `no-print` cho phần không muốn in).

**Hoàn thành khi:** F5 không mất thực đơn (đã lưu server), 2 món cùng dùng "trứng gà – quả" được cộng dồn thành 1 dòng, "trứng gà – quả" và "trứng gà – g" là 2 dòng riêng; đăng xuất thì thực đơn trong Redux bị xóa.

---

### 👑 Lead – đã làm & sẽ làm

- [x] Khung dự án client/server, kết nối DB, xử lý lỗi chung, seed dữ liệu
- [x] Đăng ký, đăng nhập, JWT, `GET/PUT /api/auth/me`, mã hóa mật khẩu bcrypt
- [x] Middleware `protect`, `optionalAuth`, `authorize`, tiện ích `isOwner`
- [x] `AuthContext` + `useAuth`, axios interceptor (tự gắn token, tự đăng xuất khi 401)
- [x] Phân quyền route Khách / Thành viên / Admin (`ProtectedRoute`, `GuestRoute`), trang 403/404
- [x] Giao diện chung: `index.html`, `index.css`, Navbar responsive, trang chủ, hồ sơ
- [ ] Review và merge Pull Request của các thành viên
- [x] Deploy: server lên Render, client lên Vercel, CSDL MongoDB Atlas
- [ ] Ghép báo cáo, quay video demo

### Đóng góp cho báo cáo (mỗi người tự chuẩn bị phần mình)

| Người | Mục báo cáo cần viết |
|-------|----------------------|
| Lead | a (giới thiệu), b (kiến trúc, cấu trúc thư mục, sơ đồ route), d (API + ma trận phân quyền), e (Context vs Redux, custom hook), h (kết luận), ghép file |
| Người 2 | c (Recipe + index nguyên liệu, giải thích Aggregation), ảnh trang tìm kiếm (máy tính + điện thoại) |
| Người 3 | c (Review, lý do tách collection + unique index), ảnh đánh giá / admin |
| Người 4 | c (lồng ingredients/steps), luồng upload, ảnh form đăng món |
| Người 5 | e (Redux Toolkit cho thực đơn), ảnh thực đơn / danh sách đi chợ |

---

## 6. Quy trình làm việc với GitHub (BẮT BUỘC ĐỌC)

> Điểm cá nhân tính theo **lịch sử commit**. Commit đều đặn, đúng tài khoản của mình, và **không ai push thẳng vào `main`**.

### 6.1. Cài đặt một lần

```bash
# Đặt tên & email TRÙNG với tài khoản GitHub của bạn (để commit được tính cho bạn)
git config --global user.name "Ten Cua Ban"
git config --global user.email "email-dang-ky-github@example.com"

git clone https://github.com/NaynCantDev/BTL_Web.git
cd BTL_Web
```

Lead sẽ thêm mọi người làm **Collaborator** (Settings → Collaborators) và bật **bảo vệ nhánh `main`** (Settings → Branches → Add rule: *Require a pull request before merging* + *Require approvals: 1*).

### 6.2. Mô hình nhánh

```
main  ──●────────●──────────●────────   (luôn chạy được, chỉ cập nhật qua Pull Request)
         \      /  \        /
          ●──●─●    ●──●──●             feature/search, feature/review, ...
```

| Nhánh | Dùng cho |
|-------|----------|
| `main` | Code ổn định. **Cấm push trực tiếp.** |
| `feature/<tên>` | Chức năng mới, vd `feature/search`, `feature/review-stars` |
| `fix/<tên>` | Sửa lỗi, vd `fix/login-redirect` |
| `docs/<tên>` | Viết tài liệu, vd `docs/giai-thich-search` |

Có thể chia nhỏ: `feature/search-server` xong merge rồi mới làm `feature/search-ui`. **PR nhỏ → review nhanh, ít xung đột.**

### 6.3. Vòng làm việc hằng ngày

```bash
# Bước 1: Cập nhật main mới nhất
git checkout main
git pull origin main

# Bước 2: Tạo nhánh mới từ main
git checkout -b feature/search

# Bước 3: Code... rồi commit nhỏ, thường xuyên
git status                      # LUÔN xem trước mình sắp commit những gì
git add server/src/controllers/recipeController.js
git commit -m "feat(search): lọc công thức theo loại món và độ khó"

# Bước 4: Trước khi đẩy, lấy code mới của main về nhánh mình để xử lý xung đột ở máy mình
git fetch origin
git merge origin/main           # có xung đột -> sửa -> git add -> git commit

# Bước 5: Đẩy nhánh lên GitHub
git push -u origin feature/search     # lần sau chỉ cần: git push
```

### 6.4. Tạo Pull Request (PR)

1. Lên GitHub → hiện nút **"Compare & pull request"** → bấm.
2. `base: main` ← `compare: feature/search`.
3. Tiêu đề: `[Người 2] Tìm kiếm theo nguyên liệu`.
4. Mô tả theo mẫu:
   ```
   ## Đã làm
   - API GET /api/recipes/search-by-ingredients (Aggregation đếm matchCount)
   - Ô tìm kiếm có debounce
   ## Cách test
   1. npm run seed
   2. Vào /recipes, nhập "trứng gà", "cà chua"
   ## Ảnh chụp
   (dán ảnh)
   ## Chưa làm / lưu ý
   - Chưa có phân trang
   ```
5. **Reviewers:** chọn Lead (và 1 bạn khác nếu muốn). Bấm *Create pull request*.

### 6.5. Review & merge

- **Người review** (Lead): kéo nhánh về chạy thử:
  ```bash
  git fetch origin
  git checkout feature/search
  npm install   # nếu có thư viện mới
  ```
  Rồi vào tab *Files changed* bình luận từng dòng → *Approve* hoặc *Request changes*.
- **Người tạo PR** sửa theo góp ý: tiếp tục commit trên **cùng nhánh** rồi `git push` → PR tự cập nhật. Không tạo PR mới.
- Khi được Approve → **Lead merge** bằng **"Create a merge commit"** (KHÔNG chọn *Squash* để giữ nguyên từng commit của bạn trong lịch sử).
- Merge xong:
  ```bash
  git checkout main
  git pull origin main
  git branch -d feature/search              # xóa nhánh ở máy
  git push origin --delete feature/search   # (hoặc bấm "Delete branch" trên GitHub)
  ```

### 6.6. Xử lý xung đột (conflict)

Khi `git merge origin/main` báo `CONFLICT`:

1. Mở file bị xung đột trong VS Code, sẽ thấy:
   ```
   <<<<<<< HEAD
   code của bạn
   =======
   code trên main
   >>>>>>> origin/main
   ```
2. Chọn *Accept Current / Incoming / Both* hoặc sửa tay cho đúng, xóa hết các dòng `<<<<<<<`, `=======`, `>>>>>>>`.
3. Chạy thử lại app, rồi:
   ```bash
   git add <file-da-sua>
   git commit -m "merge: cập nhật từ main"
   git push
   ```
4. Không chắc chắn → **hỏi người viết đoạn code kia** trước khi xóa code của họ.

### 6.7. Quy ước commit message

`<loại>(<phạm vi>): <mô tả ngắn, tiếng Việt được>`

| Loại | Khi nào |
|------|---------|
| `feat` | Thêm chức năng |
| `fix` | Sửa lỗi |
| `style` | Sửa CSS/giao diện |
| `refactor` | Sửa code không đổi chức năng |
| `docs` | Tài liệu, README, file giải thích |
| `chore` | Cấu hình, thư viện, seed |

Ví dụ: `feat(review): chặn đánh giá lần 2 bằng unique index`, `fix(meal-plan): gộp sai nguyên liệu khác đơn vị`.

### 6.8. ⛔ Những điều KHÔNG được làm

- ❌ Push thẳng lên `main`, hoặc `git push --force` lên `main`.
- ❌ Commit `node_modules/`, file `.env`, ảnh trong `server/uploads/` (đã có `.gitignore`, nhưng vẫn phải `git status` trước khi commit).
- ❌ `git add .` khi chưa xem `git status`.
- ❌ Sửa code phần của người khác mà không báo. Cần sửa file dùng chung (`index.css`, `seed.js`, `constants.js`, model) → báo nhóm trước, PR riêng, nhỏ.
- ❌ Dồn cả tuần mới commit 1 lần "update code". Commit nhỏ, mô tả rõ.
- ❌ Đẩy mật khẩu MongoDB Atlas, `JWT_SECRET` thật lên GitHub. Lỡ đẩy → báo Lead để đổi mật khẩu ngay.

---

## 7. Quy ước code chung

- **Server:** controller bọc bằng `asyncHandler`; lỗi dự đoán được thì `return res.status(4xx).json({ message: '...tiếng Việt...' })`; luôn trả đúng mã trạng thái theo bảng ở mục 4.
- **Kiểm tra quyền ở server** (`protect`, `authorize`, `isOwner`). Ẩn nút ở client chỉ để đẹp, không phải bảo mật.
- **Client:** gọi API qua các file trong `src/api/` (đã tự gắn token); hiện lỗi bằng `getErrorMessage(err)`; mỗi trang xử lý đủ 3 trạng thái *đang tải / lỗi / rỗng*.
- **Đăng nhập:** chỉ lấy từ `useAuth()`. Không tự đọc `localStorage` trong component.
- **CSS:** dùng class có sẵn trong `index.css` (`btn`, `btn-primary`, `card`, `badge`, `alert`, `form-group`, `grid`, `table`...) và biến màu `var(--color-primary)`. CSS riêng của bạn → tạo file riêng, vd `src/pages/mealplan/MealPlanPage.css` và `import './MealPlanPage.css'` trong component, **tránh cùng sửa `index.css`** gây xung đột.
- **Giao diện điện thoại:** thử ở chế độ responsive của Chrome (F12 → biểu tượng điện thoại), chiều rộng 375px.
- Đặt tên: component `PascalCase.jsx`, hàm/biến `camelCase`, hằng số `UPPER_CASE`.

---

## 8. Tài liệu giải thích code

Thư mục [`docs/giai-thich/`](docs/giai-thich/README.md) giải thích từng dòng code phần Lead (đăng nhập, phân quyền, Context, khung dự án).

**Mỗi thành viên** khi xong phần mình hãy viết thêm 1 file theo cùng mẫu (vd `docs/giai-thich/11-nguoi2-tim-kiem.md`) giải thích code mình viết — vừa dùng cho báo cáo, vừa để trả lời khi bảo vệ (*thành viên không giải thích được phần code mình phụ trách có thể bị trừ điểm*).
