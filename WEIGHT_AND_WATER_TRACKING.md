# Daily Weight & Water Intake Tracking + Wrestling BFP Calculator

Complete guide for tracking daily weight, water intake, and calculating wrestling body fat percentage (BFP) with eligibility weight ranges.

## Overview

The enhanced weight management system now includes:
- **Daily Weight Logging**: Track your weight each day
- **Water Intake Tracker**: Log water consumption throughout the day
- **Wrestling BFP Calculator**: Calculate body fat % using official wrestling formulas
- **Eligibility Weight Ranges**: Automatic calculation of max/min eligible weights based on BFP
- **Weight Timeline**: Project when you'll reach your goal weight with daily tracking

## Features

### 1. Daily Weight Logging

Track your weight each day with automatic calculations of weight changes.

**How to log weight:**
1. Open the "Weight Goal & Body Composition" section
2. Click "Daily Weight & Water Tracking"
3. Enter today's date and your weight (in lbs)
4. Click "Log Weight"

**What you'll see:**
- Confirmation message with date and weight
- Running total of weight lost to goal
- Weight history table showing:
  - Date of entry
  - Weight logged
  - Change from previous day (+/- lbs)
  - Associated BFP % if assessment exists for that date

**Storage:**
- Each weight entry is saved in `cutiq_daily_weight_log` in localStorage
- Sorted by most recent date first
- Displays up to 14 most recent entries

**Example:**
```
Date         Weight  Change  BFP %
12/15/2026   118.5   -1.2    -
12/14/2026   119.7   -0.8    15.2%
12/13/2026   120.5   -       14.9%
```

### 2. Water Intake Tracker

Log how much water you drink throughout the day with time-stamped entries.

**How to log water:**
1. Enter the amount of water in ounces (oz)
2. Click "Add Water" button
3. Entry is added with current time

**Viewing your intake:**
- Total water for today displays at top
- Table shows each logged drink with:
  - Time logged
  - Amount (oz)
  - Delete button to remove entry

**Managing water log:**
- Click "Reset Daily Log" to clear all entries for today
- Automatically resets based on calendar date
- Press Delete button on any entry to remove it

**Storage:**
- Each day's water log is stored separately
- Format: `cutiq_water_log` with date as key
- Persists across page refreshes

**Daily Target:**
- Athletes typically aim for 50-100+ oz/day
- Increase intake during training and weight cutting
- Adjust based on individual needs and guidance

**Example:**
```
Time    Amount  Action
14:35   16 oz   [Delete]
14:12   12 oz   [Delete]
13:45   20 oz   [Delete]
13:15   16 oz   [Delete]
---
Total Today: 64 oz
```

### 3. Wrestling Body Fat Percentage (BFP) Calculator

Calculate body fat percentage using official wrestling assessment formulas.

#### Formula Details

**Female Formula (Pollock et al.):**
```
BFP = -27.365 + (0.1667 × (Subscapular + Triceps))
```
Measurements needed:
- Subscapular skinfold (mm)
- Triceps skinfold (mm)

**Male Formula (Pollock et al.):**
```
BFP = -98.42 + (4.15 × sum of skinfolds) - (0.082 × weight in lbs)
```
Measurements needed:
- Triceps skinfold (mm)
- Subscapular skinfold (mm)
- Abdominal skinfold (mm)

#### How to Perform Assessment

**Before measuring:**
1. Measurements should be taken on the same day, same time (preferably morning)
2. Take measurements on right side of body
3. Use calibrated skinfold caliper
4. Take 2-3 measurements, record average
5. Measurements in millimeters (mm)

**Male Measurements (3-site):**

1. **Triceps**: 
   - Vertical fold at back of arm
   - Midpoint between shoulder and elbow
   - Typical: 8-15 mm

2. **Subscapular**:
   - Diagonal fold below shoulder blade
   - 1-2 cm below the inferior angle of scapula
   - Typical: 10-20 mm

3. **Abdominal**:
   - Vertical fold at naval level
   - 1-2 cm lateral to umbilicus
   - Typical: 15-30 mm

**Female Measurements (2-site):**

1. **Subscapular**:
   - Diagonal fold below shoulder blade
   - 1-2 cm below inferior angle of scapula
   - Typical: 10-15 mm

2. **Triceps**:
   - Vertical fold at back of arm
   - Midpoint between shoulder and elbow
   - Typical: 10-20 mm

#### Using the Calculator

1. Select assessment date and measured weight
2. Choose your gender (automatically shows correct measurement fields)
3. Enter skinfold measurements in millimeters
4. Click "Calculate BFP & Eligible Weight"

**Results shown:**
- **Body Fat %**: Your calculated body fat percentage
- **Lean Body Mass (LBM)**: Weight without fat (lbs)
- **Maximum Weight**: Highest weight you can be at that BFP (5% allowance)
- **Minimum Weight**: Lowest weight you can be at that BFP (2% loss allowance)

#### Eligibility Weight Calculation

Weights are calculated as:
```
Maximum Weight = LBM ÷ (1 - 0.05)      // 5% fat tolerance
Minimum Weight = LBM ÷ (1 - 0.02)      // 2% minimum
```

**Example for Male (120 lbs, BFP 15%):**
- LBM = 120 × (1 - 0.15) = 102 lbs
- Max Weight = 102 ÷ (1 - 0.05) = 107.4 lbs
- Min Weight = 102 ÷ (1 - 0.02) = 104.1 lbs
- Eligible range: 104.1 - 107.4 lbs

**Storage:**
- Each assessment saved in `cutiq_bfp_assessments`
- Includes: date, weight, BFP%, LBM, max/min weights, gender
- Displays up to 10 most recent assessments
- Used in weight timeline and history

### 4. BFP History Table

View your past body fat assessments and eligibility weights.

**Columns:**
- **Date**: Assessment date
- **Weight**: Your weight at assessment (lbs)
- **BFP %**: Calculated body fat percentage
- **Max Weight**: Maximum eligible weight at that BFP
- **Min Weight**: Minimum eligible weight at that BFP

**Sorting:**
- Most recent assessments shown first
- Up to 10 most recent displayed

**Tracking Progress:**
- Compare BFP changes over time
- See how eligible weight ranges change
- Track lean body mass development

### 5. Weight Timeline with BFP Integration

Generate a projection showing when you'll reach your goal weight, with actual weights and BFP tracked.

**Timeline Parameters:**
- **Weight Loss Per Week**: Your target weekly loss (lbs/week)
  - Example: 1.5-2 lbs/week is typical
  - Should match your recent loss rate
- **Goal Weight**: Target competition weight (lbs)

**Generating Timeline:**
1. Set weight loss per week rate
2. Enter goal weight
3. Click "Generate Timeline"
4. Table shows projection for up to 70 days

**Timeline Shows:**
- **Date**: Each projected date
- **Day**: Day number (Day 0, Day 1, etc.)
- **Projected Weight**: Weight at that date based on loss rate
- **Actual Weight**: Your logged weight for that date (if logged)
- **Class**: Wrestling weight class at that weight
- **BFP %**: Body fat % if assessment exists for that date

**How to Use:**
1. Log your first weight entry
2. Set the loss rate based on how quickly you're losing
3. Generate timeline to see projection
4. Update as you log actual weights
5. Timeline recalculates each time you generate it

**Example Timeline:**
```
Date       Day  Projected  Actual  Class               BFP %
12/15/26   0    119.80     119.80  Superfeatherweight  15.2%
12/16/26   1    119.54     118.50  Superfeatherweight  -
12/17/26   2    119.29     -       Superfeatherweight  -
12/18/26   3    119.03     -       Superfeatherweight  -
...
01/15/27   31   111.83     -       Superbantamweight   -
01/16/27   32   111.58     -       Superbantamweight   14.1%
```

## Workflow: Complete Weight Cut

### Week 1: Initial Assessment
1. Weigh in at official assessment
2. Enter assessment weight in onboarding
3. Have skinfold measurements taken
4. Enter BFP assessment with measurements
5. Record your current weight daily

### Week 2-7: Weight Cut Progress
1. **Daily**: Log your weight each morning
2. **Daily**: Log water intake (aim for 50-100+ oz)
3. **Weekly**: Update weight loss rate if needed
4. **As needed**: Take new BFP assessments to track body composition
5. **Daily**: Check weight timeline to see progress toward goal

### Pre-Competition (Week 8)
1. Final weight check - log current weight
2. Take final BFP assessment if needed
3. Verify you're within eligible weight range
4. Check timeline to confirm goal achievement
5. Begin rehydration plan

## localStorage Keys

| Key | Type | Contains |
|-----|------|----------|
| `cutiq_daily_weight_log` | JSON Array | Daily weight entries with dates and times |
| `cutiq_water_log` | JSON Object | Water intake by date |
| `cutiq_bfp_assessments` | JSON Array | BFP assessments with skinfold measurements |
| `cutiq_assessment_weight` | String | Initial assessment weight (lbs) |
| `cutiq_goal_weight` | String | Target goal weight (lbs) |

## Data Structure Examples

### Daily Weight Log Entry
```javascript
{
  date: "2026-12-15",
  weight: 118.5,
  timestamp: "2:30:45 PM"
}
```

### Water Log
```javascript
{
  "12/15/2026": [
    { time: "14:35", amount: 16, id: 1702656900000 },
    { time: "14:12", amount: 12, id: 1702656720000 }
  ]
}
```

### BFP Assessment
```javascript
{
  date: "2026-12-15",
  weight: 119.8,
  bfp: 15.2,
  lbm: 101.74,
  maxWeight: 107.10,
  minWeight: 103.82,
  gender: "male"
}
```

## Important Notes

### Accuracy
- Skinfold measurements can vary based on:
  - Technique and caliper quality
  - Hydration status
  - Time of day
  - Who's taking the measurements
- Take measurements consistently (same time, same technique)
- Compare trends over time rather than single values

### Safe Weight Loss
- Aim for 1-2 lbs per week maximum
- Never go below minimum eligible weight
- Consult with athletic trainer or sports dietitian
- Stay hydrated throughout weight cut
- Get adequate nutrition

### BFP Validity
- Skinfold measurements are estimates, not exact
- Very low or very high BFP values may indicate measurement error
- Use in conjunction with how you feel, performance, and official assessments
- Body composition changes with training intensity and nutrition

### Integration with Other Features
- Daily weight feeds into meal planning (affects calorie targets)
- BFP assessments show on weight history table
- Timeline combines projected and actual weights
- Water tracking separate but complements nutrition logging

## Global Functions

Access from browser console:
```javascript
window.getCutIQWeightLog()      // Get all daily weight entries
window.getCutIQWaterLog()       // Get water log by date
window.getCutIQBFPData()        // Get all BFP assessments
```

## Troubleshooting

**Weight not saving?**
- Check browser's localStorage is enabled
- Verify you clicked "Log Weight" button
- Look for confirmation message

**BFP calculation seems wrong?**
- Double-check skinfold measurements (mm not cm)
- Verify correct gender selected (affects formula)
- Ensure measurements are realistic for your sport

**Timeline not showing?**
- Must have at least one weight logged
- Must set weight loss rate and goal weight
- Try refreshing page if table doesn't appear

**Water tracking reset?**
- Check date - logs are by calendar date
- Previous dates can't be edited, only today's
- Logs persist across browser sessions

## Tips for Success

✓ **Be consistent** with measurement timing (same time each day)
✓ **Track trends** over 3-7 days, not single day fluctuations
✓ **Update timeline weekly** as actual weights come in
✓ **Log water daily** to stay aware of hydration
✓ **Take BFP regularly** (weekly or bi-weekly) to track body composition
✓ **Consult professional** athletic trainer or dietitian for guidance
✓ **Stay healthy** - weight cutting is secondary to safe training

---

**Version**: CutIQ v26.2 Weight & Water Tracking
**Last Updated**: December 2026
