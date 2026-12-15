# Weight Calendar - Quick Start Guide

## 📊 What's New

The **Weight Calendar** now shows:
- ✅ Actual weights you log (shows in green)
- ✅ Body Fat Percentage calculated from skin folds
- ✅ Target date to reach goal weight
- ✅ 60-day projection vs actual comparison
- ✅ Daily logging for weight, water, and skin folds

## 🚀 Getting Started

### Step 1: Navigate to Weight Calendar
1. Open CutIQ app
2. Click **"Weight Calendar"** in navigation (bottom menu)
3. You'll see the dashboard with 6 key metrics

### Step 2: Understand the Dashboard

**6 Cards Show:**
1. **Current Weight** - Your weight today
2. **Current BFP** - Body Fat % (calculated from skin fold measurements)
3. **Goal Weight** - Target weight for your class
4. **Weight Loss Rate** - 1.5 lbs/week standard
5. **Current Class** - Your wrestling weight class
6. **Target Date** - When you should reach goal weight

**Example:**
```
Current Weight: 125.4 lbs
Current BFP: 15.2%
Goal Weight: 118.5 lbs
Weight Loss Rate: 1.5 lbs/week
Current Class: 126 lbs
Target Date: 02/02/2027
```

## 📋 Logging Daily Data

### Log Your Weight
1. Find "Log Today's Weight" section
2. Enter weight in lbs (e.g., 125.4)
3. Click **"Save Weight"** button
4. See confirmation message
5. Timeline updates automatically in green

### Log Water Intake
1. Find "Water Intake (oz)" field
2. Enter ounces (e.g., 64)
3. Click **"Save Water"** button
4. Logged for the day

### Log Skin Folds (NEW!)
1. Find "Log Daily Measurements" section
2. Enter measurements in millimeters (mm):
   - **For Males**: Scapula, Tricep, Stomach
   - **For Females**: Scapula, Tricep
3. Click **"Save Skin Folds"** button
4. See BFP result: "Skin folds saved! BFP: 14.8%"
5. Timeline updates with BFP in green

## 📅 Understanding the Timeline

### What Each Column Shows

| Date | Projected Weight | Weight Class | Actual Weight | BFP |
|------|------------------|--------------|---------------|-----|
| 12/15/2026 | 125.0 | 126 | 125.4 | 15.2% |
| 12/16/2026 | 124.8 | 126 | - | - |
| 12/17/2026 | 124.6 | 126 | 124.5 | 15.1% |
| 12/18/2026 | 124.4 | 126 | - | - |

**Legend:**
- **Black text** = Projected (expected weight loss pace)
- **Green text** = Actual (you logged this data)
- **"-"** = No data logged yet

### Reading Your Progress

**On Track:**
- Actual weight close to projected
- BFP decreasing over time
- Example: Projected 124.8, Actual 124.5 ✅

**Behind Pace:**
- Actual weight higher than projected
- Example: Projected 124.8, Actual 125.2 ⚠️
- Action: Check meal plan or water intake

**Ahead of Schedule:**
- Actual weight lower than projected
- Example: Projected 124.8, Actual 123.9 ✨
- Watch rate - don't cut too fast

## 🧮 Body Fat Percentage (BFP)

### What It Means
- Percentage of your body weight that is fat
- Lower = Less fat (better for weight class)
- Tracks muscle preservation during cut

### Example BFP Ranges
| Level | % | Looks Like |
|-------|---|-----------|
| Lean | 8-10% | Very defined (competition ready) |
| Fit | 10-15% | Athletic (good weight loss pace) |
| Average | 15-20% | Normal |
| High | 20%+ | More work needed |

### How BFP Affects Your Weight Class
- **Same weight, lower BFP** = More muscle, can compete lighter next time
- **Same weight, higher BFP** = More fat, harder to cut next time

## 📐 Skin Fold Measurement Locations

### For Males
1. **Scapula** - Just below your shoulder blade
2. **Tricep** - Back of your upper arm
3. **Stomach** - Right side of your belly button

### For Females
1. **Scapula** - Just below your shoulder blade
2. **Tricep** - Back of your upper arm

### Measurement Tips
- Use calipers if possible (more accurate)
- Measure at same time each day
- Measure right side only
- Don't measure right after workout
- Press calipers firmly but not painfully

## 💡 Daily Routine

### Morning (Recommended)
1. Weigh yourself
2. Log weight in calendar
3. Log water from yesterday
4. Check timeline - are you on pace?

### Weekly (Recommended)
1. Log skin folds once a week
2. Watch BFP trend
3. If behind pace, adjust meal plan
4. If on pace, stay the course

### Example Week
```
Monday:  Weight 125.4, Skin folds (Scapula 15, Tricep 18, Stomach 25)
Tuesday:  Weight 125.2, Water 64 oz
Wednesday: Weight 124.9, Water 72 oz
Thursday: Weight 124.7, Water 80 oz
Friday: Weight 124.5, Water 68 oz
Saturday: Weight 124.3, Skin folds (Scapula 14, Tricep 17, Stomach 24)
Sunday: Weight 124.1, Water 70 oz
```

Result: Down 1.3 lbs for week, BFP down 0.1%, ON PACE! ✅

## ⚠️ Troubleshooting

### "Can't log weight"
- Check you're logged in
- Enter weight between 80-285 lbs
- Try refreshing page

### "BFP not showing"
- Need to log skin folds first
- Check measurements are entered
- Male: need Scapula + Tricep + Stomach
- Female: need Scapula + Tricep

### "Timeline not updating"
- Refresh page (Ctrl+R)
- Check data was saved (should see alert)
- Wait a few seconds - Firestore is syncing

### "Numbers seem wrong"
- Compare to your team's official measurements
- Different formulas give different results
- Use for trends, not absolute truth

## 🎯 Goal Setting Examples

### Quick Cut (8 weeks)
- Current: 130 lbs at 18% BFP
- Goal: 120 lbs at 12% BFP
- Rate: 1.25 lbs/week
- Timeline: Track daily to stay on pace

### Slow Cut (12 weeks)
- Current: 140 lbs at 20% BFP
- Goal: 126 lbs at 10% BFP
- Rate: 1.17 lbs/week
- Result: Preserve more muscle

### Competition Week
- Current: 122 lbs at 11% BFP
- Goal: 118.5 lbs (weight class minimum)
- Rate: 0.5 lbs per day final week
- Watch BFP - should stay above 8%

## ✨ Features at a Glance

| Feature | How to Use | Updates When |
|---------|-----------|--------------|
| **Current Weight** | Auto-displayed | You log weight |
| **Current BFP** | Auto-calculated | You log skin folds |
| **Timeline** | Shows 60 days | You log weight/skin folds |
| **Actual Weight** | Shows in green | You log weight |
| **Actual BFP** | Shows in green | You log skin folds |
| **Target Date** | Shows on card | Based on projected pace |

## 📱 Mobile Tips

- Rotate phone to landscape for full timeline
- Swipe left/right to see more dates
- Tap numbers to edit if needed
- Use landscape for better table view

## 🔗 Next Steps

1. **Today**: Log your weight and skin folds
2. **This Week**: Log daily weight, weekly skin folds
3. **This Month**: Build a full month of data
4. **Goal Date**: Reach your target weight on schedule!

## 📊 Data You Can Track

Each day you can log:
- Weight (required for timeline)
- Water intake (optional but recommended)
- Skin folds (weekly recommended)

Each element updates the timeline and dashboard automatically.

---

**Start logging today and watch your progress!** 🏅

Questions? See: **WEIGHT_CALENDAR_SKIN_FOLD_FEATURE.md** for full documentation.
