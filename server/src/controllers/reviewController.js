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
const getRecipeReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ recipe: req.params.recipeId, isHidden: false })
    .populate('user', 'name')
    .sort({ createdAt: -1 });
  res.json(reviews);
});
const createReview = asyncHandler(async (req, res) => {
  const { recipeId } = req.params;
  const rating = Number(req.body.rating);

  const recipe = await Recipe.findOne({ _id: recipeId, status: 'approved' });
  if (!recipe) return res.status(404).json({ message: 'Không tìm thấy công thức' });

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Điểm đánh giá phải là số nguyên từ 1 đến 5' });
  }

  const existed = await Review.findOne({ recipe: recipeId, user: req.user._id });
  if (existed) return res.status(409).json({ message: 'Bạn đã đánh giá món này' });

  const review = await Review.create({
    recipe: recipeId,
    user: req.user._id,
    rating,
    comment: req.body.comment || '',
  });
  await updateRecipeRating(recipeId);
  res.status(201).json(review);
});
const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Không tìm thấy đánh giá' });

  if (!isOwner(review.user, req.user)) {
    return res.status(403).json({ message: 'Bạn chỉ được sửa đánh giá của mình' });
  }

  // Chống spam: chỉ cho sửa lại sau 1 phút
  if (Date.now() - review.updatedAt.getTime() < 60 * 1000) {
    return res.status(400).json({ message: 'Vui lòng đợi 1 phút trước khi sửa lại' });
  }

  if (req.body.rating !== undefined) {
    const rating = Number(req.body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Điểm đánh giá phải là số nguyên từ 1 đến 5' });
    }
    review.rating = rating;
  }
  if (req.body.comment !== undefined) review.comment = req.body.comment;

  await review.save();
  await updateRecipeRating(review.recipe);
  res.json(review);
});
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Không tìm thấy đánh giá' });

  if (!isOwnerOrAdmin(review.user, req.user)) {
    return res.status(403).json({ message: 'Bạn không có quyền xóa đánh giá này' });
  }

  await review.deleteOne();
  await updateRecipeRating(review.recipe);
  res.json({ message: 'Đã xóa đánh giá' });
});
const getAllReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('user', 'name email')
    .populate('recipe', 'title')
    .sort({ createdAt: -1 });
  res.json(reviews);
});
const setReviewVisibility = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Không tìm thấy đánh giá' });

  // Có gửi isHidden (true/false) thì dùng, không thì đảo trạng thái hiện tại
  review.isHidden = typeof req.body.isHidden === 'boolean' ? req.body.isHidden : !review.isHidden;

  await review.save();
  await updateRecipeRating(review.recipe);
  res.json(review);
});

module.exports = {
  getRecipeReviews,
  createReview,
  updateReview,
  deleteReview,
  getAllReviews,
  setReviewVisibility,
};
