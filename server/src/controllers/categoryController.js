const Category = require('../models/Category');
const asyncHandler = require('../utils/asyncHandler');
const notImplemented = require('../utils/notImplemented');

// GET /api/categories  (Mọi người) - ĐÃ LÀM SẴN (Lead)
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json(categories);
});

// ===================== NGƯỜI 2 PHỤ TRÁCH =====================
// POST   /api/categories      (Admin) -> 201, trùng tên -> 409
// PUT    /api/categories/:id  (Admin) -> 200, không thấy -> 404
// DELETE /api/categories/:id  (Admin) -> 200; nếu còn công thức dùng loại này -> 400
const createCategory = notImplemented('Người 2', 'Thêm loại món');
const updateCategory = notImplemented('Người 2', 'Sửa loại món');
const deleteCategory = notImplemented('Người 2', 'Xóa loại món');

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
