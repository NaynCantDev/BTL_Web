const express = require('express');
const ctrl = require('../controllers/recipeController');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// LƯU Ý THỨ TỰ: các đường dẫn cố định (/mine, /top-rated...) phải đặt
// TRƯỚC '/:id', nếu không Express sẽ hiểu "mine" là một id.
router.get('/', ctrl.getRecipes);
router.get('/search-by-ingredients', ctrl.searchByIngredients);
router.get('/top-rated', ctrl.getTopRated);
router.get('/mine', protect, ctrl.getMyRecipes);
router.get('/admin/all', protect, authorize('admin'), ctrl.getAllRecipesForAdmin);

router.get('/:id', optionalAuth, ctrl.getRecipeById);
router.post('/', protect, upload.single('image'), ctrl.createRecipe);
router.put('/:id', protect, upload.single('image'), ctrl.updateRecipe);
router.delete('/:id', protect, ctrl.deleteRecipe);
router.patch('/:id/status', protect, authorize('admin'), ctrl.updateRecipeStatus);

module.exports = router;
