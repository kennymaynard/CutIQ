# Weight Descent Plan - Quick Reference Guide

## 📊 What You'll See

```
DATE         PROJECTED WT  CLASS  PROJECTED SKINFOLDS  PROJ BFP  ACTUAL WT  ACTUAL SF    ACTUAL BFP
────────────────────────────────────────────────────────────────────────────────────────────────
12/15/26     125.5         126    S:18 T:22 St:28     15.2%    125.5🟢   S:18 T:22🟢  15.2%🟢
12/16/26     125.4         126    S:17.9 T:21.9 St:27.9 15.1%   —         —           —
12/17/26     125.3         126    S:17.8 T:21.8 St:27.8 15.0%   —         —           —
...
12/23/26     124.9         126    S:17.5 T:21.5 St:27.5 14.8%   124.8🟢   S:17 T:21🟢 14.6%🟢
...
02/07/27     118.5         118    S:14.4 T:17.6 St:22.4 11.8%   —         —           —
```

**Legend:**
- **Black text** = Projected (calculated from your starting measurements)
- **Gray text** = Projected skin folds/BFP (lighter)
- **🟢 Green bold** = Actual logged value (you entered this)
- **—** = Not yet logged

---

## 🎯 How to Use It

### Daily
```
1. Weigh yourself (same time, usually morning)
2. Enter weight in "Log Daily Weight"
3. Click "Save Weight"
→ Table updates: Your actual weight shows in GREEN
→ Compare to projected: on pace? ahead? behind?
```

### Weekly
```
1. Measure skin folds with calipers
   Males: Scapula, Tricep, Stomach
   Females: Scapula, Tricep
2. Enter measurements in "Log Daily Measurements"
3. Click "Save Skin Folds"
→ Table updates: Skin folds show in GREEN
→ BFP calculated: Shows in GREEN
→ Compare to projected: on pace? preserving muscle?
```

### Weekly Review
```
Check the timeline:
✓ Actual weight decreasing? (Green weights lower over time)
✓ Staying in pace? (Green weights near projected)
✓ BFP decreasing? (Green BFP% going down = losing fat)
✓ Weight class on track? (Class column shows when you'll drop)
```

---

## 🔢 Key Numbers

### Calculation Formulas

**Daily Weight Loss Rate:**
```
Rate = (Assessment Weight - Goal Weight) ÷ 84 days
Example: (125.5 - 118.5) ÷ 84 = 0.083 lbs/day
```

**Projected Skin Folds:**
```
% Lost = (Starting - Current) ÷ Total Loss
Projected = Starting × (1 - % Lost × 0.8)

Example for Scapula (starting 18mm):
Day 0:  % Lost = 0%   → 18 × (1 - 0×0.8) = 18 mm
Day 42: % Lost = 50%  → 18 × (1 - 0.5×0.8) = 16.2 mm
Day 84: % Lost = 100% → 18 × (1 - 1.0×0.8) = 14.4 mm
```

**Body Fat Percentage (Jackson-Pollock):**

Male:
```
sum = Scapula + Tricep + Stomach
BFP = (0.29288 × sum) - (0.0005 × sum²) + 0.1957
```

Female:
```
sum = Scapula + Tricep
BFP = (0.29669 × sum) - (0.00043 × sum²) + 1.4072
```

---

## 🚦 Interpreting Results

### Weight Comparison

| Actual vs Projected | Status | Action |
|-------------------|--------|--------|
| Actual < Projected | ✅ Ahead | May increase calories slightly |
| Actual ≈ Projected | ✅ On Pace | Continue current plan |
| Actual > Projected | ⚠️ Behind | Check meal compliance |
| Actual >> Projected | 🔴 Off Track | Adjust meal plan immediately |

### BFP Comparison

| Actual vs Projected | Meaning |
|-------------------|---------|
| Actual < Projected | Excellent! Preserving muscle |
| Actual ≈ Projected | Perfect pace, expected fat loss |
| Actual > Projected | May need more protein |
| Actual static/↑ | Water retention or measurement error |

---

## 📋 Measurement Guide

### Scapula (Shoulder Blade)
```
Location: Below tip of shoulder blade
Angle: Vertical fold
Landmark: 1 cm below the inferior (bottom) angle
Technique: Pull skin away from back
Measure: Thickness between skin and muscle
Typical: 12-25mm for wrestlers
```

### Tricep (Back of Arm)
```
Location: Back of upper arm
Angle: Vertical fold
Landmark: Midpoint between shoulder and elbow
Technique: Pull skin down from back of arm
Measure: Thickness between skin and muscle
Typical: 10-20mm for wrestlers
```

### Stomach (Abdomen)
```
Location: Lateral (side) of umbilicus
Angle: Diagonal fold (top-right to bottom-left)
Landmark: 1 cm lateral to belly button
Technique: Pull skin away horizontally
Measure: Thickness between skin and muscle
Typical: 15-35mm for wrestlers
```

**Females** only measure Scapula + Tricep (omit Stomach)

---

## ⚠️ Common Issues & Fixes

### "My actual weight is higher than projected"
```
Possible causes:
1. Water retention (carbs, sodium, training)
2. Meal timing (food in digestive system)
3. Measurement time (should be same time daily)

What to check:
✓ Is BFP still decreasing? (If yes: water, not fat)
✓ Are you following the meal plan? (If no: adjust)
✓ Did you measure at same time? (If no: measure morning before eating)
```

### "My skin folds aren't decreasing"
```
Possible causes:
1. Measurement error (±3mm variation is normal)
2. Measuring wrong location
3. Insufficient weight loss (need deficit)

What to check:
✓ Measure same location, same person, same technique
✓ Measure same day each week
✓ Did you lose weight? (If no: increase deficit)
```

### "BFP seems too high/low"
```
Possible causes:
1. Incorrect skin fold measurements
2. Formula misapplication
3. Unusual body composition

What to check:
✓ Verify measurements with coach/trainer
✓ Compare to weight trend (should track together)
✓ Check if realistic (5% minimum for males, 8% for females)
```

---

## 📱 Mobile View

On phones, the table scrolls horizontally to see all columns:
```
← SWIPE RIGHT →
DATE | PROJ WT | CLASS | PROJ SF | PROJ BFP | ACTUAL WT | ACTUAL SF | ACTUAL BFP
```

**Tip**: View in landscape for easier reading

---

## 🔄 Data Sync

Your logged data automatically syncs:

```
Your Phone          Your Laptop         Cloud Database
    ↓                  ↓                     ↓
  Log Weight    →  Auto-sync  →    Firestore
  Log Skinfolds →  Auto-sync  →    Timeline updates
                              ↓
                        Any device sees latest data
```

**Example**:
- 8am: Log weight on phone → Cloud updated
- 10am: Open app on laptop → Sees 8am weight ✓
- 2pm: Log skinfolds on tablet → All devices updated

---

## 📈 Real Example: 125.5 → 118.5 lbs

| Day | Proj Weight | % Lost | Proj Scapula | Proj BFP | Actual Logged |
|-----|-------------|--------|--------------|----------|---------------|
| 0 | 125.5 | 0% | 18.0 mm | 15.2% | ✓ 125.5 |
| 7 | 125.1 | 6% | 17.6 mm | 15.0% | — |
| 14 | 124.6 | 11% | 17.1 mm | 14.7% | ✓ 124.8 |
| 21 | 124.2 | 17% | 16.6 mm | 14.4% | — |
| 28 | 123.8 | 22% | 16.1 mm | 14.1% | ✓ 123.6 |
| 42 | 122.9 | 50% | 14.4 mm | 13.0% | ✓ 122.8 |
| 56 | 122.0 | 78% | 12.8 mm | 11.9% | — |
| 84 | 118.5 | 100% | 14.4 mm | 11.8% | — (Goal) |

**What to notice:**
- Actual weights (✓) mostly match projected ± 0.1-0.2 lbs (great!)
- Weight class stays 126 until day 84 (normal)
- Scapula decreases from 18.0 → 14.4 mm (3.6 mm loss = fat loss)
- BFP drops from 15.2% → 11.8% (3.4% improvement)

---

## ✅ You're Set!

Now you have a **complete Track Wrestling-style weight descent plan** that:

✅ Shows exactly what to expect each day
✅ Tracks your actual vs projected progress
✅ Monitors body composition (not just weight)
✅ Automatically updates as you log data
✅ Syncs across all your devices

**Next Step**: Log your weight daily and skin folds weekly to track your journey! 💪

---

**Deployment**: 🟢 LIVE at https://cutiq-a8494.web.app
**Last Updated**: December 15, 2026
