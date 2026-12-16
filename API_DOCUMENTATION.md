# 🍽️ CutIQ Nutrition API Documentation

Your backend API for nutrition data, meal calculations, and ingredient lookups.

## Getting Started

### Installation
```bash
npm install
```

### Environment Setup
```bash
# Copy the example file
cp .env.example .env

# Edit .env with your configuration
# Firebase credentials (optional - for future use)
# USDA API key (optional - get from https://fdc.nal.usda.gov/api-key-signup)
```

### Running the Server
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The API will be available at `http://localhost:5000`

---

## 📡 API Endpoints

### Health Check
**GET** `/api/health`

Check if the API is running.

```bash
curl http://localhost:5000/api/health
```

Response:
```json
{
  "status": "API is healthy!"
}
```

---

### Search for Food
**GET** `/api/nutrition/search?q=chicken`

Search for food items and get their nutrition information.

**Query Parameters:**
- `q` (required): Search query (e.g., "chicken", "rice", "broccoli")

**Example:**
```bash
curl "http://localhost:5000/api/nutrition/search?q=chicken"
```

**Response:**
```json
{
  "success": true,
  "results": [
    {
      "name": "chicken breast",
      "protein": 31,
      "carbs": 0,
      "fat": 3.6,
      "cals": 165,
      "serving": "100g"
    }
  ]
}
```

---

### Get Ingredient Nutrition
**GET** `/api/nutrition/ingredient/:name`

Get detailed nutrition information for a specific ingredient.

**Parameters:**
- `name`: Ingredient name (e.g., "chicken breast", "rice", "eggs")

**Example:**
```bash
curl http://localhost:5000/api/nutrition/ingredient/salmon
```

**Response:**
```json
{
  "success": true,
  "nutrition": {
    "name": "salmon",
    "protein": 25,
    "carbs": 0,
    "fat": 13,
    "cals": 208,
    "serving": "100g"
  }
}
```

---

### Compare Foods
**GET** `/api/nutrition/compare?foods=chicken&foods=beef&foods=salmon`

Compare nutrition between multiple foods.

**Query Parameters:**
- `foods` (required): Array of food names to compare

**Example:**
```bash
curl "http://localhost:5000/api/nutrition/compare?foods=chicken&foods=beef&foods=salmon"
```

**Response:**
```json
{
  "success": true,
  "comparison": [
    {
      "name": "chicken",
      "protein": 31,
      "carbs": 0,
      "fat": 3.6,
      "cals": 165
    },
    {
      "name": "beef",
      "protein": 26,
      "carbs": 0,
      "fat": 15,
      "cals": 250
    },
    {
      "name": "salmon",
      "protein": 25,
      "carbs": 0,
      "fat": 13,
      "cals": 208
    }
  ]
}
```

---

### Calculate Meal Calories
**POST** `/api/nutrition/meal-calories`

Calculate total nutrition for a complete meal based on ingredients and quantities.

**Request Body:**
```json
{
  "ingredients": [
    {
      "name": "chicken breast",
      "quantity": 150,
      "unit": "g"
    },
    {
      "name": "rice",
      "quantity": 200,
      "unit": "g"
    },
    {
      "name": "broccoli",
      "quantity": 100,
      "unit": "g"
    }
  ]
}
```

**Example:**
```bash
curl -X POST http://localhost:5000/api/nutrition/meal-calories \
  -H "Content-Type: application/json" \
  -d '{
    "ingredients": [
      {"name": "chicken breast", "quantity": 150, "unit": "g"},
      {"name": "rice", "quantity": 200, "unit": "g"}
    ]
  }'
```

**Response:**
```json
{
  "success": true,
  "totals": {
    "totalCalories": 652,
    "totalProtein": "61.5",
    "totalCarbs": "56",
    "totalFat": "10.95",
    "ingredients": [
      {
        "name": "chicken breast",
        "quantity": 150,
        "unit": "g",
        "calories": 248,
        "protein": "46.5",
        "carbs": "0",
        "fat": "5.4"
      },
      {
        "name": "rice",
        "quantity": 200,
        "unit": "g",
        "calories": 260,
        "protein": "5.4",
        "carbs": "56",
        "fat": "0.6"
      }
    ]
  }
}
```

---

## 🔄 Connecting Frontend to API

Update your `public/index.html` to call the API:

```javascript
// Search for food
async function searchFood(query) {
  const response = await fetch(`http://localhost:5000/api/nutrition/search?q=${query}`);
  const data = await response.json();
  return data.results;
}

// Get meal calories
async function getMealCalories(ingredients) {
  const response = await fetch('http://localhost:5000/api/nutrition/meal-calories', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ingredients })
  });
  const data = await response.json();
  return data.totals;
}

// Example usage
const meals = await getMealCalories([
  { name: 'chicken breast', quantity: 150, unit: 'g' },
  { name: 'rice', quantity: 200, unit: 'g' }
]);
console.log('Total Calories:', meals.totalCalories);
```

---

## 📊 Available Ingredients (Fallback Database)

The API comes with a built-in database of common ingredients:
- chicken breast, beef, salmon
- rice, pasta, bread, oats, sweet potato
- eggs, cheese, milk, greek yogurt, peanut butter, olive oil
- broccoli, tomato, lettuce, carrot
- almonds, banana

**Add more** by editing `services/nutritionService.js` → `fallbackNutritionDb`

---

## 🔐 Future Enhancements

### 1. USDA FoodData Central API
Get real nutrition data from the USDA:
```bash
# Get API key from: https://fdc.nal.usda.gov/api-key-signup
# Add to .env: USDA_API_KEY=your_key
```

### 2. Database Integration
Store custom meals and nutrition profiles in Firebase/Firestore

### 3. User Profiles
Link meals to user accounts for tracking

### 4. Advanced Features
- Meal recommendations based on goals
- Macro tracking and analysis
- Shopping list generation
- Nutrition history

---

## 🐛 Troubleshooting

**"Cannot find module"**
→ Run `npm install` again

**"Port 5000 already in use"**
→ Change PORT in .env or kill the process

**"CORS errors"**
→ Update frontend fetch to use correct API URL

**"API timeout"**
→ USDA API may be down; uses fallback database automatically

---

## 📝 Project Structure

```
CutIQ/
├── server.js                 # Main server file
├── package.json             # Dependencies
├── .env.example             # Environment template
│
├── routes/
│   ├── nutrition.js         # Nutrition API routes
│   └── health.js            # Health check routes
│
├── controllers/
│   └── nutritionController.js # Route handlers
│
├── services/
│   └── nutritionService.js   # Business logic & nutrition data
│
└── middleware/              # (Ready for auth, etc)
```

---

## 🚀 Deployment

### Deploy to Heroku
```bash
npm install -g heroku-cli
heroku login
heroku create cutiq-api
git push heroku main
```

### Deploy to Firebase Cloud Functions
```bash
firebase init functions
npm install
firebase deploy --only functions
```

### Deploy to AWS Lambda
Use Serverless Framework or AWS SAM

---

**Happy coding! 🎉**
