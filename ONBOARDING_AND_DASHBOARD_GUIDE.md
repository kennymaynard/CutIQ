# CutIQ Onboarding & Dashboard System

## Overview

The complete onboarding and dashboard system guides new users through initial setup and provides a personalized nutrition and weight management dashboard.

## User Flow

### 1. First Login - Onboarding Modal
When a user visits the app for the first time, they see a modal overlay asking them to complete their profile:

**Collected Information:**
- **Personal Info**
  - Full Name
  - Date of Birth
  - Height (inches)

- **Weight Information**
  - Assessment Weight (starting weight at official assessment)
  - Today's Weight (current weight)
  - Goal Weight (target weight for competition)

- **Nutrition Preferences**
  - Food Dislikes & Allergies (comma-separated list)

**Validation:**
- All fields required
- Goal weight must be ≤ assessment weight
- Error messages displayed if validation fails

**On Completion:**
- Profile saved to localStorage
- Modal closes
- User redirected to main dashboard

### 2. Main Dashboard

Once onboarding is complete, the user sees the personalized dashboard with:

#### Profile Summary Card
- Weight Class (determined by goal weight)
- Daily Calorie Target
- Base calorie recommendation
- Current deficit setting

#### Calorie Deficit Slider
- Adjust from 0-1000 calories/day
- Shows current deficit setting
- Updates calorie targets in real-time
- Options:
  - Maintenance (0 cal deficit)
  - Light deficit (300-500 cal)
  - Moderate deficit (500-750 cal)
  - Custom (up to 1000 cal)

#### Weekly Meal Plan Section
- Create new meal plans
- Save multiple plans (Weekly Plan 1, 2, etc.)
- Select saved plans from dropdown
- Generate meal plan based on:
  - Goal weight
  - Calorie target
  - Current deficit setting
- Plans show total calories per day

#### Today's Food Log
**At-a-Glance Metrics:**
- Total Calories logged
- Remaining calories
- Protein (g)
- Carbs (g)
- Fat (g)

**Log Food Section:**
- Food name input
- Calories input
- Protein, Carbs, Fat inputs (optional for detailed tracking)
- Log button adds entry to table
- Table shows all logged foods with nutritional breakdown

**Features:**
- Tracks daily totals
- Shows remaining calories vs target
- Food logs persist in localStorage
- Resets daily

## Features

### Weight Class System
Based on goal weight, automatically determines:
- Weight classification (Heavyweight, Middleweight, Flyweight, etc.)
- Base calorie recommendations
- Appropriate meal planning ranges

Weight Classes:
| Goal Weight | Classification |
|---|---|
| ≥ 220 lbs | Heavyweight (2600-3000 cal) |
| ≥ 182 lbs | Light Heavyweight (2400-2800 cal) |
| ≥ 170 lbs | Middleweight (2300-2700 cal) |
| ≥ 160 lbs | Welterweight (2200-2600 cal) |
| ≥ 152 lbs | Lightweight (2100-2500 cal) |
| ≥ 145 lbs | Featherweight (2000-2400 cal) |
| ≥ 138 lbs | Bantamweight (1950-2350 cal) |
| ≥ 132 lbs | Junior Middleweight (1900-2300 cal) |
| ≥ 126 lbs | Junior Lightweight (1850-2250 cal) |
| ≥ 120 lbs | Superfeatherweight (1800-2200 cal) |
| ≥ 113 lbs | Superbantamweight (1750-2150 cal) |
| ≥ 106 lbs | Flyweight (1700-2100 cal) |
| < 106 lbs | Minimum weight (1650-2000 cal) |

### Calorie Deficit Management
Users can adjust their calorie deficit using a slider:
- **No Deficit**: Eat at maintenance calories for weight class
- **Light Deficit** (300-500 cal): Gradual weight loss
- **Moderate Deficit** (500-750 cal): Standard weight loss
- **Custom Deficit** (up to 1000 cal): Advanced users

Deficit = Base Calories - Selected Deficit = Daily Target

### Meal Plan Builder
- **Generate**: Auto-create a weekly plan based on calorie target
- **Custom**: Build your own meal plan
- **Save Multiple Plans**: Save and switch between different plans
- **Adjust**: Modify meals, swap recipes, adjust portions

Each plan stores:
- Plan name and ID
- Creation date
- Target calories per day
- Deficit applied
- List of assigned meals

### Food Logging
Complete food tracking with:
- **Quick Log**: Just enter food and calories
- **Detailed Log**: Include protein, carbs, fat for macro tracking
- **Daily Summary**: See totals and remaining calories
- **History**: All logged foods displayed in table

Data stored:
- Date (tracked daily)
- Food name
- Calories
- Macros (P/C/F)
- Persistent in localStorage

## Data Storage

### localStorage Keys
- `cutiq_user_profile` - User profile (name, DOB, weights, height)
- `cutiq_assessment_weight` - Assessment weight for weight tracker
- `cutiq_goal_weight` - Goal weight for weight tracker
- `cutiq_weight_history` - Historical weight entries
- `cutiq_meal_plans` - Saved meal plans
- `cutiq_food_log` - Daily food log entries

### Data Persistence
- All data stored in browser's localStorage
- Data persists across sessions
- Can be cleared by user via browser settings
- Future: Cloud sync to Firebase

## Integration Points

### Weight Tracker Integration
- Uses goal weight from onboarding
- Syncs with weight log section
- Calculates projected timeline to goal

### Meal Planner Integration
- Uses calorie target from profile
- Adjusts for deficit setting
- Accounts for user dislikes/allergies
- Personalizes recommendations by weight class

### Global Exports
```javascript
window.getCutIQUserProfile()      // Returns full user profile
window.getCutIQCurrentDeficit()   // Returns current deficit setting
window.getCutIQGoalWeight()       // Returns goal weight
window.getCutIQCalorieRange()     // Returns calorie range for weight class
```

## User Workflow Example

1. **First Visit**
   - Onboarding modal appears
   - User enters: John Doe, DOB, 70", 119.8 lbs assessment, 118.5 lbs today, 107 lbs goal
   - Dislikes: Mushrooms, Liver
   - Clicks "Complete Setup"

2. **Dashboard Loads**
   - Shows "Welcome, John Doe!"
   - Weight Class: Superbantamweight (107 lbs)
   - Daily Calorie Target: 1950 cal (base)
   - Deficit slider at 0 (maintenance)

3. **Adjust Deficit**
   - User slides deficit to 500 cal/day
   - Target updates to 1450 cal/day
   - Message: "500 cal/day deficit"

4. **Generate Meal Plan**
   - Click "Generate Plan"
   - System creates "Weekly Plan 1" at 1450 cal/day
   - Ready to add meals

5. **Log Food**
   - Breakfast: Eggs (3), Oats, Toast = 450 cal
   - Lunch: Chicken, Rice, Veggies = 650 cal
   - Snack: Protein shake = 200 cal
   - Dinner: Salmon, Asparagus, Potato = 500 cal
   - **Total: 1800 cal** (350 over target, shows "Remaining: -350")

6. **Track Weight**
   - Go to "Weight Management" tab
   - Log today's weight: 118.5 lbs
   - System calculates timeline to goal (107 lbs)
   - Shows projected reach date

## Customization

### Edit Profile
- Navigate to "Profile & Assessment"
- Update any information
- Changes auto-save

### Create Multiple Meal Plans
- Each plan is independent
- Different deficit settings per plan
- Switch between plans from dropdown

### Adjust Food Log
- Logs reset daily at midnight
- Previous logs stored in history
- Can view past day's logs

## Technical Notes

- **No Backend Required**: Works entirely client-side with localStorage
- **Responsive Design**: Mobile and desktop friendly
- **Fast**: Instant data updates and calculations
- **Offline**: Works without internet connection
- **Future Ready**: Structured for Firebase cloud sync

## Troubleshooting

### Onboarding Modal Not Appearing
- Check browser localStorage settings
- Ensure localStorage is enabled
- Try clearing cache and refreshing

### Calorie Target Shows "-"
- Complete onboarding with all required fields
- Ensure goal weight is entered
- Refresh page

### Food Log Not Saving
- Check localStorage limit (usually 5-10MB)
- Verify food and calorie fields are filled
- Try clearing old food log data

### Meal Plans Not Showing
- Generate a new plan first
- Check localStorage for `cutiq_meal_plans`
- Verify dropdown is updated after generation

## Future Enhancements

1. **Recipe Integration**: Browse and select recipes for meals
2. **Grocery List**: Auto-generate shopping list from meals
3. **Charts & Graphs**: Visual weight loss progress
4. **Meal Prep**: Weekly prep instructions
5. **Cloud Sync**: Firebase integration for multi-device sync
6. **Notifications**: Reminders for meals and weigh-ins
7. **History**: View past meal plans and food logs
8. **Social**: Share meal plans with coaches/trainers
