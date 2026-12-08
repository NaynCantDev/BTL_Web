const Category = require('../models/Category');
const Recipe = require('../models/Recipe');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json(categories);
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ message: 'Tên loại món không được để trống' });
  }

  const trimmedName = name.trim();
  const existed = await Category.findOne({
    name: { $regex: `^${escapeRegex(trimmedName)}$`, $options: 'i' },
  });

  if (existed) {
    return res.status(409).json({ message: 'Tên loại món đã tồn tại' });
  }

  const category = await Category.create({
    name: trimmedName,
    description: description ? description.trim() : '',
  });

  res.status(201).json(category);
});

const updateCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ message: 'Tên loại món không được để trống' });
  }

  const category = await Category.findById(req.params.id);
  if (!category) {
    return res.status(404).json({ message: 'Không tìm thấy loại món' });
  }

  const trimmedName = name.trim();
  const existed = await Category.findOne({
    _id: { $ne: req.params.id },
    name: { $regex: `^${escapeRegex(trimmedName)}$`, $options: 'i' },
  });

  if (existed) {
    return res.status(409).json({ message: 'Tên loại món đã tồn tại' });
  }

  category.name = trimmedName;
  if (description !== undefined) {
    category.description = description.trim();
  }

  await category.save();
  res.json(category);
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return res.status(404).json({ message: 'Không tìm thấy loại món' });
  }

  const hasRecipe = await Recipe.exists({ category: req.params.id });
  if (hasRecipe) {
    return res
      .status(400)
      .json({ message: 'Không thể xóa loại món đang có công thức sử dụng' });
  }

  await category.deleteOne();
  res.json({ message: 'Đã xóa loại món' });
});

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };