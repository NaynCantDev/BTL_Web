const express = require('express');
const ctrl = require('../controllers/mealPlanController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', ctrl.getMealPlan);
router.put('/', ctrl.saveMealPlan);

module.exports = router;
