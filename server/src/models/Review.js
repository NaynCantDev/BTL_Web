const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    recipe: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, default: '' },
    isHidden: { type: Boolean, default: false }, // admin ẩn bình luận vi phạm
  },
  { timestamps: true }
);

// Mỗi người chỉ có 1 đánh giá cho 1 món -> MongoDB tự chặn bản ghi trùng
reviewSchema.index({ recipe: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
