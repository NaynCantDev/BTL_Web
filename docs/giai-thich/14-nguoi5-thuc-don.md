# 14. Giải thích code Người 5 – Thực đơn tuần, Danh sách đi chợ & Phần nâng cao

Tài liệu này giải thích chi tiết phần việc **Người 5** phụ trách (cả Backend và Frontend), cơ chế Redux Toolkit + `reduce`, các tính năng nâng cao và các câu hỏi thường gặp khi bảo vệ.

## 1. Tổng quan luồng hoạt động

1. **Client (`MealPlanPage`)**: Thành viên vào `/meal-plan` → Redux dispatch `fetchMealPlan()` gọi `GET /api/meal-plan` để tải thực đơn tuần từ MongoDB. Khi chọn món, đổi khẩu phần, kéo-thả/chuyển ô hoặc xóa món, state cập nhật tức thì trong Redux store (`state.mealPlan.slots`) và **tự động gọi `saveMealPlan()` (`PUT /api/meal-plan`)** (kèm nút **Lưu thực đơn** thủ công và biến `revision` chống ghi đè khi thao tác liên tiếp) nên nhấn **F5** không bị mất thực đơn. Khi đăng xuất (nút Đăng xuất trên `Navbar` hoặc token hết hạn `401` phát sự kiện `auth:logout`), `resetMealPlan()` xóa sạch thực đơn trong Redux.
2. **Client (`ShoppingListPage`)**: Vào `/shopping-list` → selector `selectShoppingList` đọc `state.mealPlan.slots` và dùng `Array.prototype.reduce` quy đổi định lượng theo khẩu phần rồi cộng dồn các nguyên liệu **cùng tên + cùng đơn vị**. Nếu người dùng bấm F5 trực tiếp ở `/shopping-list`, trang tự gọi `fetchMealPlan()` để lấy lại thực đơn từ server.
3. **Nâng cao (`RecipeDetailPage`, `CookingModeModal`, `useCountdown`)**:
   - Điều chỉnh số khẩu phần trên trang chi tiết món → tự tính lại toàn bộ lượng nguyên liệu và tổng calo.
   - Chế độ nấu từng bước có hẹn giờ đếm ngược theo `step.timer` (custom hook `useCountdown`), phát chuông báo bằng Web Audio API khi hết giờ.
   - Thống kê tổng calo theo từng ngày và cả tuần (`recipe.calories × servings`).
   - In thực đơn tuần và danh sách đi chợ ra PDF bằng `window.print()` kết hợp CSS `@media print`.

## 2. Giải thích phần Backend — `server/src/controllers/mealPlanController.js`

- **`getMealPlan` (`GET /api/meal-plan`)**:
  - Tìm bản ghi `MealPlan.findOne({ user: req.user._id }).populate('slots.recipe', 'title image ingredients servings calories cookTime difficulty status author')`.
  - Nếu người dùng chưa từng lưu thực đơn nào (`!plan`), trả về `{ slots: [] }` với mã HTTP `200`.
  - Dùng hàm `canUseRecipe(slot.recipe, req.user)` lọc bỏ các ô có món đã bị xóa hoặc không còn trạng thái `approved` (chỉ giữ món đã duyệt hoặc món của chính người dùng đó).
- **`saveMealPlan` (`PUT /api/meal-plan`)**:
  - Kiểm tra `req.body.slots` phải là mảng (`400` nếu sai).
  - Duyệt từng phần tử để kiểm tra tính hợp lệ: `day` là số nguyên `0..6` (Thứ 2 → Chủ nhật), `meal` thuộc `['breakfast', 'lunch', 'dinner']`, `recipe` là `ObjectId` hợp lệ, `servings >= 1`.
  - Dùng `Map` theo khóa `${dayNum}-${item.meal}` để đảm bảo mỗi ô `(ngày, bữa)` không bị trùng lặp.
  - Khi `normalizedSlots.length > 0`, truy vấn `Recipe.find({ _id: { $in: uniqueRecipeIds }, $or: [{ status: 'approved' }, { author: req.user._id }] }).distinct('_id')` để lấy tập ID công thức hợp lệ (tồn tại và đã duyệt, hoặc của chính người dùng), sau đó **lọc bỏ những ô không hợp lệ** thay vì trả lỗi `400` cho cả thực đơn. Nhờ vậy nếu một món có sẵn trong thực đơn vừa bị chủ món sửa lại (quay về `pending`), người dùng vẫn thêm/lưu được các bữa khác bình thường và ô hết hiệu lực tự biến mất theo dữ liệu trả về.
  - Lưu bằng `MealPlan.findOneAndUpdate({ user: req.user._id }, { slots: normalizedSlots }, { upsert: true, new: true, runValidators: true })` và `populate` lại trước khi trả về client.

## 3. Giải thích phần Frontend

### 3.1. Redux Toolkit Slice — `client/src/store/mealPlanSlice.js`

- **State**: `slots` (mảng tối đa 21 ô), `checkedKeys` (khóa các nguyên liệu đã tick mua), `status`, `saveStatus`, `error`, `dirty` (đánh dấu có thay đổi chưa lưu), `revision` (số thứ tự chỉnh sửa để chống ghi đè dữ liệu mới khi request lưu trước đó trả về muộn).
- **Reducers**:
  - `resetMealPlan`: trả về `initialState` khi người dùng đăng xuất (được `Navbar.jsx` gọi khi bấm Đăng xuất và `store/index.js` lắng nghe sự kiện `auth:logout` khi token hết hạn 401).
  - `setMeal`: gán hoặc thay thế món tại tọa độ `(day, meal)` và đặt `dirty = true`.
  - `removeMeal`: xóa món khỏi ô `(day, meal)`.
  - `changeServings`: tăng/giảm khẩu phần trong khoảng `1..50`.
  - `moveOrSwapMeal`: di chuyển món sang ô trống hoặc hoán đổi hai ô trong lưới 7×3.
  - `clearDayMeals` / `clearMealPlan`: xóa toàn bộ bữa trong 1 ngày hoặc cả tuần.
  - `toggleShoppingItem` / `clearCheckedShopping`: đánh dấu hoặc bỏ đánh dấu nguyên liệu đã mua.
- **Async Thunks**: `fetchMealPlan` (`GET /api/meal-plan`) và `saveMealPlan` (`PUT /api/meal-plan`, chỉ gửi ID công thức lên server) được xử lý 3 trạng thái `pending / fulfilled / rejected` trong `extraReducers`.
- **Selector `selectShoppingList` (dùng `createSelector` + `reduce`)**:
  - Với mỗi ô trong `slots`, tính tỉ lệ `ratio = slotServings / recipe.servings`.
  - Tạo khóa gộp `key = "${cleanName.toLowerCase()}|${cleanUnit.toLowerCase()}"`. Nhờ ghép cả `tên` và `đơn vị`:
    - `"trứng gà"` (`"quả"`) ở 2 món khác nhau có cùng khóa `"trứng gà|quả"` → được cộng dồn thành 1 dòng.
    - `"trứng gà"` (`"quả"`) và `"trứng gà"` (`"g"`) có 2 khóa khác nhau → tách thành 2 dòng riêng.
  - Làm tròn bằng `roundQuantity` (`Math.round((num + Number.EPSILON) * 100) / 100`) để tránh sai số dấu phẩy động trong JavaScript (ví dụ `0.1 + 0.2 = 0.30000000000000004`).
- **Selector `selectNutritionSummary`**:
  - Cộng dồn `recipe.calories * slot.servings` cho từng ngày `0..6`, tổng calo cả tuần và trung bình calo/ngày có lên lịch món.

### 3.2. Trang lưới thực đơn & đi chợ — `MealPlanPage.jsx`, `ShoppingListPage.jsx`, `MealPlanPage.css`

- **`MealPlanPage.jsx`**:
  - Dùng `DAYS` và `MEALS` từ `utils/constants.js` để dựng lưới 7 ngày × 3 bữa.
  - Hỗ trợ mở modal tìm nhanh món theo tên hoặc nguyên liệu, chỉnh khẩu phần trực tiếp trên từng ô, kéo-thả hoặc bấm nút **Chuyển**, nút **Lưu thực đơn**, nút **Danh sách đi chợ**, và nút **In / Xuất PDF** (`window.print()`).
  - Trên màn hình nhỏ (`<= 768px`, bao gồm 375px), lưới tự chuyển thành danh sách từng ngày cuộn dọc.
- **`ShoppingListPage.jsx`**:
  - Đọc `selectShoppingList`, hiển thị thanh tiến độ đã mua, ô lọc nguyên liệu, tùy chọn ẩn mục đã mua, xem chi tiết món ăn đóng góp nguyên liệu và sao chép danh sách.

### 3.3. Tính năng nâng cao — `useCountdown.js`, `CookingModeModal.jsx`, `RecipeDetailPage.jsx`

- **`useCountdown.js`**:
  - Custom hook hẹn giờ dựa trên `Date.now()` (`endTimeRef.current = Date.now() + target * 1000`) nên không bị trễ đồng hồ khi trình duyệt giảm tần suất `setInterval`.
  - Hỗ trợ `start`, `pause`, `reset`, `setDuration`, `addSeconds` và callback `onFinish` gọi `playTimerBeep()` phát âm thanh báo hết giờ qua Web Audio API.
- **`CookingModeModal.jsx`**:
  - Hiển thị từng bước nấu một, nạp sẵn số phút từ `step.timer`, cho phép cộng/trừ phút nhanh (`-1`, `+1`, `+3`, `+5 phút`) và kèm danh sách nguyên liệu đã quy đổi theo khẩu phần để người nấu tích chọn.
- **`RecipeDetailPage.jsx`**:
  - Bổ sung bộ chỉnh số khẩu phần (`−` / nhập số / `+`) tự động quy đổi số lượng từng nguyên liệu và tổng calo, cùng nút **Bắt đầu nấu** mở `CookingModeModal`.

## 4. Câu hỏi thường gặp khi bảo vệ

1. **Tại sao phải chuẩn hóa `name` và `unit` khi tạo khóa gộp trong `reduce`?**
   Để tránh trường hợp một món ghi `"Trứng gà"` / `"Quả"` còn món khác ghi `"trứng gà "` / `"quả"` bị tách thành 2 dòng dù bản chất cùng tên và cùng đơn vị. Đồng thời giữ nguyên khác đơn vị (ví dụ `quả` vs `g`) vì không thể cộng trực tiếp hai đơn vị khác nhau.
2. **Tại sao lưu thực đơn lên server chỉ gửi `recipe: recipe._id` thay vì gửi nguyên object công thức?**
   Vì `MealPlan` trong MongoDB lưu tham chiếu `ObjectId` (`ref: 'Recipe'`) để tránh lặp dữ liệu; khi đọc lại sẽ dùng `.populate('slots.recipe', ...)` để luôn lấy dữ liệu mới nhất của món ăn.
3. **Vì sao `useCountdown` dùng `Date.now()` thay vì chỉ trừ `secondsLeft - 1` mỗi giây?**
   Trình duyệt thường làm chậm `setInterval` khi chuyển tab hoặc khóa màn hình điện thoại; tính hiệu số so với mốc thời gian kết thúc `endTimeRef.current` giúp đồng hồ luôn chính xác theo thời gian thực.
4. **In thực đơn tuần ra PDF hoạt động như thế nào?**
   Nút In gọi `window.print()`. Các thành phần điều khiển (Navbar, Footer, nút bấm, modal) có class `.no-print` sẽ bị ẩn nhờ quy tắc `@media print`, chỉ giữ lại lưới thực đơn và danh sách đi chợ với font tiếng Việt chuẩn Unicode.
