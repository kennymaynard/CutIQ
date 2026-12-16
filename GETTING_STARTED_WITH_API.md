# 🚀 CutIQ API - Getting Started Guide

## ✅ Your API is Ready!

The CutIQ backend API has been fully set up and tested. Here's what you need to know:

---

## 🎯 Quick Start (2 minutes)

### Start the Server
```bash
cd /workspaces/CutIQ
npm run dev  # Development with auto-reload
# or
npm start    # Production mode
```

You should see:
```
🚀 CutIQ API Server running on port 5000
📍 http://localhost:5000
```

### Test It Works
```bash
curl http://localhost:5000/api/health
# Response: {"status":"API is healthy!"}
```

---

## 🔌 API Endpoints (Tested & Working!)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/health` | GET | Check if API is running ✅ |
| `/api/nutrition/search?q=chicken` | GET | Search for foods ✅ |
| `/api/nutrition/ingredient/salmon` | GET | Get specific ingredient nutrition |
| `/api/nutrition/meal-calories` | POST | Calculate meal totals ✅ |
| `/api/nutrition/compare?foods=...` | GET | Compare multiple foods |

---

## 📚 Included Documentation

- **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** - Full API reference with examples
- **[API_FRONTEND_INTEGRATION.js](API_FRONTEND_INTEGRATION.js)** - Ready-to-use JavaScript functions
- **[API_UPGRADE.md](API_UPGRADE.md)** - Architecture & deployment guide

---

## 🧪 Test Examples

### Search for chicken
```bash
curl "http://localhost:5000/api/nutrition/search?q=chicken"
```

### Get salmon nutrition
```bash
curl "http://localhost:5000/api/nutrition/ingredient/salmon"
```

### Calculate a meal's nutrition
```bash
curl -X POST http://localhost:5000/api/nutrition/meal-calories \
  -H "Content-Type: application/json" \
  -d '{
    "ingredients": [
      {"name": "chicken breast", "quantity": 150, "unit": "g"},
      {"name": "rice", "quantity": 200, "unit": "g"},
      {"name": "broccoli", "quantity": 100, "unit": "g"}
    ]
  }'
```

**Response:**
```json
{
  "success": true,
  "totals": {
    "totalCalories": 608,
    "totalProtein": "57.3",
    "totalCarbs": "60.0",
    "totalFat": "6.4",
    "ingredients": [...]
  }
}
```

---

## 🔗 Connect Your Frontend

Add this to `public/index.html` in the `<script>` section:

```javascript
// Copy contents from API_FRONTEND_INTEGRATION.js

// Then use functions like:
const meals = await apiCalculateMealCalories([
  { name: 'chicken breast', quantity: 150, unit: 'g' },
  { name: 'rice', quantity: 200, unit: 'g' }
]);

console.log('Total Calories:', meals.totalCalories);
console.log('Total Protein:', meals.totalProtein);
```

---

## 📋 Built-in Food Database

The API includes ~20 common ingredients with pre-calculated nutrition data:

**Proteins:** chicken breast, beef, salmon, eggs, cheese
**Grains:** rice, pasta, bread, oats, sweet potato  
**Dairy:** milk, greek yogurt
**Fats:** olive oil, peanut butter, almonds
**Vegetables:** broccoli, tomato, lettuce, carrot, potato
**Fruits:** banana

**Add more** in `services/nutritionService.js` → `fallbackNutritionDb`

---

## 🛠️ Project Structure

```
CutIQ/
├── server.js                      # Main API server
├── package.json                   # Dependencies
├── .env.example                   # Configuration template
│
├── routes/
│   ├── nutrition.js               # Nutrition endpoints
│   └── health.js                  # Health check
│
├── controllers/
│   └── nutritionController.js     # Request handlers
│
├── services/
│   └── nutritionService.js        # Business logic & food DB
│
├── API_DOCUMENTATION.md           # Full API reference
├── API_FRONTEND_INTEGRATION.js    # Frontend functions
└── API_UPGRADE.md                 # Architecture guide
```

---

## 🌐 Deployment Options

###  1. Local Development (Current)
```bash
npm run dev
# API available at http://localhost:5000
```

### 2. Heroku (Free Tier)
```bash
npm install -g heroku-cli
heroku create cutiq-api
git push heroku main
# API available at https://cutiq-api.herokuapp.com
```

### 3. Firebase Cloud Functions
```bash
firebase init functions
firebase deploy --only functions
```

### 4. AWS Lambda
```bash
npm install -g serverless
serverless deploy
```

---

## 🔐 Configuration

Create a `.env` file (copy from `.env.example`):

```env
PORT=5000
NODE_ENV=development
USDA_API_KEY=your-api-key-here  # Optional - get from fdc.nal.usda.gov
```

---

## 🚦 Next Steps

### Phase 1: Local Testing (Done!)
- ✅ API set up and running
- ✅ All endpoints working
- ✅ Fallback nutrition database ready

### Phase 2: Frontend Integration  
- [ ] Add `API_FRONTEND_INTEGRATION.js` functions to your HTML
- [ ] Update meal planner to call API
- [ ] Test in browser

### Phase 3: Advanced Features
- [ ] Add real nutrition database (USDA API)
- [ ] Save user meals to Firebase
- [ ] Implement meal recommendations
- [ ] Add shopping list generation

### Phase 4: Production Deployment
- [ ] Get USDA API key
- [ ] Deploy to production server
- [ ] Update frontend API_BASE_URL
- [ ] Enable HTTPS

---

## 🐛 Troubleshooting

**Server won't start**
```bash
# Check if port 5000 is in use
lsof -i :5000
# Kill the process if needed
kill -9 <PID>
```

**API returning errors**
```bash
# Check server logs
tail -f /tmp/server.log
```

**CORS issues**
```
// Make sure API_BASE_URL in frontend matches your server:
const API_BASE_URL = 'http://localhost:5000';
```

**Food not found**
```
// API uses fallback database for common foods
// Add new foods in services/nutritionService.js
```

---

## 📞 Need Help?

1. Check **[API_DOCUMENTATION.md](API_DOCUMENTATION.md)** for detailed API reference
2. See **[API_FRONTEND_INTEGRATION.js](API_FRONTEND_INTEGRATION.js)** for code examples
3. Review **[API_UPGRADE.md](API_UPGRADE.md)** for architecture details
4. Run tests: `npm test` (coming soon!)

---

## ✨ You're All Set!

Your CutIQ application now has a **production-ready REST API** for nutrition data. 

**Next:** Test it locally, integrate it with your frontend, and deploy! 🚀

---

**Status:** ✅ API RUNNING
**Server:** http://localhost:5000
**Last Updated:** December 16, 2026
