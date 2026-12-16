const axios = require('axios');

// Using USDA FoodData Central API (free tier available)
const USDA_API_KEY = process.env.USDA_API_KEY || 'DEMO_KEY';
const USDA_API_URL = 'https://fdc.nal.usda.gov/api/foods/search';

// Fallback nutrition database for common ingredients used in CutIQ
const fallbackNutritionDb = {
  'chicken breast': { protein: 31, carbs: 0, fat: 3.6, cals: 165, serving: '100g' },
  'rice': { protein: 2.7, carbs: 28, fat: 0.3, cals: 130, serving: '100g' },
  'pasta': { protein: 3.6, carbs: 25, fat: 0.4, cals: 112, serving: '100g' },
  'broccoli': { protein: 2.8, carbs: 7, fat: 0.4, cals: 34, serving: '100g' },
  'eggs': { protein: 6.3, carbs: 0.6, fat: 5.3, cals: 78, serving: 'per egg' },
  'almonds': { protein: 21, carbs: 22, fat: 50, cals: 579, serving: '100g' },
  'salmon': { protein: 25, carbs: 0, fat: 13, cals: 208, serving: '100g' },
  'sweet potato': { protein: 1.6, carbs: 20, fat: 0.1, cals: 86, serving: '100g' },
  'oats': { protein: 10.7, carbs: 54, fat: 6.9, cals: 389, serving: '100g' },
  'greek yogurt': { protein: 10, carbs: 3.3, fat: 0.4, cals: 59, serving: '100g' },
  'banana': { protein: 1.1, carbs: 23, fat: 0.3, cals: 89, serving: 'per banana' },
  'peanut butter': { protein: 25, carbs: 20, fat: 50, cals: 588, serving: '100g' },
  'bread': { protein: 9, carbs: 49, fat: 3, cals: 265, serving: '100g (slice)' },
  'olive oil': { protein: 0, carbs: 0, fat: 100, cals: 884, serving: '100ml' },
  'milk': { protein: 3.2, carbs: 4.8, fat: 3.3, cals: 61, serving: '100ml' },
  'beef': { protein: 26, carbs: 0, fat: 15, cals: 250, serving: '100g' },
  'cheese': { protein: 25, carbs: 1.3, fat: 33, cals: 402, serving: '100g' },
  'tomato': { protein: 0.9, carbs: 3.9, fat: 0.2, cals: 18, serving: '100g' },
  'lettuce': { protein: 1.2, carbs: 2.9, fat: 0.2, cals: 15, serving: '100g' },
  'potato': { protein: 2, carbs: 17, fat: 0.1, cals: 77, serving: '100g' },
  'carrot': { protein: 0.9, carbs: 10, fat: 0.2, cals: 41, serving: '100g' },
};

// Get nutrition for specific ingredient (helper function)
async function getIngredientNutrition(name) {
  try {
    const ingredient = name.toLowerCase();
    const nutrition = fallbackNutritionDb[ingredient];

    if (nutrition) {
      return { name: ingredient, ...nutrition };
    }

    // Try USDA API
    const response = await axios.get(USDA_API_URL, {
      params: {
        query: ingredient,
        pageSize: 1,
        api_key: USDA_API_KEY
      },
      timeout: 5000
    });

    if (response.data.foods?.length > 0) {
      return response.data.foods[0];
    }

    throw new Error(`Ingredient "${name}" not found`);
  } catch (error) {
    throw new Error(`Failed to get ingredient nutrition: ${error.message}`);
  }
}

// Search for food (helper function)
async function searchFood(query) {
  try {
    const q = query.toLowerCase();
    
    // Search in fallback database
    const results = Object.entries(fallbackNutritionDb)
      .filter(([name]) => name.includes(q))
      .map(([name, nutrition]) => ({
        name,
        ...nutrition
      }));

    if (results.length === 0) {
      // Try USDA API as backup
      try {
        const response = await axios.get(USDA_API_URL, {
          params: {
            query: q,
            pageSize: 5,
            api_key: USDA_API_KEY
          },
          timeout: 5000
        });

        return response.data.foods?.slice(0, 5) || results;
      } catch (apiError) {
        console.log('USDA API not available, using fallback database');
        return results;
      }
    }

    return results;
  } catch (error) {
    throw new Error(`Failed to search food: ${error.message}`);
  }
}

const nutritionService = {
  searchFood,
  
  getIngredientNutrition,

  compareFoods: async (foods) => {
    try {
      const comparisons = await Promise.all(
        foods.map(food => getIngredientNutrition(food))
      );
      return comparisons;
    } catch (error) {
      throw new Error(`Failed to compare foods: ${error.message}`);
    }
  },

  calculateMealNutrition: async (ingredients) => {
    try {
      let totals = {
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        ingredients: []
      };

      for (const ingredient of ingredients) {
        const { name, quantity = 100, unit = 'g' } = ingredient;
        const nutrition = await getIngredientNutrition(name);

        // Calculate based on quantity
        const multiplier = quantity / 100; // Assumes nutrition data is per 100g

        const ingredientTotal = {
          name,
          quantity,
          unit,
          calories: Math.round(nutrition.cals * multiplier),
          protein: (nutrition.protein * multiplier).toFixed(1),
          carbs: (nutrition.carbs * multiplier).toFixed(1),
          fat: (nutrition.fat * multiplier).toFixed(1)
        };

        totals.ingredients.push(ingredientTotal);
        totals.totalCalories += ingredientTotal.calories;
        totals.totalProtein += parseFloat(ingredientTotal.protein);
        totals.totalCarbs += parseFloat(ingredientTotal.carbs);
        totals.totalFat += parseFloat(ingredientTotal.fat);
      }

      return {
        ...totals,
        totalProtein: totals.totalProtein.toFixed(1),
        totalCarbs: totals.totalCarbs.toFixed(1),
        totalFat: totals.totalFat.toFixed(1)
      };
    } catch (error) {
      throw new Error(`Failed to calculate meal nutrition: ${error.message}`);
    }
  }
};

module.exports = nutritionService;
