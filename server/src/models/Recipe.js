const mongoose = require('mongoose');

// Nguyên liệu: lồng (embed) trong công thức vì chỉ thuộc về 1 công thức
const ingredientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, lowercase: true },
    quantity: { type: Number, default: 0, min: 0 },
    unit: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

// Bước làm: lồng trong công thức, có thể kèm ảnh và số phút hẹn giờ
const stepSchema = new mongoose.Schema(
  {
    content: { type: String, required: true, trim: true },
    image: { type: String, default: '' },
    timer: { type: Number, default: 0, min: 0 }, // phút, 0 = không hẹn giờ
  },
  { _id: false }
);

const recipeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Vui lòng nhập tên món'],
      trim: true,
      maxlength: 120,
    },
    description: { type: String, default: '' },
    image: { type: String, default: '' }, // đường dẫn ảnh, vd: /uploads/abc.jpg
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    cookTime: { type: Number, required: true, min: 1 }, // phút
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'easy',
    },
    servings: { type: Number, default: 2, min: 1 },
    calories: { type: Number, default: 0 }, // kcal / 1 khẩu phần (phần nâng cao)
    ingredients: [ingredientSchema],
    steps: [stepSchema],
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Công thức mới tạo phải chờ admin duyệt
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    // Lưu sẵn để không phải tính lại mỗi lần (Người 3 cập nhật khi có đánh giá)
    avgRating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Index giúp tìm theo nguyên liệu nhanh hơn (Người 2)
recipeSchema.index({ 'ingredients.name': 1 });

module.exports = mongoose.model('Recipe', recipeSchema);
