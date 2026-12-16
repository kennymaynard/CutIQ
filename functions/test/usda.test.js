const test = require('node:test');
const assert = require('node:assert/strict');
const { sanitizeSearchQuery, toFoodResult } = require('../usda');

test('sanitizeSearchQuery trims valid queries and rejects invalid input', () => {
  assert.equal(sanitizeSearchQuery('  oats  '), 'oats');
  assert.equal(sanitizeSearchQuery(' '), null);
  assert.equal(sanitizeSearchQuery('a'), null);
  assert.equal(sanitizeSearchQuery('x'.repeat(81)), null);
  assert.equal(sanitizeSearchQuery(123), null);
});

test('toFoodResult maps core nutrients and preserves missing values as null', () => {
  const result = toFoodResult({
    fdcId: 123,
    description: 'Oats',
    dataType: 'Foundation',
    foodNutrients: [
      { nutrientId: 1008, value: 389 },
      { nutrientId: 1003, value: 16.9 },
      { nutrientId: 1005, value: 66.3 },
      { nutrientId: 1004, value: 6.9 }
    ]
  });

  assert.deepEqual(result, {
    fdcId: 123,
    description: 'Oats',
    dataType: 'Foundation',
    nutrients: { calories: 389, protein: 16.9, carbs: 66.3, fat: 6.9 }
  });
  assert.equal(toFoodResult({ fdcId: 1, description: 'No nutrients' }).nutrients.calories, null);
});

test('toFoodResult ignores malformed records and invalid nutrient values', () => {
  assert.equal(toFoodResult({ description: 'No id' }), null);
  const result = toFoodResult({
    fdcId: 2,
    description: 'Invalid energy',
    foodNutrients: [{ nutrientId: 1008, value: -1 }]
  });
  assert.equal(result.nutrients.calories, null);
});
