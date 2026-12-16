# 🚀 CutIQ API Upgrade Complete!

You now have a full backend API for nutrition data. Here's what was set up:

## ✅ What You Got

### Backend Server
- ✅ **Express.js API server** running on port 5000
- ✅ **CORS enabled** for frontend communication
- ✅ **Built-in nutrition database** with 20+ common ingredients
- ✅ **USDA API integration** (ready for real food database)
- ✅ **Firebase compatible** (ready to store user meals)

### API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/health` | Check if API is running |
| GET | `/api/nutrition/search?q=chicken` | Search for foods |
| GET | `/api/nutrition/ingredient/salmon` | Get specific ingredient nutrition |
| GET | `/api/nutrition/compare?foods=...` | Compare multiple foods |
| POST | `/api/nutrition/meal-calories` | Calculate meal totals |

### Project Structure

```
CutIQ/
├── server.js                      # Main API server
├── package.json                   # Dependencies
├── .env.example                   # Configuration template
│
├── routes/                        # API route definitions
│   ├── nutrition.js
│   └── health.js
│
├── controllers/                   # Request handlers
│   └── nutritionController.js
│
├── services/                      # Business logic
│   └── nutritionService.js
│
├── API_DOCUMENTATION.md           # Full API docs
├── API_FRONTEND_INTEGRATION.js    # Ready-to-use functions
│
└── public/                        # Frontend (unchanged)
    └── index.html
```

---

## 🚀 Quick Start

### 1. Start the Backend Server

```bash
# Development (auto-reload on changes)
npm run dev

# Production
npm start
```

You should see:
```
🚀 CutIQ API Server running on port 5000
📍 http://localhost:5000
```

### 2. Test the API

```bash
# Test health check
curl http://localhost:5000/api/health

# Search for chicken
curl "http://localhost:5000/api/nutrition/search?q=chicken"

# Calculate meal nutrition
curl -X POST http://localhost:5000/api/nutrition/meal-calories \
  -H "Content-Type: application/json" \
  -d '{"ingredients":[{"name":"chicken breast","quantity":150,"unit":"g"},{"name":"rice","quantity":200,"unit":"g"}]}'
```

### 3. Connect Frontend to API

In `public/index.html`, add this near the top of the `<script>` section:

```javascript
// Copy the contents of API_FRONTEND_INTEGRATION.js here
// Or include it as an external script
```

Then use the functions:

```javascript
// Search for foods
const foods = await apiSearchFood('chicken');
console.log(foods);

// Calculate meal calories
const totals = await apiCalculateMealCalories([
  { name: 'chicken breast', quantity: 150, unit: 'g' },
  { name: 'rice', quantity: 200, unit: 'g' }
]);
console.log(totals.totalCalories);
```

---

## 🔧 Configuration

### Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Server
PORT=5000
NODE_ENV=development

# Firebase (optional - for future use)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email

# USDA API (optional - for real food database)
USDA_API_KEY=your-api-key
```

### Get USDA API Key (Optional)

1. Visit: https://fdc.nal.usda.gov/api-key-signup
2. Sign up for free API key
3. Add to `.env`: `USDA_API_KEY=your_key`

---

## 📚 Built-in Ingredients

The API includes nutrition data for:

**Proteins:** chicken breast, beef, salmon, eggs, cheese
**Grains:** rice, pasta, bread, oats, sweet potato
**Dairy:** milk, greek yogurt
**Fats:** olive oil, peanut butter, almonds
**Vegetables:** broccoli, tomato, lettuce, carrot, potato
**Fruits:** banana

**Add more** by editing `services/nutritionService.js` and adding to `fallbackNutritionDb`

---

## 🔄 Integration Examples

### Example 1: Update Meal Planner with API

```javascript
// In your meal generation code
async function generateMealWithAPI(goalCalories) {
  const meals = {
    breakfast: getRandomMeal('breakfasts'),
    lunch: getRandomMeal('lunches'),
    dinner: getRandomMeal('dinners'),
    snack: getRandomMeal('snacks')
  };
  
  // Convert to API format
  const ingredients = [];
  Object.values(meals).forEach(meal => {
    meal.ingredients.split(', ').forEach(ing => {
      ingredients.push({ name: ing, quantity: 100, unit: 'g' });
    });
  });
  
  // Get real nutrition data from API
  const totals = await apiCalculateMealCalories(ingredients);
  console.log('Meal totals:', totals);
  
  return { meals, nutrition: totals };
}
```

### Example 2: Food Search Autocomplete

```javascript
// Add to your HTML
<input id="mealSearch" type="text" placeholder="Search meals...">
<div id="searchResults"></div>

// In your script
const searchInput = document.getElementById('mealSearch');
searchInput.addEventListener('input', async (e) => {
  if (e.target.value.length < 2) return;
  
  const foods = await apiSearchFood(e.target.value);
  const resultsDiv = document.getElementById('searchResults');
  resultsDiv.innerHTML = foods
    .map(f => `<div>${f.name} - ${f.cals} cal</div>`)
    .join('');
});
```

### Example 3: Real-time Meal Calculation

```javascript
// Store ingredients as user adds them
let currentMealIngredients = [
  { name: 'chicken breast', quantity: 150, unit: 'g' },
  { name: 'rice', quantity: 200, unit: 'g' }
];

// When adding a new ingredient
async function addIngredientAndUpdate(name, quantity, unit) {
  currentMealIngredients.push({ name, quantity, unit });
  
  // Recalculate totals
  const totals = await apiCalculateMealCalories(currentMealIngredients);
  
  // Update UI
  document.getElementById('totalCals').textContent = totals.totalCalories;
  document.getElementById('totalProtein').textContent = totals.totalProtein;
  document.getElementById('totalCarbs').textContent = totals.totalCarbs;
  document.getElementById('totalFat').textContent = totals.totalFat;
}
```

---

## 🌐 Deployment Options

### Option 1: Heroku (Free Tier)
```bash
heroku create cutiq-api
git push heroku main
# Your API will be at: https://cutiq-api.herokuapp.com
```

### Option 2: Firebase Cloud Functions
```bash
firebase init functions
firebase deploy --only functions
```

### Option 3: AWS Lambda + Serverless
```bash
npm install -g serverless
serverless deploy
```

### Option 4: Keep Local (Development)
Just run `npm run dev` - works great for testing!

---

## 🛠️ Next Steps

### 1. Test the API
```bash
npm run dev
# Try the curl examples in API_DOCUMENTATION.md
```

### 2. Integrate with Frontend
- Copy `API_FRONTEND_INTEGRATION.js` functions to `public/index.html`
- Update meal planner to call API functions
- Test in browser console

### 3. Add More Features
- [ ] User meal history (save to Firebase)
- [ ] Favorite meals
- [ ] Macro tracking
- [ ] Weight prediction
- [ ] Shopping list generation

### 4. Deploy
- [ ] Get USDA API key
- [ ] Deploy backend to production
- [ ] Update frontend API_BASE_URL to production URL
- [ ] Deploy frontend to Firebase Hosting

---

## 📖 Documentation

- **API_DOCUMENTATION.md** - Complete API reference
- **API_FRONTEND_INTEGRATION.js** - Ready-to-use frontend functions
- **API_UPGRADE.md** - This file

---

## 🐛 Common Issues

**"Cannot find module express"**
→ Run: `npm install`

**"Port 5000 already in use"**
→ Change PORT in .env or kill: `lsof -ti:5000 | xargs kill -9`

**"CORS error from frontend"**
→ Make sure API is running and API_BASE_URL is correct

**"API timeout"**
→ USDA service might be down (uses local fallback automatically)

---

## ✨ You're All Set!

Your CutIQ app now has a production-ready API for:
- ✅ Searching foods
- ✅ Getting nutrition data
- ✅ Calculating meal totals
- ✅ Comparing foods
- ✅ Future integrations (USDA, Stripe, etc.)

**Next:** Run `npm run dev` and start building! 🚀
