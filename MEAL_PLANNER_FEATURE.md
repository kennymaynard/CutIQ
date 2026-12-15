# Weekly Meal Planner Feature

## Overview
CutIQ now includes a **Weekly Meal Planner** that allows users to:
- Generate a randomized 7-day meal plan
- Customize meals by editing them directly
- Apply calorie deficits (0-20%) to their daily target
- Save and load meal plans from Firestore
- View calorie targets and protein content

## Key Features

### 1. Calorie Target Calculation
- Automatically calculates daily calorie target based on user's goal weight class
- Target ranges from 1600 cal (Flyweight) to 2800 cal (Heavyweight)

### 2. Calorie Deficit Control
- Slider allows users to apply 0-20% calorie deficit
- Displays adjusted calorie target in real-time
- Example: 2000 cal base → 10% deficit = 1800 cal target

### 3. Weekly Meal Generation
- **Generate Weekly Plan** button creates a 7-day randomized meal plan
- Each day includes: Breakfast, Lunch, Dinner, and Snack
- Meals are pulled from an internal database with calorie/macro information

### 4. Editable Meal Plan
- Each meal is in an editable text field
- Users can customize any meal name
- Changes are tracked in-memory before saving

### 5. Meal Database
Built-in meal options including:

#### Breakfasts (8 options)
- Oatmeal w/ Berries (300 cal, 10g protein)
- Eggs & Toast (350 cal, 20g protein)
- Greek Yogurt & Granola (280 cal, 15g protein)
- Chicken Sausage & Hash Browns (400 cal, 25g protein)
- Protein Pancakes (320 cal, 30g protein)
- Smoothie Bowl (310 cal, 12g protein)
- Avocado Toast (280 cal, 12g protein)
- Bacon & Eggs (380 cal, 22g protein)

#### Lunches (8 options)
- Grilled Chicken Breast w/ Rice (450 cal, 40g protein)
- Turkey & Avocado Wrap (420 cal, 30g protein)
- Tuna Salad (320 cal, 35g protein)
- Beef & Broccoli (480 cal, 45g protein)
- Salmon & Sweet Potato (520 cal, 38g protein)
- Chicken & Pasta Primavera (490 cal, 42g protein)
- Turkey Meatball Sub (410 cal, 35g protein)
- Steak & Potatoes (550 cal, 48g protein)

#### Dinners (8 options)
- Grilled Salmon w/ Veggies (480 cal, 42g protein)
- Lean Ground Turkey Tacos (420 cal, 38g protein)
- Chicken Fajitas (450 cal, 40g protein)
- Baked Tilapia w/ Rice (400 cal, 38g protein)
- Sirloin Steak w/ Asparagus (520 cal, 48g protein)
- Herb Roasted Chicken (400 cal, 42g protein)
- Shrimp Pad Thai (460 cal, 32g protein)
- Meatloaf w/ Sweet Potato (490 cal, 45g protein)

#### Snacks (8 options)
- Protein Bar (200 cal, 20g protein)
- Mixed Nuts (180 cal, 6g protein)
- Greek Yogurt (120 cal, 15g protein)
- Apple w/ Almond Butter (200 cal, 7g protein)
- Cheese & Crackers (180 cal, 8g protein)
- Protein Shake (150 cal, 25g protein)
- Beef Jerky (140 cal, 20g protein)
- Cottage Cheese (110 cal, 14g protein)

### 6. Persistence
- Meal plans are saved to Firestore under: `athletes/{uid}/mealPlans/{weekId}`
- Uses today's date (YYYY-MM-DD format) as the week ID
- Automatically loads saved plan when user navigates to Meal Planner page

### 7. UI/UX
- Clean card-based layout for each day
- Grid display showing all days at once
- Color-coded sections with meal information
- Shows totals: Calories, Protein, and Deficit Target for each day

## User Workflow

### First Time User
1. Click "Meal Planner" in navigation
2. See "No meal plan yet" message
3. Click "Generate Weekly Plan"
4. Random 7-day plan is created with meals displayed
5. Adjust deficit slider if desired (optional)
6. Edit any meal by clicking the text field
7. Click "Save Changes" to persist to Firestore

### Returning User
1. Click "Meal Planner" in navigation
2. If a plan exists for today, it's automatically loaded
3. Can regenerate with "Generate Weekly Plan" (overrides existing)
4. Can adjust meals and save again

## Data Structure

### Stored in Firestore
```javascript
{
  plan: {
    Monday: {
      breakfast: { name: "...", cals: 300, protein: 10, ... },
      lunch: { name: "...", cals: 450, protein: 40, ... },
      dinner: { name: "...", cals: 480, protein: 42, ... },
      snack: { name: "...", cals: 200, protein: 20, ... }
    },
    // ... Tuesday through Sunday
  },
  dailyTarget: 1800,
  deficit: 10,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

## Technical Details

### Key Functions
- `updateCalorieTarget()` - Calculates base calorie target from goal weight
- `updateCalorieDeficit()` - Applies deficit % to get adjusted target
- `getRandomMeal(category)` - Pulls random meal from database
- `generateWeeklyPlan()` - Creates 7-day plan and saves to Firestore
- `displayMealPlan(plan, dailyTarget)` - Renders plan UI
- `saveMealPlan()` - Saves edited plan to Firestore
- `loadMealPlan()` - Loads saved plan on page load

### Firestore Rules
```
match /athletes/{uid} {
  match /mealPlans/{document=**} {
    allow read, write: if own(uid);
  }
}
```

## Calorie Targets by Weight Class
- Heavyweight (220+): 2800 cal
- L. Heavyweight (182): 2600 cal
- Middleweight (170): 2500 cal
- Welterweight (160): 2400 cal
- Lightweight (152): 2300 cal
- Featherweight (145): 2200 cal
- Bantamweight (138): 2100 cal
- J. Middleweight (132): 2000 cal
- J. Lightweight (126): 1900 cal
- Superfeatherweight (120): 1800 cal
- Superbantamweight (113): 1700 cal
- Flyweight (106): 1600 cal

## Future Enhancements
- Add ability to swap meals with similar calories
- Support for user preferences (vegetarian, allergies, dislikes)
- Multiple saved meal plans per week
- Integration with food logging to track actual vs. planned
- Macro breakdown (carbs/fats) display
- Export meal plan as PDF
- Shopping list generation from meal plan
- Meal prep instructions and recipes
