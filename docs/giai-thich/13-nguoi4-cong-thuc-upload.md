# 13. Giải thích code Người 4 – Đăng/sửa/xóa công thức, Upload ảnh & Admin duyệt

Tài liệu này giải thích chi tiết phần việc **Người 4** phụ trách (cả Backend và Frontend), kèm thiết kế lồng dữ liệu `ingredients`/`steps` và các câu hỏi thường gặp khi bảo vệ.

## 1. Tổng quan luồng hoạt động

1. **Client (`RecipeFormPage`)**: Người dùng nhập thông tin món, thêm/bớt nguyên liệu và bước làm, chọn ảnh (≤ 2MB) → đóng gói vào `FormData` (`ingredients` và `steps` chuyển sang chuỗi bằng `JSON.stringify`, đính kèm file `image`) rồi gửi `POST /api/recipes` (tạo mới) hoặc `PUT /api/recipes/:id` (sửa).
2. **Server (`protect` + `upload.single('image')`)**: Middleware `protect` xác thực JWT và gắn `req.user`; Multer kiểm tra định dạng (`JPG/PNG/WEBP`) và dung lượng (`≤ 2MB`) rồi lưu file vào `server/uploads`.
3. **Controller (`recipeController.js`)**: Parse JSON cho `ingredients`/`steps`, kiểm tra quyền `isOwner` (khi sửa) hoặc `isOwnerOrAdmin` (khi xóa), lưu vào MongoDB với `status: 'pending'`.
4. **Admin (`AdminRecipesPage`)**: Admin lọc các món `pending`, xem chi tiết rồi gọi `PATCH /api/recipes/:id/status` với `{ status: 'approved' }` → công thức mới hiển thị công khai ở trang chủ.

## 2. Thiết kế dữ liệu lồng (`ingredients` & `steps`)

Trong `server/src/models/Recipe.js`, `ingredients` (`[{ name, quantity, unit }]`) và `steps` (`[{ content, image, timer }]`) được **lồng (embed)** trực tiếp bên trong document `Recipe` thay vì tách ra collection riêng vì:

- Quan hệ **1–ít (one-to-few)**: mỗi món thường có khoảng 5–20 nguyên liệu và 3–10 bước làm, chỉ thuộc về duy nhất 1 công thức.
- Khi xem chi tiết món (`GET /api/recipes/:id`), MongoDB chỉ cần **1 truy vấn duy nhất** là lấy đủ toàn bộ thông tin, không cần `$lookup` nhiều bảng.
- Dễ thêm/sửa/xóa đồng bộ cả danh sách nguyên liệu và bước làm trong 1 lần gửi form.

## 3. Giải thích phần Backend

### 3.1. Middleware upload ảnh — `server/src/middleware/upload.js`

- **`multer.diskStorage`**:
  - `destination`: lưu file vào `server/uploads` (tự tạo thư mục bằng `fs.mkdirSync(..., { recursive: true })` nếu chưa tồn tại).
  - `filename`: đặt tên `Date.now() + '-' + tên-gốc` (thay khoảng trắng bằng `-`) để tránh trùng tên file khi nhiều người upload ảnh cùng tên như `anh.jpg`.
- **`fileFilter`**: chỉ cho phép `image/jpeg`, `image/png`, `image/webp`. Nếu sai định dạng (ví dụ `.pdf`), tạo `Error` và gắn `err.statusCode = 400` rồi truyền vào `cb(err, false)` để `errorHandler` trả đúng HTTP `400`.
- **`limits: { fileSize: 2 * 1024 * 1024 }`**: giới hạn tối đa **2MB**. Vượt quá 2MB, Multer tự ném `MulterError` và `errorHandler` trả `400`.

### 3.2. Các hàm Người 4 — `server/src/controllers/recipeController.js`

1. **`getMyRecipes` (`GET /api/recipes/mine`)**:
   - Tìm `Recipe.find({ author: req.user._id })` ở **mọi trạng thái** (`pending`, `approved`, `rejected`) để tác giả theo dõi món mình đã đăng.
2. **`getAllRecipesForAdmin` (`GET /api/recipes/admin/all?status=`)**:
   - Nếu có `req.query.status` thì lọc theo trạng thái đó (mặc định admin xem `pending`), `populate('author', 'name email')` để hiện người đăng.
3. **`createRecipe` (`POST /api/recipes`)**:
   - Vì client gửi bằng `FormData` nên `ingredients` và `steps` là chuỗi JSON → phải dùng `JSON.parse` bọc trong `try/catch` (lỗi định dạng trả `400`).
   - Đường dẫn ảnh: `req.file ? '/uploads/' + req.file.filename : ''`.
   - **Bảo mật:** gán cứng `author: req.user._id` và `status: 'pending'`, **không lấy từ `req.body`** để tránh người dùng tự giả mạo tác giả hoặc tự duyệt bài. Trả HTTP `201`.
4. **`updateRecipe` (`PUT /api/recipes/:id`)**:
   - Tìm món (`404` nếu không tồn tại) → kiểm tra `isOwner(recipe.author, req.user)` (nếu không phải chủ món trả **`403`** và xóa ảnh vừa upload nếu có).
   - Nếu có `req.file` mới: cập nhật đường dẫn ảnh mới, sau khi `recipe.save()` thành công thì xóa file ảnh cũ bằng `fs.unlink` để tránh rác ổ đĩa.
   - Sau khi sửa luôn đặt lại `recipe.status = 'pending'` để admin duyệt lại nội dung mới.
5. **`deleteRecipe` (`DELETE /api/recipes/:id`)**:
   - Dùng `isOwnerOrAdmin(recipe.author, req.user)` (chủ món hoặc admin đều xóa được; người khác trả **`403`**).
   - Xóa sạch dữ liệu liên quan để tránh dữ liệu mồ côi:
     - Xóa món: `Recipe.findByIdAndDelete(id)`
     - Xóa đánh giá thuộc món đó: `Review.deleteMany({ recipe: id })`
     - Gỡ khỏi danh sách yêu thích của mọi user: `User.updateMany({}, { $pull: { favorites: id } })`
     - Xóa file ảnh cũ trong `server/uploads`.
6. **`updateRecipeStatus` (`PATCH /api/recipes/:id/status`)**:
   - Chỉ chấp nhận `status` là `'approved'` hoặc `'rejected'`, giá trị khác trả `400`.

## 4. Giải thích phần Frontend

### 4.1. Form thêm/sửa món — `client/src/pages/recipes/RecipeFormPage.jsx` (+ `RecipeFormPage.css`)

- **Dùng chung 2 route**: dựa vào `const { id } = useParams(); const isEdit = Boolean(id);` để phân biệt tạo mới (`/recipes/new`) và chỉnh sửa (`/recipes/:id/edit`).
- **Quản lý danh sách động** (`ingredients` và `steps`):
  - **Thêm dòng:** `setIngredients([...ingredients, { name: '', quantity: '', unit: '' }])`.
  - **Xóa dòng:** `setIngredients(ingredients.filter((_, i) => i !== index))` (giữ lại tối thiểu 1 dòng).
  - **Sửa 1 ô:** `setIngredients(ingredients.map((item, i) => (i === index ? { ...item, [field]: value } : item)))`.
- **Upload & xem trước ảnh ở client**:
  - Kiểm tra `ALLOWED_TYPES` và `file.size <= 2MB` ngay khi chọn file để báo lỗi sớm cho người dùng.
  - Tạo ảnh xem trước bằng `URL.createObjectURL(selected)` và dọn bộ nhớ trong `useEffect` cleanup bằng `URL.revokeObjectURL(preview)`.
- **Gửi `FormData`**: chuyển `ingredients` và `steps` thành chuỗi bằng `JSON.stringify(...)`, gắn `file` vào trường `'image'`, rồi gọi `recipeApi.create(fd)` hoặc `recipeApi.update(id, fd)`.
- **Chế độ sửa**: gọi `recipeApi.getById(id)` đổ dữ liệu cũ vào form; kiểm tra nếu `user._id !== authorId` thì báo lỗi không có quyền sửa.

### 4.2. Trang công thức của tôi — `client/src/pages/recipes/MyRecipesPage.jsx`

- Gọi `recipeApi.getMine()`, xử lý đủ 3 trạng thái: **đang tải (`Loading`) / lỗi (`alert-error`) / rỗng**.
- Hiển thị badge màu theo trạng thái (`Chờ duyệt`, `Đã duyệt`, `Bị từ chối`), nút **Sửa** dẫn tới `/recipes/:id/edit` và nút **Xóa** có `window.confirm` trước khi gọi `recipeApi.remove(id)`.

### 4.3. Nút Sửa/Xóa trên trang chi tiết — `client/src/pages/recipes/RecipeDetailPage.jsx`

- Dùng biến `isOwner` có sẵn để chỉ hiển thị nút **Sửa công thức** và **Xóa công thức** khi người đang đăng nhập là tác giả của món.

### 4.4. Trang duyệt công thức của Admin — `client/src/pages/admin/AdminRecipesPage.jsx`

- Có bộ lọc trạng thái (`pending` / `approved` / `rejected` / tất cả) gọi `recipeApi.getAllForAdmin(status)`.
- Mỗi dòng có link bấm xem chi tiết món trước khi duyệt và nút **Duyệt** / **Từ chối** gọi `recipeApi.updateStatus(id, newStatus)`.

## 5. Câu hỏi thường gặp khi bảo vệ

1. **Tại sao phải gửi bằng `FormData` thay vì JSON thường?**
   Vì JSON chỉ chứa dữ liệu chữ/số, không thể đính kèm file ảnh nhị phân (`File`). `FormData` gửi theo chuẩn `multipart/form-data` giúp truyền cả text lẫn file trong 1 request.
2. **Tại sao khi gửi `FormData` không tự đặt header `Content-Type: multipart/form-data`?**
   Trình duyệt/Axios cần tự sinh thêm chuỗi `boundary` ngẫu nhiên để server (Multer) biết ranh giới giữa các trường; tự gán tay sẽ làm mất `boundary` khiến server không đọc được dữ liệu.
3. **Ẩn nút Sửa/Xóa bằng `isOwner` ở React đã đủ bảo mật chưa?**
   Chưa — ẩn nút ở Frontend chỉ để giao diện gọn cho người dùng. Kẻ tấn công vẫn có thể gọi thẳng API bằng Postman, nên Backend bắt buộc phải kiểm tra lại `isOwner(recipe.author, req.user)` và trả `403 Forbidden`.
4. **Tại sao sửa công thức xong phải đặt lại `status: 'pending'`?**
   Tránh trường hợp thành viên đăng nội dung hợp lệ cho admin duyệt rồi sau đó sửa lại thành nội dung vi phạm mà vẫn hiển thị công khai trên trang chủ.