# Người 3: Đánh giá, điểm trung bình, yêu thích

## 1. Vì sao tách collection `Review` riêng
Một món có nhiều đánh giá, mỗi đánh giá thuộc về một người dùng. Nếu nhúng (embed) đánh giá vào trong `Recipe` thì tài liệu món sẽ phình to không giới hạn, khó lọc theo người dùng, khó cho admin xem tất cả bình luận để kiểm duyệt. Tách riêng thì mỗi đánh giá là một bản ghi độc lập, truy vấn và ẩn/hiện dễ.

## 2. Unique index chống đánh giá trùng
Trong `Review.js`: `reviewSchema.index({ recipe: 1, user: 1 }, { unique: true })`. MongoDB không cho tồn tại hai bản ghi cùng cặp (món, người dùng). Đây là lớp chặn cuối cùng, kể cả khi hai yêu cầu gửi đến cùng lúc. Trước đó, `createReview` đã kiểm tra bằng `findOne` để trả lỗi 409 với thông báo dễ hiểu.

## 3. reviewController.js
- **updateRecipeRating(recipeId)**: dùng Aggregation. `$match` lấy đánh giá của món và `isHidden: false` (đánh giá bị ẩn không được tính). `$group` tính `$avg` của rating và đếm số lượng bằng `$sum: 1`. Kết quả làm tròn 1 chữ số rồi lưu vào `avgRating`, `ratingCount` của món. Phải bọc `new mongoose.Types.ObjectId(recipeId)` vì `aggregate` không tự đổi chuỗi sang ObjectId như `find`. Lưu sẵn vào món để không phải tính lại mỗi lần xem danh sách.
- **getRecipeReviews**: lấy đánh giá của một món, bỏ đánh giá bị ẩn, `populate('user', 'name')` để hiện tên người đánh giá, sắp xếp mới nhất trước.
- **createReview**: kiểm tra theo thứ tự: món tồn tại và đã duyệt (404), rating là số nguyên 1-5 (400), người dùng đã đánh giá món này chưa (409). Tạo xong gọi `updateRecipeRating`, trả 201.
- **updateReview**: tìm đánh giá (404), chỉ chủ đánh giá được sửa (`isOwner`, sai trả 403), chặn sửa liên tục trong 1 phút bằng cách so sánh `updatedAt` (chống spam), kiểm tra rating hợp lệ (400), lưu rồi tính lại điểm.
- **deleteReview**: chủ đánh giá hoặc admin được xóa (`isOwnerOrAdmin`, sai trả 403), xóa xong tính lại điểm.
- **getAllReviews** (admin): lấy tất cả đánh giá, kể cả đã ẩn, `populate` tên người dùng và tiêu đề món để admin kiểm duyệt.
- **setReviewVisibility** (admin): đặt `isHidden` theo body, hoặc đảo trạng thái nếu không gửi. Sau đó tính lại điểm vì đánh giá ẩn không được tính.

## 4. favoriteController.js
Danh sách yêu thích lưu ngay trong `User.favorites` (mảng ObjectId tham chiếu `Recipe`), vì quan hệ này đơn giản và chỉ thuộc về một người dùng.
- **getFavorites**: `populate('favorites')` để trả đầy đủ thông tin các món.
- **addFavorite**: kiểm tra món tồn tại (404), dùng `$addToSet` để không bị thêm trùng.
- **removeFavorite**: dùng `$pull` để gỡ món khỏi mảng.

## 5. getTopRated (recipeController.js)
Lấy món đã duyệt có `ratingCount > 0`, sắp xếp `avgRating` giảm dần rồi `ratingCount` giảm dần (cùng điểm thì món nhiều lượt đánh giá hơn xếp trên), giới hạn theo `limit`.

## 6. Giao diện (client)
- **StarRating**: 5 ngôi sao, rê chuột để xem trước, bấm để chọn. `readOnly` dùng khi chỉ hiển thị.
- **ReviewSection**: khách chỉ xem và thấy nút đăng nhập; thành viên chưa đánh giá thấy form; thành viên đã đánh giá thấy đánh giá của mình với nút Sửa, Xóa; nếu đánh giá bị admin ẩn thì hiện thông báo thay cho form. Sau mỗi thao tác gọi `onChanged` để trang cha tải lại điểm trung bình.
- **Nút Yêu thích** (RecipeDetailPage): chỉ hiện khi đã đăng nhập, bấm để thêm hoặc bỏ yêu thích.
- **FavoritesPage**: danh sách món yêu thích, nút bỏ yêu thích, xử lý 3 trạng thái (tải, lỗi, trống).
- **AdminReviewsPage**: bảng tất cả đánh giá, nút Ẩn/Hiện.
- **AdminDashboard**: bảng món được đánh giá cao nhất.
