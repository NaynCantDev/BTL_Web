// const User = require('../models/User');
const notImplemented = require('../utils/notImplemented');

// ===================== NGƯỜI 3 PHỤ TRÁCH =====================
// GET    /api/favorites             (Thành viên) danh sách món yêu thích (populate favorites)
// POST   /api/favorites/:recipeId   (Thành viên) thêm vào yêu thích ($addToSet để không trùng)
// DELETE /api/favorites/:recipeId   (Thành viên) bỏ yêu thích ($pull)
const getFavorites = notImplemented('Người 3', 'Danh sách yêu thích');
const addFavorite = notImplemented('Người 3', 'Thêm yêu thích');
const removeFavorite = notImplemented('Người 3', 'Bỏ yêu thích');

module.exports = { getFavorites, addFavorite, removeFavorite };
