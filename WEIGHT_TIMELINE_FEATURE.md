# Weight Timeline Feature

## Overview
The Weight Goal & Body Composition section allows users to set their goal weight and log daily weight measurements. The system will automatically calculate and display a projected timeline showing when they can reach their goal weight based on their weight loss rate.

## How to Use

### 1. Set Your Goal Weight
1. Navigate to the **⚖ Weight Management** section in the dashboard
2. Enter your **Assessment Weight** (starting weight in lbs)
3. Enter your **Goal/Target Weight** (target weight in lbs)
4. Click **Save Goal Weight**
5. The system will display:
   - Current assessment weight
   - Goal weight
   - Remaining weight to lose

### 2. Enter Body Composition Measurements (Optional)
1. Select your **Gender** from the dropdown
2. If Female:
   - Subscapular measurement (mm)
   - Triceps measurement (mm)
3. If Male:
   - Triceps measurement (mm)
   - Subscapular measurement (mm)
   - Abdominal measurement (mm)

These measurements are stored with each weight log for tracking body composition changes.

### 3. Log Your Weight
1. Enter **Today's Date** (automatically defaults to today)
2. Enter **Today's Weight** in lbs
3. Click **Log Weight & Calculate Timeline**
4. The system will:
   - Save your weight entry with date, gender, and skinfold measurements
   - Calculate your weight loss rate
   - Display a projected timeline showing:
     - Dates
     - Days from today
     - Projected weight at each date
     - Status indicator when goal is reached

## Features

### Weight Timeline
- Displays up to 90 days of projected weight loss
- Calculates daily weight loss rate based on most recent entries
- Shows estimated completion date to reach goal weight
- Color-coded status indicator (✓ Goal!) when goal weight is reached
- Automatically recalculates when new weight is logged

### Data Persistence
- All weights, goals, and body composition data are saved to browser's localStorage
- Data persists even after closing the browser
- Previous goal weight and history are automatically loaded when you return

### Meal Planner Integration
- Goal weight is shared with the Meal Planner
- Calorie recommendations adjust based on goal weight class
- Use this to get personalized nutrition guidance

## Example Timeline

```
Date          Day         Projected Weight    Status
12/04/2026    Today       119.80 lbs         
12/05/2026    +1 days     119.54 lbs         
12/06/2026    +2 days     119.29 lbs         
...
01/16/2027    +43 days    108.75 lbs         
...
02/02/2027    +60 days    104.48 lbs         ✓ Goal!
```

## Weight Classes by Goal Weight

| Weight Range | Classification |
|---|---|
| ≥ 220 lbs | Heavyweight |
| ≥ 182 lbs | Light Heavyweight |
| ≥ 170 lbs | Middleweight |
| ≥ 160 lbs | Welterweight |
| ≥ 152 lbs | Lightweight |
| ≥ 145 lbs | Featherweight |
| ≥ 138 lbs | Bantamweight |
| ≥ 132 lbs | Junior Middleweight |
| ≥ 126 lbs | Junior Lightweight |
| ≥ 120 lbs | Superfeatherweight |
| ≥ 113 lbs | Superbantamweight |
| ≥ 106 lbs | Flyweight |
| < 106 lbs | Minimum weight |

## Technical Details

### API Functions (For Integration)
```javascript
// Get current goal weight
window.getCutIQGoalWeight()  // Returns goal weight in lbs

// Get calorie range for goal weight
window.getCutIQCalorieRange()  // Returns {min, max, label}
```

### Storage Keys
- `cutiq_assessment_weight` - Initial assessment weight
- `cutiq_goal_weight` - Target goal weight
- `cutiq_weight_history` - JSON array of weight entries with dates, measurements, and skinfolds

## Notes
- Weight loss rate is calculated from the difference between the latest two weight entries
- If only one entry exists, it estimates from assessment weight to current weight over 7 days
- Timeline assumes linear weight loss at current rate (actual results may vary)
- Consult with a sports nutritionist or healthcare provider for personalized guidance
- This tool is for tracking and planning, not medical advice
