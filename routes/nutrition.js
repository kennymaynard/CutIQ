const express = require('express');
const router = express.Router();
const nutritionController = require('../controllers/nutritionController');

// Get nutrition info for a food/ingredient
router.get('/search', nutritionController.searchFood);

// Get nutrition data by ingredient name
router.get('/ingredient/:name', nutritionController.getIngredientNutrition);

// Get nutrition comparison between foods
router.get('/compare', nutritionController.compareFoods);

// Get calorie estimate for a meal
router.post('/meal-calories', nutritionController.calculateMealCalories);

module.exports = router;
