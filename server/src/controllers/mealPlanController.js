// const MealPlan = require('../models/MealPlan');
const notImplemented = require('../utils/notImplemented');

// ===================== NGƯỜI 5 PHỤ TRÁCH =====================
// GET /api/meal-plan   (Thành viên) lấy thực đơn tuần của tôi
//      -> chưa có thì trả { slots: [] }; populate 'slots.recipe' (title, image, ingredients, servings)
// PUT /api/meal-plan   (Thành viên) lưu cả thực đơn, body { slots: [{ day, meal, recipe, servings }] }
//      -> dùng findOneAndUpdate({ user }, { slots }, { upsert: true, new: true })
// Danh sách đi chợ tính ở CLIENT bằng reduce (xem client/src/store/mealPlanSlice.js)
const getMealPlan = notImplemented('Người 5', 'Xem thực đơn tuần');
const saveMealPlan = notImplemented('Người 5', 'Lưu thực đơn tuần');

module.exports = { getMealPlan, saveMealPlan };
