const User = require('../models/User');
const Recipe = require('../models/Recipe');
const asyncHandler = require('../utils/asyncHandler');

// ===================== NGƯỜI 3 PHỤ TRÁCH =====================
// GET    /api/favorites             (Thành viên) danh sách món yêu thích (populate favorites)
// POST   /api/favorites/:recipeId   (Thành viên) thêm vào yêu thích ($addToSet để không trùng)
// DELETE /api/favorites/:recipeId   (Thành viên) bỏ yêu thích ($pull)

const getFavorites = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('favorites');
  res.json(user.favorites);
});

const addFavorite = asyncHandler(async (req, res) => {
  const recipe = await Recipe.findById(req.params.recipeId);
  if (!recipe) return res.status(404).json({ message: 'Không tìm thấy công thức' });

  await User.findByIdAndUpdate(req.user._id, { $addToSet: { favorites: recipe._id } });
  res.status(201).json({ message: 'Đã thêm vào yêu thích' });
});

const removeFavorite = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $pull: { favorites: req.params.recipeId } });
  res.json({ message: 'Đã bỏ khỏi yêu thích' });
});

module.exports = { getFavorites, addFavorite, removeFavorite };
