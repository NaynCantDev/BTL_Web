const mongoose = require('mongoose');

// 1 ô trong lưới thực đơn: ngày nào, bữa nào, món gì, mấy khẩu phần
const mealSlotSchema = new mongoose.Schema(
  {
    day: { type: Number, min: 0, max: 6, required: true }, // 0 = Thứ 2 ... 6 = Chủ nhật
    meal: { type: String, enum: ['breakfast', 'lunch', 'dinner'], required: true },
    recipe: { type: mongoose.Schema.Types.ObjectId, ref: 'Recipe', required: true },
    servings: { type: Number, default: 1, min: 1 },
  },
  { _id: false }
);

// Mỗi người dùng có 1 thực đơn tuần
const mealPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    slots: [mealSlotSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('MealPlan', mealPlanSchema);
