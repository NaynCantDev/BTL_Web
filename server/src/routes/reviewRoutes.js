const express = require('express');
const ctrl = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, authorize('admin'), ctrl.getAllReviews);
router.get('/recipe/:recipeId', ctrl.getRecipeReviews);
router.post('/recipe/:recipeId', protect, ctrl.createReview);
router.put('/:id', protect, ctrl.updateReview);
router.delete('/:id', protect, ctrl.deleteReview);
router.patch('/:id/visibility', protect, authorize('admin'), ctrl.setReviewVisibility);

module.exports = router;
