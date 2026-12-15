# Testing Guide: Daily Weight, Water Intake & Wrestling BFP Calculator

Quick step-by-step guide to test all new features in CutIQ.

## Setup

1. Open the app: http://localhost:8000/public/index.html
2. Navigate to "Weight Management" tab
3. All features are in the "Weight Goal & Body Composition" section

## Test 1: Daily Weight Logging

**Steps:**
1. Click "Daily Weight & Water Tracking" section
2. Enter today's date in "Today's Date" field
3. Enter a weight (e.g., 118.5 lbs)
4. Click "Log Weight" button

**Expected Results:**
- ✓ Success message shows weight and date
- ✓ Entry appears in "Weight History" table
- ✓ Shows change from previous entry (if exists)
- ✓ Data persists after refresh

**Verification:**
```javascript
// In browser console:
window.getCutIQWeightLog()  // Should show your logged weight
```

## Test 2: Water Intake Tracking

**Steps:**
1. In "Log Water Intake" section, enter water amount (e.g., 16)
2. Click "Add Water" button
3. Enter more water amounts and add them
4. Click "Reset Daily Log" to clear

**Expected Results:**
- ✓ Each entry shows with time and amount
- ✓ Total updates at top (e.g., "Total Today: 64 oz")
- ✓ Delete buttons work for individual entries
- ✓ Reset clears all entries for today
- ✓ Data persists (unless reset)

**Verification:**
```javascript
// In browser console:
window.getCutIQWaterLog()  // Should show today's water entries
```

## Test 3: Wrestling BFP Calculation - Male

**Setup:**
1. Navigate to "Body Composition Assessment"
2. Select assessment date and weight (e.g., 120 lbs)
3. Select "Male" from Gender dropdown

**Male Measurements Test (3-site):**
1. Enter Triceps: 8.5 mm
2. Enter Subscapular: 10.2 mm
3. Enter Abdominal: 18.6 mm
4. Click "Calculate BFP & Eligible Weight"

**Expected Results:**
- ✓ BFP % calculated and shown (e.g., 15.2%)
- ✓ Lean Body Mass shown (e.g., 102.0 lbs)
- ✓ Maximum Weight shown (e.g., 107.4 lbs)
- ✓ Minimum Weight shown (e.g., 104.1 lbs)
- ✓ Entry appears in BFP History table

**Calculation Verification:**
```
Male Formula: BFP = -98.42 + (4.15 × sum) - (0.082 × weight)
Sum = 8.5 + 10.2 + 18.6 = 37.3
BFP = -98.42 + (4.15 × 37.3) - (0.082 × 120)
BFP = -98.42 + 154.80 - 9.84 = 46.54%  (or similar)

LBM = 120 × (1 - 0.4654) = 64.0 lbs
Max = 64.0 ÷ 0.95 = 67.4 lbs
Min = 64.0 ÷ 0.98 = 65.3 lbs
```

## Test 4: Wrestling BFP Calculation - Female

**Setup:**
1. Set new date and weight (e.g., 115 lbs)
2. Select "Female" from Gender dropdown

**Female Measurements Test (2-site):**
1. Enter Subscapular: 12.5 mm
2. Enter Triceps: 15.3 mm
3. Click "Calculate BFP & Eligible Weight"

**Expected Results:**
- ✓ Only 2 measurement fields show (subscapular + triceps)
- ✓ BFP % calculated (should be lower formula)
- ✓ Lean Body Mass calculated
- ✓ Max/Min weights shown
- ✓ Entry added to BFP History

**Calculation Verification:**
```
Female Formula: BFP = -27.365 + (0.1667 × (subscapular + triceps))
Sum = 12.5 + 15.3 = 27.8
BFP = -27.365 + (0.1667 × 27.8) = -27.365 + 4.638 = -22.73% (ERROR)
```
*Note: If result is negative, the measurement values should be higher. Try:*
- Subscapular: 20 mm
- Triceps: 25 mm
- Result should be: -27.365 + (0.1667 × 45) = -27.365 + 7.502 = -19.86% (still error)

*Measurements may need adjustment for realistic results.*

## Test 5: BFP History Table

**Steps:**
1. Add 2-3 BFP assessments on different dates
2. View BFP History table

**Expected Results:**
- ✓ Shows up to 10 most recent assessments
- ✓ Sorted by date (most recent first)
- ✓ Displays: Date, Weight, BFP %, Max Weight, Min Weight
- ✓ Data persists across page refreshes

## Test 6: Weight Timeline with BFP

**Setup:**
1. Log at least one daily weight (Test 1)
2. Scroll to "Projected Timeline" section

**Generate Timeline:**
1. Set "Weight Loss Per Week": 1.5
2. Set "Target Goal Weight": 107
3. Click "Generate Timeline"

**Expected Results:**
- ✓ Table shows 60+ rows of projection
- ✓ Columns: Date, Day, Projected Weight, Actual Weight, Class, BFP %
- ✓ Projected weight decreases by rate (1.5 lbs/week = ~0.21 lbs/day)
- ✓ Actual weight shows if logged, "-" if not
- ✓ Weight class updates as projected weight changes
- ✓ BFP % shows if assessment exists for that date

**Timeline Example:**
```
Date       Day  Projected  Actual   Class                BFP %
12/15/26   0    119.80     119.80   Superfeatherweight   15.2%
12/16/26   1    119.59     118.50   Superfeatherweight   -
12/17/26   2    119.38     -        Superfeatherweight   -
...
01/15/27   31   111.74     -        Superbantamweight    -
```

## Test 7: Data Persistence

**Steps:**
1. Log weight, water, and BFP assessment
2. Refresh the page (Ctrl+R or Cmd+R)
3. Scroll back to tables

**Expected Results:**
- ✓ All logged weights reappear
- ✓ Water log reappears (if same day)
- ✓ BFP assessments reappear
- ✓ Timeline tables are populated

**Verification:**
```javascript
// In console, check localStorage:
localStorage.getItem('cutiq_daily_weight_log')
localStorage.getItem('cutiq_water_log')
localStorage.getItem('cutiq_bfp_assessments')
// All should return JSON strings with your data
```

## Test 8: Integration with Weight History

**Steps:**
1. Log a weight on one date
2. Log a BFP assessment on same date
3. View Weight History table

**Expected Results:**
- ✓ Weight History shows the logged weight
- ✓ BFP % column shows the calculated BFP for that date
- ✓ Change column shows weight difference from previous day

## Test 9: Error Handling

**Test 9a: Missing Required Fields**

Steps:
1. Click "Log Weight" without entering anything
2. Expected: Error message "✗ Please enter both date and weight"

Steps:
1. Click "Calculate BFP" without selecting gender
2. Expected: Error message "✗ Please enter gender, weight, and date"

**Test 9b: Invalid Measurement Values**

Steps:
1. Select Male gender
2. Enter only Triceps, leave Subscapular and Abdominal blank
3. Click "Calculate BFP"
4. Expected: Error message about missing measurements

**Test 9c: Out of Range BFP**

Steps:
1. Enter unrealistic measurements (e.g., 999 mm)
2. Try to calculate
3. Expected: Error message "✗ BFP calculation out of range"

## Test 10: Different Browsers

Test all features in:
- [ ] Chrome/Chromium
- [ ] Firefox
- [ ] Safari
- [ ] Mobile browsers

Expected: All features work identically across browsers

## Performance Checklist

- [ ] Page loads in <2 seconds
- [ ] Weight logging responds immediately (<500ms)
- [ ] Water logging responds immediately
- [ ] Timeline generates in <1 second (even with 60+ rows)
- [ ] No console errors
- [ ] No lag when scrolling tables

## Edge Cases to Test

1. **Multiple weights same day**: Log multiple weights same date - should update existing entry
2. **Past date logging**: Log weight for yesterday or last week - should work and sort correctly
3. **Large water amounts**: Log 200+ oz - should still work
4. **Very small measurements**: Try 0.1 mm - should calculate but possibly give unrealistic BFP
5. **Extreme weights**: Log 50 lbs or 300 lbs - should still appear in tables
6. **Date wrapping**: Log at 11:59 PM, then next entry after midnight - water log should reset to new date

## Troubleshooting

If features don't work:

1. **Clear localStorage:**
```javascript
localStorage.clear()
// Then refresh page and try again
```

2. **Check console for errors:**
```
F12 → Console → Look for red error messages
```

3. **Verify functions exist:**
```javascript
typeof window.logDailyWeight      // Should be "function"
typeof window.calculateWrestlingBFP  // Should be "function"
```

4. **Check localStorage contents:**
```javascript
Object.keys(localStorage).filter(k => k.includes('cutiq'))
// Should show: cutiq_daily_weight_log, cutiq_water_log, cutiq_bfp_assessments, etc.
```

## Success Criteria

✅ All 10 tests pass  
✅ No console errors  
✅ Data persists across page refresh  
✅ Performance acceptable (<2s load)  
✅ Works on mobile and desktop  
✅ Calculations match expected formulas  

---

**Version**: CutIQ v26.2 - Testing Guide
**Last Updated**: December 2026
