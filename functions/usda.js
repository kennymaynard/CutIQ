const macroNutrients = [
  { key: 'calories', id: 1008 },
  { key: 'protein', id: 1003 },
  { key: 'carbs', id: 1005 },
  { key: 'fat', id: 1004 }
];

function sanitizeSearchQuery(value) {
  if (typeof value !== 'string') return null;
  const query = value.trim();
  return query.length >= 2 && query.length <= 80 ? query : null;
}

function nutrientValue(nutrients, nutrient) {
  const item = nutrients.find(entry => Number(entry.nutrientId) === nutrient.id);
  const value = item?.value;
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

function toFoodResult(food) {
  if (!food || !Number.isInteger(food.fdcId) || typeof food.description !== 'string') return null;
  const nutrients = Array.isArray(food.foodNutrients) ? food.foodNutrients : [];
  const result = {
    fdcId: food.fdcId,
    description: food.description,
    dataType: typeof food.dataType === 'string' ? food.dataType : '',
    nutrients: {}
  };

  for (const nutrient of macroNutrients) {
    result.nutrients[nutrient.key] = nutrientValue(nutrients, nutrient);
  }
  return result;
}

module.exports = { sanitizeSearchQuery, toFoodResult };
