# Weekly Meal Planner - Testing Guide

## Pre-Test Checklist
- [ ] Application deployed: https://cutiq-a8494.web.app
- [ ] User account created with onboarding complete
- [ ] Browser DevTools console open for error checking
- [ ] Firebase project has `mealPlans` collection enabled

## Test Scenarios

### Test 1: Initial Load
**Steps:**
1. Log in to app
2. Click "Meal Planner" in navigation
3. Observe initial state

**Expected Results:**
- [ ] Page shows "No meal plan yet" message
- [ ] "Generate Weekly Plan" button visible and clickable
- [ ] Daily Calorie Target shows calculated value (e.g., "2000 cal")
- [ ] "With Deficit" shows same value initially (0% deficit)
- [ ] Deficit slider set to 0

### Test 2: Generate Meal Plan
**Steps:**
1. Click "Generate Weekly Plan" button
2. Wait for plan to generate (should be instant)
3. Observe meal plan display

**Expected Results:**
- [ ] "No meal plan yet" message disappears
- [ ] Weekly meals container appears
- [ ] All 7 days (Monday-Sunday) visible
- [ ] Each day shows 4 meals: Breakfast, Lunch, Dinner, Snack
- [ ] Each day shows total calories, protein, and target calorie
- [ ] Meals are from the meal database (recognizable names)
- [ ] No JavaScript errors in console

### Test 3: Apply Calorie Deficit
**Steps:**
1. Have a meal plan generated
2. Move deficit slider to 10%
3. Observe changes

**Expected Results:**
- [ ] Deficit display updates to "10% deficit"
- [ ] "With Deficit" value updates (base - 10%)
- [ ] Example: If base is 2000, deficit should show 1800
- [ ] All day cards update to show new target calorie

### Test 4: Edit Meal Names
**Steps:**
1. Have a meal plan generated
2. Click on a meal text field (e.g., Monday breakfast)
3. Clear the text
4. Type a new meal name (e.g., "Oatmeal Pancakes")
5. Press Tab or click elsewhere
6. Observe change

**Expected Results:**
- [ ] Meal name updates immediately in the card
- [ ] Change is editable without saving yet
- [ ] Can edit multiple meals
- [ ] All text fields remain editable

### Test 5: Save Meal Plan
**Steps:**
1. Have a meal plan with edits
2. Click "Save Changes" button
3. Wait for confirmation

**Expected Results:**
- [ ] Alert pops up: "Meal plan saved!"
- [ ] No JavaScript errors in console
- [ ] Plan data sent to Firestore (verify in Firebase Console)

### Test 6: Load Saved Plan
**Steps:**
1. Have a saved meal plan from Test 5
2. Close browser tab or navigate away
3. Return to app and log in again
4. Navigate to Meal Planner page

**Expected Results:**
- [ ] Saved meal plan automatically loads
- [ ] All meals and edits are preserved
- [ ] Deficit setting is restored
- [ ] No "No meal plan yet" message

### Test 7: Regenerate Plan (Overwrite)
**Steps:**
1. Have a saved meal plan
2. Click "Generate Weekly Plan" again
3. Observe changes

**Expected Results:**
- [ ] New random meal plan replaces old one
- [ ] All meal names change (unless by coincidence)
- [ ] Previous edits are lost (expected behavior)
- [ ] User can click "Save Changes" to persist new plan

### Test 8: Calorie Calculations
**Steps:**
1. Generate a meal plan
2. Manual check: Add up breakfast + lunch + dinner + snack calories
3. Compare to "Total" shown in day card

**Expected Results:**
- [ ] Total calories match sum of meals
- [ ] Example: 300 + 450 + 480 + 200 = 1430 total
- [ ] Protein totals also match sum of meal proteins

### Test 9: Multiple Weight Classes
**Steps:**
1. Create account with different goal weights
2. For each account, check Meal Planner calorie targets:
   - Flyweight (106): 1600 cal
   - Bantamweight (138): 2100 cal
   - Welterweight (160): 2400 cal
   - Heavyweight (220+): 2800 cal

**Expected Results:**
- [ ] Each weight class shows correct base calorie target
- [ ] Deficit calculations work correctly for each
- [ ] All meal plans generate and save properly

### Test 10: Cross-Browser Testing
**Steps:**
1. Test in multiple browsers:
   - Chrome/Chromium
   - Firefox
   - Safari (if available)
   - Mobile Safari (iPhone)
   - Chrome Mobile (Android)

**Expected Results:**
- [ ] All features work consistently across browsers
- [ ] Layout is responsive on mobile
- [ ] Touch input works for sliders and buttons
- [ ] Text fields are editable on mobile
- [ ] No console errors

## UI Responsiveness Tests

### Mobile (Portrait)
**Expected:**
- [ ] Cards stack vertically
- [ ] Buttons are full width
- [ ] Meal inputs are readable and editable
- [ ] Deficit slider works with touch
- [ ] No horizontal scroll needed

### Mobile (Landscape)
**Expected:**
- [ ] Content fits without horizontal scroll
- [ ] Buttons and inputs remain accessible

### Tablet
**Expected:**
- [ ] 2-column grid displays well
- [ ] All interactive elements accessible

## Error Handling Tests

### Test: No Internet Connection
**Steps:**
1. Load meal plan successfully
2. Disconnect from internet
3. Click "Generate Weekly Plan" again
4. Observe error handling

**Expected Results:**
- [ ] Either graceful fallback or clear error message
- [ ] App doesn't crash
- [ ] User can still view cached plan if available

### Test: Firebase Auth Expired
**Steps:**
1. Load meal planner
2. Wait for auth session to expire (or simulate)
3. Try to save plan

**Expected Results:**
- [ ] Clear error message: "Must be logged in"
- [ ] User prompted to log in again
- [ ] No data corruption

### Test: Firestore Quota Exceeded
**Steps:**
1. Rapidly click "Save Changes" 50+ times
2. Observe quota behavior

**Expected Results:**
- [ ] Firebase rate limiting kicks in
- [ ] User sees appropriate error message
- [ ] App remains stable

## Performance Tests

### Test: Large Dataset
**Steps:**
1. Have a saved meal plan
2. Click "Generate Weekly Plan" multiple times
3. Toggle deficit slider rapidly
4. Edit multiple meals simultaneously

**Expected Results:**
- [ ] No lag or freezing
- [ ] Page remains responsive
- [ ] No memory leaks visible in DevTools

## Firestore Verification

### In Firebase Console:
1. Navigate to Firestore Database
2. Check collection: `athletes/{userId}/mealPlans/`
3. Verify document structure:

```
{
  "plan": {
    "Monday": {
      "breakfast": { "name": "...", "cals": ..., "protein": ... },
      ...
    },
    ...
  },
  "dailyTarget": 1800,
  "deficit": 10,
  "createdAt": timestamp,
  "updatedAt": timestamp
}
```

**Expected:**
- [ ] Meal plan document exists after save
- [ ] All fields are properly stored
- [ ] Timestamps are valid

## Sign-Off Checklist
- [ ] All 10 core tests pass
- [ ] UI responsiveness verified on 3+ screen sizes
- [ ] Error handling confirmed
- [ ] Performance acceptable (no lag)
- [ ] Firestore data structure correct
- [ ] No console errors observed
- [ ] Feature deployed and live

## Notes for QA
- Meal generation is randomized, so each test may show different meals (expected)
- Calorie targets vary by weight class - test with multiple classes
- Deficit slider affects all days uniformly
- Saved plans use today's date as ID (YYYY-MM-DD format)
- Each user's plans are isolated to their own athlete document
