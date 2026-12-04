const mongoose = require('mongoose');
const Recipe = require('../models/Recipe');
const asyncHandler = require('../utils/asyncHandler');
const notImplemented = require('../utils/notImplemented');
const { isOwnerOrAdmin } = require('../utils/ownership');

const getRecipes = asyncHandler(async (req, res) => {
  const { q, category, difficulty, maxTime, page, limit } = req.query;

  const filter = { status: 'approved' };

  if (q && q.trim()) {
    filter.title = { $regex: q.trim(), $options: 'i' };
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
    { $lookup: { from: 'users', localField: 'author', foreignField: '_id', as: 'author' } },
    { $unwind: { path: '$author', preserveNullAndEmptyArrays: true } },
    { $project: { 'author.password': 0 } },
  ]);

  res.json(recipes);
});

const getTopRated = notImplemented('Người 3', 'Món đánh giá cao nhất');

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