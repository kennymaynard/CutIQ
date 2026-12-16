// 🔌 Frontend Integration Guide for CutIQ API

/**
 * Add these functions to public/index.html to use the nutrition API
 * Paste them in the <script> section
 */

// API Base URL (change based on deployment)
const API_BASE_URL = 'http://localhost:5000';

/**
 * Search for food items
 * @param {string} query - Food name to search
 * @returns {Promise<Array>} - Array of matching foods
 */
async function apiSearchFood(query) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/nutrition/search?q=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error('API request failed');
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('Error searching food:', error);
    return [];
  }
}

/**
 * Get nutrition for a specific ingredient
 * @param {string} name - Ingredient name
 * @returns {Promise<Object>} - Nutrition data
 */
async function apiGetIngredientNutrition(name) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/nutrition/ingredient/${encodeURIComponent(name)}`);
    if (!response.ok) throw new Error('API request failed');
    const data = await response.json();
    return data.nutrition || null;
  } catch (error) {
    console.error('Error getting ingredient nutrition:', error);
    return null;
  }
}

/**
 * Calculate total nutrition for a meal
 * @param {Array} ingredients - Array of {name, quantity, unit}
 * @returns {Promise<Object>} - Total nutrition data
 */
async function apiCalculateMealCalories(ingredients) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/nutrition/meal-calories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ingredients })
    });
    if (!response.ok) throw new Error('API request failed');
    const data = await response.json();
    return data.totals || null;
  } catch (error) {
    console.error('Error calculating meal calories:', error);
    return null;
  }
}

/**
 * Compare nutrition between foods
 * @param {Array<string>} foods - Array of food names
 * @returns {Promise<Array>} - Comparison data
 */
async function apiCompareFoods(foods) {
  try {
    const params = foods.map(f => `foods=${encodeURIComponent(f)}`).join('&');
    const response = await fetch(`${API_BASE_URL}/api/nutrition/compare?${params}`);
    if (!response.ok) throw new Error('API request failed');
    const data = await response.json();
    return data.comparison || [];
  } catch (error) {
    console.error('Error comparing foods:', error);
    return [];
  }
}

/**
 * Update food search with API results
 * Usage: Call this in your meal planner when user searches for foods
 */
async function updateFoodSearchWithAPI(searchQuery) {
  const results = await apiSearchFood(searchQuery);
  
  // Display results in UI
  const resultsContainer = document.getElementById('foodSearchResults');
  if (resultsContainer) {
    resultsContainer.innerHTML = '';
    
    results.forEach(food => {
      const div = document.createElement('div');
      div.className = 'food-result';
      div.innerHTML = `
        <strong>${food.name}</strong><br>
        ${food.cals} cal | Protein: ${food.protein}g | Carbs: ${food.carbs}g | Fat: ${food.fat}g
      `;
      div.style.padding = '8px';
      div.style.border = '1px solid #ddd';
      div.style.marginBottom = '8px';
      div.style.cursor = 'pointer';
      
      div.onclick = () => selectFood(food);
      resultsContainer.appendChild(div);
    });
  }
}

/**
 * Update meal totals using API
 * Usage: Call this after adding ingredients to show real-time totals
 */
async function updateMealTotalsWithAPI(mealIngredients) {
  if (mealIngredients.length === 0) {
    console.log('No ingredients to calculate');
    return;
  }

  const totals = await apiCalculateMealCalories(mealIngredients);
  
  if (totals) {
    // Update UI with totals
    document.getElementById('mealTotalCalories').textContent = totals.totalCalories + ' cal';
    document.getElementById('mealTotalProtein').textContent = totals.totalProtein + 'g';
    document.getElementById('mealTotalCarbs').textContent = totals.totalCarbs + 'g';
    document.getElementById('mealTotalFat').textContent = totals.totalFat + 'g';
  }
}

/**
 * Example: Add autocomplete to ingredient input
 * Usage: Attach to input field for real-time suggestions
 */
function setupFoodAutocomplete(inputElement) {
  let debounceTimer;
  
  inputElement.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    
    const query = e.target.value;
    if (query.length < 2) return;
    
    debounceTimer = setTimeout(async () => {
      await updateFoodSearchWithAPI(query);
    }, 300); // Wait 300ms after user stops typing
  });
}

/**
 * Example Usage in HTML
 * 
 * Add a search input:
 * <input id="foodSearch" type="text" placeholder="Search foods...">
 * <div id="foodSearchResults"></div>
 * 
 * Initialize in your code:
 * setupFoodAutocomplete(document.getElementById('foodSearch'));
 */

console.log('✅ API integration functions loaded!');
console.log('Available functions:');
console.log('  - apiSearchFood(query)');
console.log('  - apiGetIngredientNutrition(name)');
console.log('  - apiCalculateMealCalories(ingredients)');
console.log('  - apiCompareFoods(foods)');
console.log('  - updateFoodSearchWithAPI(query)');
console.log('  - updateMealTotalsWithAPI(ingredients)');
console.log('  - setupFoodAutocomplete(inputElement)');
