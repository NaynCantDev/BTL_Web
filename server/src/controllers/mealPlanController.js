const mongoose = require('mongoose');
const MealPlan = require('../models/MealPlan');
const Recipe = require('../models/Recipe');
const asyncHandler = require('../utils/asyncHandler');

const VALID_MEALS = ['breakfast', 'lunch', 'dinner'];
const POPULATE_RECIPE_FIELDS =
  'title image ingredients servings calories cookTime difficulty status author';

// Món được phép nằm trong thực đơn: đã duyệt, hoặc là món của chính mình
const canUseRecipe = (recipe, user) =>
  Boolean(recipe) &&
  (recipe.status === 'approved' || String(recipe.author) === String(user._id));

// ===================== NGƯỜI 5 PHỤ TRÁCH =====================

// GET /api/meal-plan  (Thành viên)
// Lấy thực đơn tuần của người dùng đang đăng nhập; chưa có thì trả { slots: [] }
const getMealPlan = asyncHandler(async (req, res) => {
  const plan = await MealPlan.findOne({ user: req.user._id }).populate(
    'slots.recipe',
    POPULATE_RECIPE_FIELDS
  );

  if (!plan) {
    return res.json({ slots: [] });
  }

  // Loại bỏ các ô mà công thức đã bị xóa hoặc không còn được duyệt (trừ món của chính mình)
  const validSlots = plan.slots.filter((slot) => canUseRecipe(slot.recipe, req.user));

  res.json({
    _id: plan._id,
    user: plan.user,
    slots: validSlots,
    updatedAt: plan.updatedAt,
  });
});

// PUT /api/meal-plan  (Thành viên)
// Lưu toàn bộ thực đơn tuần: body { slots: [{ day, meal, recipe, servings }] }
const saveMealPlan = asyncHandler(async (req, res) => {
  const { slots } = req.body;

  if (!Array.isArray(slots)) {
    return res.status(400).json({ message: 'Dữ liệu thực đơn (slots) phải là một mảng' });
  }

  const slotMap = new Map();

  for (let i = 0; i < slots.length; i += 1) {
    const item = slots[i];
    if (!item || typeof item !== 'object') {
      return res.status(400).json({ message: `Ô thực đơn thứ ${i + 1} không hợp lệ` });
    }

    const dayNum = Number(item.day);
    if (
      item.day === '' ||
      item.day === null ||
      item.day === undefined ||
      !Number.isInteger(dayNum) ||
      dayNum < 0 ||
      dayNum > 6
    ) {
      return res.status(400).json({
        message: `Ngày (day) ở ô thứ ${i + 1} phải là số nguyên từ 0 (Thứ 2) đến 6 (Chủ nhật)`,
      });
    }

    if (!VALID_MEALS.includes(item.meal)) {
      return res.status(400).json({
        message: `Bữa ăn (meal) ở ô thứ ${i + 1} phải là breakfast, lunch hoặc dinner`,
      });
    }

    const rawRecipeId = item.recipe && typeof item.recipe === 'object' ? item.recipe._id : item.recipe;
    if (!rawRecipeId || !mongoose.Types.ObjectId.isValid(rawRecipeId)) {
      return res.status(400).json({
        message: `Mã công thức (recipe) ở ô thứ ${i + 1} không hợp lệ`,
      });
    }

    const servingsNum = item.servings === undefined ? 1 : Number(item.servings);
    if (!Number.isFinite(servingsNum) || servingsNum < 1) {
      return res.status(400).json({
        message: `Số khẩu phần (servings) ở ô thứ ${i + 1} phải lớn hơn hoặc bằng 1`,
      });
    }

    const key = `${dayNum}-${item.meal}`;
    slotMap.set(key, {
      day: dayNum,
      meal: item.meal,
      recipe: rawRecipeId,
      servings: Math.min(50, Math.round(servingsNum)),
    });
  }

  let normalizedSlots = Array.from(slotMap.values());

  if (normalizedSlots.length > 0) {
    const uniqueRecipeIds = [...new Set(normalizedSlots.map((s) => String(s.recipe)))];
    const allowedIds = await Recipe.find({
      _id: { $in: uniqueRecipeIds },
      $or: [{ status: 'approved' }, { author: req.user._id }],
    }).distinct('_id');
    const allowed = new Set(allowedIds.map(String));
    // Bỏ ô có món đã bị xóa hoặc không còn được duyệt (vd chủ món vừa sửa -> pending)
    normalizedSlots = normalizedSlots.filter((s) => allowed.has(String(s.recipe)));
  }

  const mealPlan = await MealPlan.findOneAndUpdate(
    { user: req.user._id },
    { slots: normalizedSlots },
    { upsert: true, new: true, runValidators: true }
  ).populate('slots.recipe', POPULATE_RECIPE_FIELDS);

  res.json(mealPlan);
});

module.exports = { getMealPlan, saveMealPlan };
