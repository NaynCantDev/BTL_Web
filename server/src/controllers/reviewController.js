const mongoose = require('mongoose');
const Review = require('../models/Review');
const Recipe = require('../models/Recipe');
const asyncHandler = require('../utils/asyncHandler');
const { isOwner, isOwnerOrAdmin } = require('../utils/ownership');
const notImplemented = require('../utils/notImplemented');

// ===================== NGƯỜI 3 PHỤ TRÁCH =====================
// GET    /api/reviews/recipe/:recipeId   (Mọi người) đánh giá của 1 món (bỏ isHidden = true)
// POST   /api/reviews/recipe/:recipeId   (Thành viên) tạo đánh giá
//          - đã đánh giá rồi -> 409 "Bạn đã đánh giá món này" (server chặn lần 2)
//          - rating phải 1..5 -> sai: 400
//          - tạo xong gọi updateRecipeRating(recipeId)
// PUT    /api/reviews/:id                (Chủ đánh giá) sửa sao/bình luận ("đánh giá lại")
// DELETE /api/reviews/:id                (Chủ đánh giá hoặc Admin)
// GET    /api/reviews                    (Admin) tất cả đánh giá để kiểm duyệt
// PATCH  /api/reviews/:id/visibility     (Admin) body { isHidden: true/false }
//
// Gợi ý hàm cập nhật điểm trung bình (dùng Aggregation):
//   const stats = await Review.aggregate([
//     { $match: { recipe: recipeObjectId, isHidden: false } },
//     { $group: { _id: '$recipe', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
//   ]);
//   await Recipe.findByIdAndUpdate(recipeId, { avgRating, ratingCount });
// Tính lại điểm trung bình + số lượt đánh giá của món (bỏ qua đánh giá bị ẩn)
async function updateRecipeRating(recipeId) {
  const [stats] = await Review.aggregate([
    { $match: { recipe: new mongoose.Types.ObjectId(recipeId), isHidden: false } },
    { $group: { _id: '$recipe', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Recipe.findByIdAndUpdate(recipeId, {
    avgRating: stats ? Math.round(stats.avg * 10) / 10 : 0,
    ratingCount: stats ? stats.count : 0,
  });
}
const getRecipeReviews = notImplemented('Người 3', 'Xem đánh giá của món');
const createReview = notImplemented('Người 3', 'Đánh giá món');
const updateReview = notImplemented('Người 3', 'Sửa đánh giá');
const deleteReview = notImplemented('Người 3', 'Xóa đánh giá');
const getAllReviews = notImplemented('Người 3', 'Admin xem đánh giá');
const setReviewVisibility = notImplemented('Người 3', 'Admin ẩn/hiện bình luận');

module.exports = {
  getRecipeReviews,
  createReview,
  updateReview,
  deleteReview,
  getAllReviews,
  setReviewVisibility,
};
