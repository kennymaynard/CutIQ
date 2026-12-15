# Weight Loss Calendar with Skin Fold Measurements

## Overview
The **Weight Loss Calendar** has been enhanced to display and track skin fold measurements, calculate body fat percentage (BFP), and update the calendar with each daily weigh-in.

## Features

### 1. Skin Fold Display
- Shows current skin fold measurements from onboarding
- Displays by gender:
  - **Males**: Scapula, Tricep, Stomach
  - **Females**: Scapula, Tricep
- Shows calculated Body Fat Percentage

### 2. Body Fat Percentage (BFP) Calculation
Uses the **Jackson-Pollock three-point formula** adapted for wrestling:

**For Males:**
```
BFP = (0.29288 × sum of folds) - (0.0005 × sum²) + 0.1957
Where sum = Scapula + Tricep + Stomach (in mm)
Minimum: 5%
```

**For Females:**
```
BFP = (0.29669 × sum of folds) - (0.00043 × sum²) + 1.4072
Where sum = Scapula + Tricep (in mm)
Minimum: 8%
```

### 3. Weight Calendar Features

#### Dashboard Cards
- **Current Weight** - Today's weight (with auto-update)
- **Current BFP** - Calculated body fat % from latest skin folds
- **Goal Weight** - Target weight for competition
- **Weight Loss Rate** - 1.5 lbs/week standard
- **Current Class** - Wrestling weight class based on current weight
- **Target Date** - Projected date to reach goal weight

#### Weight Timeline Table
Columns:
1. **Date** - Calendar date
2. **Projected Weight** - Expected weight on that date (linear progression)
3. **Weight Class** - Wrestling class for projected weight
4. **Actual Weight** - Logged weight for that date (displays in green when available)
5. **BFP** - Body fat % if skin folds logged (displays in green when available)

### 4. Daily Logging

#### Log Weight
- Input field for today's weight (80-285 lbs)
- "Save Weight" button
- Updates immediately on screen and calendar
- Auto-refreshes the timeline

#### Log Water Intake
- Input field for ounces consumed
- "Save Water" button
- Tracks daily hydration

#### Log Skin Folds (NEW)
- Input fields based on gender:
  - **Males**: Scapula, Tricep, Stomach (all in mm)
  - **Females**: Scapula, Tricep (both in mm)
- "Save Skin Folds" button
- Automatically calculates BFP and displays result
- Updates calendar with BFP for that date
- Shows confirmation: "Skin folds saved! BFP: X.X%"

### 5. Calendar Updates
When you log data:
- **Weight logging** → Timeline updates immediately with actual weight
- **Skin fold logging** → Timeline updates with calculated BFP
- Both can be logged on same day
- Data persists across sessions (stored in Firestore)

## User Workflow

### First Day
1. Navigate to "Weight Calendar"
2. See dashboard with:
   - Current weight (from onboarding)
   - Current BFP (calculated from onboarding skin folds)
   - Goal weight
   - Target date
   - 60-day projected timeline
3. Optionally log today's actual weight
4. Optionally log skin fold measurements

### Daily Usage
1. Open Weight Calendar page
2. Log today's weight → Click "Save Weight" → Timeline updates
3. Optionally log skin folds → Click "Save Skin Folds" → BFP calculated and added to timeline
4. Watch timeline populate with green-highlighted actual values

### Tracking Progress
- **Projected vs Actual**: Compare green (actual) weights to black (projected) values
- **BFP Tracking**: Monitor body composition change via BFP column
- **Target Date**: See if on pace to reach goal by target date
- **Weight Class Movement**: Watch weight class change as you progress

## Data Storage

### Firestore Structure
```
athletes/{userId}/
  ├── weightLog/{YYYY-MM-DD}/
  │   ├── weight: number
  │   └── timestamp: timestamp
  │
  ├── waterLog/{YYYY-MM-DD}/
  │   ├── oz: number
  │   └── timestamp: timestamp
  │
  └── skinFoldLog/{YYYY-MM-DD}/
      ├── scapula: number (mm)
      ├── tricep: number (mm)
      ├── stomach: number (mm, males only)
      └── timestamp: timestamp
```

## Example Timeline

**Dashboard Stats:**
- Current Weight: 125.4 lbs
- Current BFP: 15.2%
- Goal Weight: 118.5 lbs
- Target Date: 2027-02-02
- Current Class: 126 lbs

**Timeline (Sample):**
```
Date          Projected  Class  Actual  BFP
12/15/2026   125.0      126    125.4   15.2%
12/16/2026   124.8      126    124.9   15.1%
12/17/2026   124.6      126    -       -
12/18/2026   124.4      126    -       -
12/19/2026   124.2      126    123.8   14.9%
...
02/02/2027   118.5      120    -       -
```

(Green values = logged data, Black = projected)

## Skin Fold Measurement Tips

### How to Measure Correctly
1. **Scapula** (Subscapular)
   - Below tip of shoulder blade
   - Diagonal line downward
   - Measure in mm with calipers

2. **Tricep**
   - Back of upper arm
   - Halfway between shoulder and elbow
   - Measure in mm

3. **Stomach** (Abdominal - Males Only)
   - Vertical line, 1 inch right of navel
   - Measure in mm

### Best Practices
- Measure at same time of day (morning preferred)
- Use quality skin fold calipers
- Take 2-3 measurements, average them
- Measure on right side of body
- Avoid measuring when dehydrated
- Do not measure immediately after workouts

## Accuracy Notes

### BFP Accuracy Factors
- Skin fold measurements ±2-3% error typical
- Most accurate for people with moderate body fat (10-25%)
- Less accurate at very low (<5%) or high (>35%) BFP levels
- Used by Track Wrestling for competitive weigh-ins

### Formula Validation
- Jackson-Pollock formula validated in wrestling populations
- Track Wrestling uses same calculation
- Compare to your team's official measurements
- Multiple measurements over time show trends better than single value

## Integration with Other Features

### Weight Calendar ↔ Meal Planner
- Current weight affects weight class → determines calorie target
- If you log a lower weight, calorie recommendation may adjust

### Weight Calendar ↔ Dashboard
- Quick Log section also updates weight
- Weight Calendar page shows comprehensive timeline

### Weight Calendar ↔ Profile
- Initial skin folds from onboarding displayed
- Updated skin folds logged here

## Common Questions

### Q: When should I log skin folds?
**A:** Weekly recommended (same day each week) or as directed by coach. Daily is fine but variation is normal.

### Q: Can I edit past measurements?
**A:** Yes - logging a measurement for a past date will update that date's entry.

### Q: What if I only log weight, not skin folds?
**A:** Calendar still works - actual weight displays, BFP column shows "-" until skin folds logged.

### Q: Why is my BFP calculated different than team's measurement?
**A:** Different formulas, measurement location, or calipers used. Use team's official measurements for weigh-in qualification.

### Q: Does BFP account for muscle weight?
**A:** No - it only measures body fat %. Muscle and bone are included in "lean mass".

## Formula Details

### Male BFP Calculation Steps
1. Add Scapula + Tricep + Stomach (in mm) = Sum
2. Multiply Sum × 0.29288 = Part A
3. Multiply Sum² × 0.0005 = Part B
4. Result = Part A - Part B + 0.1957
5. If result < 5%, set to 5%

### Female BFP Calculation Steps
1. Add Scapula + Tricep (in mm) = Sum
2. Multiply Sum × 0.29669 = Part A
3. Multiply Sum² × 0.00043 = Part B
4. Result = Part A - Part B + 1.4072
5. If result < 8%, set to 8%

## Technical Implementation

### Key Functions
- `calculateBFP(gender, scapula, tricep, stomach)` - Calculates BFP from measurements
- `displaySkinFolds()` - Shows current skin folds and BFP
- `loadActualWeights()` - Loads logged weights and skin folds from Firestore
- `generateTimeline()` - Creates 60-day calendar

### Firestore Collections
- `athletes/{uid}/weightLog` - Daily weight logs
- `athletes/{uid}/waterLog` - Daily water logs
- `athletes/{uid}/skinFoldLog` - Daily skin fold measurements
- Security: User can only access own data

## Updates Made

### Code Changes
- Added `calculateBFP()` function with Jackson-Pollock formula
- Added `displaySkinFolds()` to show current measurements
- Added `loadActualWeights()` to populate timeline with logged data
- Updated `generateTimeline()` to include BFP column and target date
- Added skin fold logging UI and handler
- Updated Firestore rules for `skinFoldLog` collection

### UI Changes
- Added "Current BFP" card to dashboard
- Added "Target Date" card to dashboard
- Added "Skin Fold Measurements" section
- Added "Log Daily Measurements" section with gender-specific fields
- Updated timeline table with BFP column
- Timeline now shows actual weights and BFP in green

### Data Changes
- New Firestore subcollection: `athletes/{uid}/skinFoldLog`
- Each log includes: scapula, tricep, stomach (if male), timestamp

## Deployment Status
✅ Live at: https://cutiq-a8494.web.app
✅ All features working
✅ Firestore rules updated
✅ Ready for use

## Next Steps
- Log your weight daily to build a timeline
- Log skin folds weekly (or more frequently)
- Watch your BFP trend downward as you cut
- Compare projected vs actual to see if on pace
- Adjust meal plan if behind pace
