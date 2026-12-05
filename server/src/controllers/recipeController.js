const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Recipe = require('../models/Recipe');
const Review = require('../models/Review');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { isOwner, isOwnerOrAdmin } = require('../utils/ownership');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ===================== NGƯỜI 2 PHỤ TRÁCH =====================

const getRecipes = asyncHandler(async (req, res) => {
  const { q, category, difficulty, maxTime, page, limit } = req.query;

  const filter = { status: 'approved' };

  if (q && q.trim()) {
    filter.title = { $regex: escapeRegex(q.trim()), $options: 'i' };
  }

  if (category && mongoose.Types.ObjectId.isValid(category)) {
    filter.category = category;
  }

  if (difficulty && ['easy', 'medium', 'hard'].includes(difficulty)) {
    filter.difficulty = difficulty;
  }

  if (maxTime && !isNaN(Number(maxTime))) {
    filter.cookTime = { $lte: Number(maxTime) };
  }

  let query = Recipe.find(filter)
    .populate('category', 'name')
    .populate('author', 'name')
    .sort({ createdAt: -1 });

  if (page && limit) {
    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Number(limit));
    const total = await Recipe.countDocuments(filter);
    const recipes = await query.skip((pageNum - 1) * limitNum).limit(limitNum);
    return res.json({
      recipes,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });
  }

  const recipes = await query;
  res.json(recipes);
});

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

const searchByIngredients = asyncHandler(async (req, res) => {
  const { ingredients } = req.query;

  if (!ingredients || !ingredients.trim()) {
    return res.status(400).json({ message: 'Vui lòng nhập ít nhất một nguyên liệu' });
  }

  const list = [
    ...new Set(
      ingredients
        .split(',')
        .map((item) => item.trim().toLowerCase())
        .filter((item) => item !== '')
    ),
  ];

  if (list.length === 0) {
    return res.status(400).json({ message: 'Danh sách nguyên liệu không hợp lệ' });
  }

  const recipes = await Recipe.aggregate([
    { $match: { status: 'approved', 'ingredients.name': { $in: list } } },
    {
      $addFields: {
        matchCount: { $size: { $setIntersection: ['$ingredients.name', list] } },
        totalIngredients: { $size: '$ingredients' },
      },
    },
    { $sort: { matchCount: -1, avgRating: -1 } },
    { $lookup: { from: 'categories', localField: 'category', foreignField: '_id', as: 'category' } },
    { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: 'users',
        localField: 'author',
        foreignField: '_id',
        as: 'author',
        pipeline: [{ $project: { name: 1 } }],
      },
    },
    { $unwind: { path: '$author', preserveNullAndEmptyArrays: true } },
  ]);

  res.json(recipes);
});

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

// Hàm phụ: xóa file ảnh cũ trong thư mục server/uploads (nếu có)
const deleteImageFile = (imagePath) => {
  if (!imagePath || !imagePath.startsWith('/uploads/')) return;
  const fullPath = path.resolve(__dirname, '../../', imagePath.slice(1));
  fs.unlink(fullPath, () => {});
};

// GET /api/recipes/mine (Thành viên) - công thức của tôi ở mọi trạng thái
const getMyRecipes = asyncHandler(async (req, res) => {
  const recipes = await Recipe.find({ author: req.user._id })
    .populate('category', 'name')
    .sort({ createdAt: -1 });
  res.json(recipes);
});

// GET /api/recipes/admin/all (Admin) - lọc theo ?status=pending|approved|rejected
const getAllRecipesForAdmin = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }
  const recipes = await Recipe.find(filter)
    .populate('category', 'name')
    .populate('author', 'name email')
    .sort({ createdAt: -1 });
  res.json(recipes);
});

// POST /api/recipes (Thành viên) - tạo công thức mới kèm ảnh (FormData)
const createRecipe = asyncHandler(async (req, res) => {
  let ingredients = [];
  let steps = [];

  try {
    ingredients = req.body.ingredients ? JSON.parse(req.body.ingredients) : [];
    steps = req.body.steps ? JSON.parse(req.body.steps) : [];
  } catch (err) {
    return res.status(400).json({ message: 'Dữ liệu nguyên liệu hoặc bước làm không đúng định dạng JSON' });
  }

  const image = req.file ? '/uploads/' + req.file.filename : '';

  const recipe = await Recipe.create({
    title: req.body.title,
    description: req.body.description || '',
    category: req.body.category || undefined,
    cookTime: Number(req.body.cookTime),
    difficulty: req.body.difficulty || 'easy',
    servings: Number(req.body.servings) || 2,
    calories: Number(req.body.calories) || 0,
    ingredients,
    steps,
    image,
    author: req.user._id,
    status: 'pending',
  });

  res.status(201).json(recipe);
});

// PUT /api/recipes/:id (Chủ món) - sửa công thức, đặt lại status = 'pending'
const updateRecipe = asyncHandler(async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) {
    return res.status(404).json({ message: 'Không tìm thấy công thức' });
  }

  if (!isOwner(recipe.author, req.user)) {
    if (req.file) deleteImageFile('/uploads/' + req.file.filename);
    return res.status(403).json({ message: 'Bạn chỉ được sửa công thức của mình' });
  }

  if (req.body.ingredients !== undefined) {
    try {
      recipe.ingredients = JSON.parse(req.body.ingredients);
    } catch (err) {
      return res.status(400).json({ message: 'Dữ liệu nguyên liệu không hợp lệ' });
    }
  }

  if (req.body.steps !== undefined) {
    try {
      recipe.steps = JSON.parse(req.body.steps);
    } catch (err) {
      return res.status(400).json({ message: 'Dữ liệu bước làm không hợp lệ' });
    }
  }

  if (req.body.title !== undefined) recipe.title = req.body.title;
  if (req.body.description !== undefined) recipe.description = req.body.description;
  if (req.body.category !== undefined) recipe.category = req.body.category || undefined;
  if (req.body.cookTime !== undefined) recipe.cookTime = Number(req.body.cookTime);
  if (req.body.difficulty !== undefined) recipe.difficulty = req.body.difficulty;
  if (req.body.servings !== undefined) recipe.servings = Number(req.body.servings);
  if (req.body.calories !== undefined) recipe.calories = Number(req.body.calories);

  const oldImage = recipe.image;
  if (req.file) {
    recipe.image = '/uploads/' + req.file.filename;
  }

  recipe.status = 'pending';
  await recipe.save();

  if (req.file && oldImage) {
    deleteImageFile(oldImage);
  }

  res.json(recipe);
});

// DELETE /api/recipes/:id (Chủ món hoặc Admin) - xóa món + review + bỏ khỏi favorites
const deleteRecipe = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const recipe = await Recipe.findById(id);
  if (!recipe) {
    return res.status(404).json({ message: 'Không tìm thấy công thức' });
  }

  if (!isOwnerOrAdmin(recipe.author, req.user)) {
    return res.status(403).json({ message: 'Bạn không có quyền xóa công thức này' });
  }

  const oldImage = recipe.image;
  await Recipe.findByIdAndDelete(id);
  await Review.deleteMany({ recipe: id });
  await User.updateMany({}, { $pull: { favorites: id } });

  if (oldImage) {
    deleteImageFile(oldImage);
  }

  res.json({ message: 'Đã xóa công thức' });
});

// PATCH /api/recipes/:id/status (Admin) - duyệt hoặc từ chối công thức
const updateRecipeStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (status !== 'approved' && status !== 'rejected') {
    return res.status(400).json({ message: 'Trạng thái chỉ nhận approved hoặc rejected' });
  }

  const recipe = await Recipe.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );

  if (!recipe) {
    return res.status(404).json({ message: 'Không tìm thấy công thức' });
  }

  res.json(recipe);
});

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