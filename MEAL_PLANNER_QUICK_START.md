# Quick Start: Weekly Meal Planner

## 🚀 Getting Started

### Step 1: Create Your Account
1. Go to https://cutiq-a8494.web.app
2. Click "Sign Up"
3. Enter email and password
4. Complete onboarding with your info:
   - Name, Date of Birth
   - Weight at Assessment
   - Today's Weight
   - Goal Weight
   - Height
   - Foods You Dislike
   - Gender & Skin Fold Measurements

### Step 2: Access Meal Planner
1. After onboarding, you'll see the main dashboard
2. Click **"Meal Planner"** in the navigation menu (bottom)
3. You'll see the Weekly Meal Planner page

## 📋 Using the Meal Planner

### Generate Your First Meal Plan
1. Click the green **"Generate Weekly Plan"** button
2. Wait 1 second (plan generates instantly)
3. You'll see 7 days of meals (Monday-Sunday) appear
4. Each day shows: Breakfast, Lunch, Dinner, Snack
5. Each meal card displays:
   - Total calories for the day
   - Total protein in grams
   - Your calorie target

### Understanding Your Calorie Target
- **Daily Calorie Target** = Base amount based on your goal weight class
  - Heavyweight (220+): 2800 cal
  - Welterweight (160): 2400 cal
  - Flyweight (106): 1600 cal
  - (See full chart in MEAL_PLANNER_FEATURE.md)

- **With Deficit** = Target minus your calorie reduction
  - 0% = same as base target
  - 10% = 90% of base target
  - 20% = 80% of base target

### Apply a Calorie Deficit (Optional)
1. Use the **Deficit Slider** (0-20%)
2. Watch the **"With Deficit"** value update
3. Example: Base 2000 cal, 10% deficit = 1800 cal target
4. All 7 days update with new target automatically

### Customize Your Meals
1. Click on any meal name to edit it
2. Clear the existing name
3. Type your preferred meal
4. The card updates immediately
5. You can edit any of the 28 meals (4 per day × 7 days)

### Save Your Meal Plan
1. After customizing, click **"Save Changes"** button
2. Wait for the confirmation alert
3. Your plan is now saved to the cloud
4. If you close the app and come back today, it'll automatically load

## 🔄 Coming Back Tomorrow

### Existing Plan
- If you generated a plan for today (12/15), it loads automatically tomorrow (12/16)
- You can keep the same plan or generate a new one
- Each day gets its own meal plan (new plan needed each day)

### Generate a New Plan
- Click "Generate Weekly Plan" anytime to get different random meals
- This overwrites your saved plan
- You'll need to click "Save Changes" again

## 💡 Tips & Tricks

### For Weight Loss
1. Set a calorie deficit (10-20% recommended)
2. Focus on high-protein meals (shown in each card)
3. Use the Weight Calendar to track progress
4. Log daily weight in Quick Log to monitor pace

### For Meal Planning
- Meals are randomized, so each generation is different
- If you don't like a meal, just edit the text field
- Higher protein meals help preserve muscle during cuts
- Mix high-calorie meals with snacks to hit your target

### Mobile Users
- Swipe left/right to see all 7 days (on small screens)
- Tap meal names to edit them
- Use the slider by dragging your finger
- Save button is always visible at top

## ⚠️ Common Issues

### "No meal plan yet" message
- **Solution**: Click "Generate Weekly Plan" to create one

### Meals don't save
- **Cause**: Not logged in
- **Solution**: Log in and try again

### Plan disappeared
- **Cause**: Each day has its own plan (by date)
- **Solution**: Generate a new plan for today

### Calorie target seems wrong
- **Cause**: It's based on your goal weight class
- **Solution**: Check your goal weight in Profile page

### Deficit slider not working
- **Cause**: Browser cache
- **Solution**: Refresh page (Ctrl+R or Cmd+R)

## 🎯 Example Workflow

**Day 1 (Monday)**
1. Generate plan → see random 7-day meals
2. Apply 10% deficit → target drops 100-200 cal
3. Edit 3 meals you don't like
4. Click "Save Changes" → confirmed ✅

**Day 2 (Tuesday)**
1. Open Meal Planner
2. Yesterday's plan loads automatically
3. See your customized meals from Day 1
4. Keep it or generate new one

**Day 8 (Next Monday)**
1. Open Meal Planner
2. No plan yet (each day fresh)
3. Generate new weekly plan
4. Repeat

## 📞 Need Help?

### Check the Documentation
- Full feature guide: `MEAL_PLANNER_FEATURE.md`
- Testing guide: `MEAL_PLANNER_TESTING.md`
- Detailed implementation: `MEAL_PLANNER_IMPLEMENTATION_COMPLETE.md`

### Report Issues
- Check browser console for errors (F12)
- Verify you're logged in
- Try refreshing the page
- Clear browser cache if issues persist

## ✨ What's Coming Soon

- Respects your food dislikes from onboarding
- Swap meals with similar calories
- Save multiple plans per week
- Export meal plan as PDF
- Shopping list generation
- Recipe instructions for each meal

---

**Happy meal planning! 🍗🥗**

Need more detail? See the complete documentation files in the repository.
