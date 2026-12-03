const express = require('express');
const ctrl = require('../controllers/favoriteController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Mọi route yêu thích đều cần đăng nhập -> dùng router.use(protect) 1 lần
router.use(protect);

router.get('/', ctrl.getFavorites);
router.post('/:recipeId', ctrl.addFavorite);
router.delete('/:recipeId', ctrl.removeFavorite);

module.exports = router;
