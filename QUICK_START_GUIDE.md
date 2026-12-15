# CutIQ - Quick Start Guide

## 🎯 First Time Setup

### Step 1: Complete Onboarding (~ 2 minutes)
When you open CutIQ for the first time, you'll see a setup modal. Fill in:

1. **Personal Info**
   - Your full name
   - Date of birth
   - Height (in inches)

2. **Weight Goals**
   - Assessment weight (your official starting weight)
   - Today's weight
   - Goal weight (target for competition)

3. **Food Preferences**
   - Any allergies or foods you dislike (comma-separated)
   - Example: `mushrooms, peanuts, dairy`

4. Click **"Complete Setup"**

✅ **Done!** Your profile is saved and dashboard loads automatically.

---

## 📊 Main Dashboard Overview

Your personalized dashboard shows:

### Profile Cards
- **Weight Class**: Auto-determined from your goal weight
- **Daily Calorie Target**: How many calories to eat per day
- **Base Calories**: Recommended amount for your weight class

### Calorie Deficit Slider
Adjust your daily deficit to control weight loss speed:
- **0 cal**: Maintenance (no weight loss)
- **300-500 cal**: Gradual weight loss (~0.6-1 lb/week)
- **500-750 cal**: Standard weight loss (~1-1.5 lb/week)
- **750-1000 cal**: Aggressive weight loss (~1.5-2 lb/week)

**Example:**
- Base calories: 1950 cal/day
- Deficit: 500 cal/day
- **Your target: 1450 cal/day**

### Weekly Meal Plan
1. Click **"Generate Plan"** to create a weekly plan
2. Plan is saved automatically
3. You can create multiple plans and switch between them
4. Future: Add specific meals and recipes

---

## 📝 Food Logging

Track what you eat to stay on target:

### How to Log Food

1. Enter **Food Name** (e.g., "Chicken breast")
2. Enter **Calories** (e.g., 165)
3. Optionally enter **Protein/Carbs/Fat** for detailed tracking
4. Click **"Log Food"**

✅ Entry appears in your food table

### Understanding Your Totals

The dashboard shows:
- **Total Calories**: How many calories you've eaten today
- **Remaining**: Calories left before hitting your target
- **Protein/Carbs/Fat**: Detailed macro breakdown

**Example Food Log:**
```
Breakfast: Eggs (3) + Oats + Toast = 450 cal
Lunch: Chicken + Rice + Veggies = 650 cal
Snack: Protein shake = 200 cal
Dinner: Salmon + Asparagus = 500 cal
━━━━━━━━━━━━━━━━━━━━━━━━━━
Total: 1800 cal / Target: 1450 cal
Remaining: -350 cal (over by 350)
```

---

## ⚖️ Weight Tracking

### Log Your Weight
1. Go to **"⚖ Weight Management"** tab
2. Enter today's date and weight
3. Enter optional body composition measurements
4. Click **"Log Weight & Calculate Timeline"**

✅ System calculates when you'll reach your goal

### View Your Timeline
See a projected calendar showing:
- Dates
- Days from today
- Projected weight on each date
- When you'll reach your goal

---

## 🎯 Weight Classes & Calorie Targets

Your weight class determines your calorie range:

| Goal Weight | Class | Base Calories |
|---|---|---|
| 220+ | Heavyweight | 2600-3000 |
| 182-220 | Light Heavyweight | 2400-2800 |
| 170-182 | Middleweight | 2300-2700 |
| 160-170 | Welterweight | 2200-2600 |
| 152-160 | Lightweight | 2100-2500 |
| 145-152 | Featherweight | 2000-2400 |
| 138-145 | Bantamweight | 1950-2350 |
| 132-138 | Junior Middleweight | 1900-2300 |
| 126-132 | Junior Lightweight | 1850-2250 |
| 120-126 | Superfeatherweight | 1800-2200 |
| 113-120 | Superbantamweight | 1750-2150 |
| 106-113 | Flyweight | 1700-2100 |
| <106 | Minimum | 1650-2000 |

---

## 💡 Tips for Success

### 1. Set Realistic Deficit
- Start with 300-500 cal deficit
- Increase if you feel good
- Never exceed 1000 cal deficit

### 2. Log Everything
- Breakfast, lunch, dinner, snacks
- Drinks with calories (protein shakes, juice)
- Dressings and cooking oils
- More accurate logging = better results

### 3. Check Weight Regularly
- Weigh yourself same time each day (morning after bathroom)
- Log weight every few days
- Track the trend, not daily fluctuations

### 4. Use Your Meal Plan
- Plan meals before the week starts
- Prep ingredients on Sunday
- Adjust meals based on what you have available

### 5. Stay Flexible
- Food log resets daily
- Adjust deficit if needed
- Create multiple meal plans for variety

---

## ⚙️ Settings & Profile

### Change Profile Info
1. Go to **"Profile & Assessment"** tab
2. Update any information
3. Changes save automatically

### Reset Data
To start over:
1. Open browser developer tools (F12)
2. Go to Application → Local Storage
3. Find and delete:
   - `cutiq_user_profile`
   - `cutiq_food_log`
   - `cutiq_meal_plans`
4. Refresh page - onboarding appears again

---

## 🚀 Navigation

**Main Dashboard Tabs:**
- **Overview**: Welcome screen
- **Profile & Assessment**: Your info
- **Nutrition / Grocery**: Meal planner
- **Notifications**: Reminders
- **Reports**: History & analytics
- **⚖ Weight Management**: Weight tracking
- **Food Log**: Daily nutrition
- **Post-weigh-in Fuel**: Recovery meals
- **Account**: Settings

---

## ❓ Common Questions

**Q: Can I save multiple meal plans?**
A: Yes! Click "Generate Plan" to create new plans. Select from dropdown to switch.

**Q: What if I go over my calorie target?**
A: It's okay! Track it and get back on target the next day. One day doesn't ruin progress.

**Q: How do I add custom foods?**
A: Just log the food name and calories. You can estimate or search calories online.

**Q: Does my data sync across devices?**
A: Currently stored on this device only. Cloud sync coming soon!

**Q: Can I edit/delete logged foods?**
A: Currently no - but you can track corrections by logging negative calories. Coming soon: edit/delete.

**Q: What if I forget my onboarding info?**
A: It's saved in localStorage. Just refresh the page and dashboard loads.

---

## 📞 Support

For issues or questions:
1. Check the full documentation in `ONBOARDING_AND_DASHBOARD_GUIDE.md`
2. Review `WEIGHT_TIMELINE_FEATURE.md` for weight tracking
3. Try refreshing the page
4. Clear localStorage and start fresh if needed

**Happy cutting! 💪**
