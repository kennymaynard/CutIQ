const nutritionService = require('../services/nutritionService');

const nutritionController = {
  // Search for a food and get its nutrition info
  searchFood: async (req, res) => {
    try {
      const { q } = req.query;
      if (!q) {
        return res.status(400).json({ error: 'Search query required' });
      }

      const results = await nutritionService.searchFood(q);
      res.json({ success: true, results });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Get nutrition for specific ingredient
  getIngredientNutrition: async (req, res) => {
    try {
      const { name } = req.params;
      const nutrition = await nutritionService.getIngredientNutrition(name);
      res.json({ success: true, nutrition });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Compare nutrition between foods
  compareFoods: async (req, res) => {
    try {
      const { foods } = req.query;
      if (!foods) {
        return res.status(400).json({ error: 'Foods array required' });
      }

      const foodList = Array.isArray(foods) ? foods : [foods];
      const comparison = await nutritionService.compareFoods(foodList);
      res.json({ success: true, comparison });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  // Calculate total nutrition for a meal
  calculateMealCalories: async (req, res) => {
    try {
      const { ingredients } = req.body;
      if (!ingredients || !Array.isArray(ingredients)) {
        return res.status(400).json({ error: 'Ingredients array required' });
      }

      const totals = await nutritionService.calculateMealNutrition(ingredients);
      res.json({ success: true, totals });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = nutritionController;
