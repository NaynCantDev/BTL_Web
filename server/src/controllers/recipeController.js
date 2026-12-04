const Recipe = require('../models/Recipe');
const asyncHandler = require('../utils/asyncHandler');
const notImplemented = require('../utils/notImplemented');
const { isOwnerOrAdmin } = require('../utils/ownership');

// ============ ĐÃ LÀM SẴN (Lead) - bản cơ bản để cả nhóm có dữ liệu test ============

// GET /api/recipes  (Mọi người) - chỉ lấy món đã duyệt, mới nhất trước
// Người 2 sẽ MỞ RỘNG hàm này: tìm theo tên (q), lọc category, difficulty, maxTime, phân trang
const getRecipes = asyncHandler(async (req, res) => {
  const recipes = await Recipe.find({ status: 'approved' })
    .populate('category', 'name')
    .populate('author', 'name')
    .sort({ createdAt: -1 });
  res.json(recipes);
});

// GET /api/recipes/:id  (Mọi người; món chưa duyệt chỉ tác giả/admin xem được)
const getRecipeById = asyncHandler(async (req, res) => {
  const recipe = await Recipe.findById(req.params.id)
    .populate('category', 'name')
    .populate('author', 'name');

  if (!recipe) {
    return res.status(404).json({ message: 'Không tìm thấy công thức' });
  }
  if (recipe.status !== 'approved' && !isOwnerOrAdmin(recipe.author, req.user)) {
    return res.status(404).json({ message: 'Không tìm thấy công thức' });
  }
  res.json(recipe);
});

// ===================== NGƯỜI 2 PHỤ TRÁCH =====================
// GET /api/recipes/search-by-ingredients?ingredients=trứng,cà chua
// Dùng Aggregation: $match ingredients.name $in [...] -> $addFields matchCount
// (đếm số nguyên liệu khớp bằng $size + $setIntersection) -> $sort matchCount giảm dần
const searchByIngredients = notImplemented('Người 2', 'Tìm theo nguyên liệu');

// ===================== NGƯỜI 3 PHỤ TRÁCH =====================
// GET /api/recipes/top-rated?limit=10 -> món đã duyệt, sort avgRating, ratingCount giảm dần
const getTopRated = asyncHandler(async (req, res) => {
  const limit = Number(req.query.limit) || 10;
  const recipes = await Recipe.find({ status: 'approved', ratingCount: { $gt: 0 } })
    .populate('category', 'name')
    .populate('author', 'name')
    .sort({ avgRating: -1, ratingCount: -1 })
    .limit(limit);
  res.json(recipes);
});

// ===================== NGƯỜI 4 PHỤ TRÁCH =====================
// GET    /api/recipes/mine            (Thành viên) công thức của tôi (mọi trạng thái)
// GET    /api/recipes/admin/all       (Admin) lọc ?status=pending để duyệt
// POST   /api/recipes                 (Thành viên) tạo mới, status = 'pending', author = req.user._id
// PUT    /api/recipes/:id             (Chủ món) -> không phải chủ: 403
// DELETE /api/recipes/:id             (Chủ món hoặc Admin) -> không phải: 403
// PATCH  /api/recipes/:id/status      (Admin) body { status: 'approved' | 'rejected' }
// Lưu ý: dữ liệu gửi bằng FormData nên ingredients/steps là chuỗi JSON -> JSON.parse
const getMyRecipes = notImplemented('Người 4', 'Công thức của tôi');
const getAllRecipesForAdmin = notImplemented('Người 4', 'Danh sách công thức cho admin');
const createRecipe = notImplemented('Người 4', 'Đăng công thức');
const updateRecipe = notImplemented('Người 4', 'Sửa công thức');
const deleteRecipe = notImplemented('Người 4', 'Xóa công thức');
const updateRecipeStatus = notImplemented('Người 4', 'Duyệt công thức');

module.exports = {
  getRecipes,
  getRecipeById,
  searchByIngredients,
  getTopRated,
  getMyRecipes,
  getAllRecipesForAdmin,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  updateRecipeStatus,
};
