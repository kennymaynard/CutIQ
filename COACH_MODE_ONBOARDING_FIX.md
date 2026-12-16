# Coach Mode Onboarding Fix - Complete Solution

## Problem
When users switched from athlete account to coach account, signing back in would show the athlete onboarding screen asking for measurements, even though they should go directly to the coach dashboard.

## Root Cause
When switching to coach mode:
1. A new `coaches` collection document was created
2. But the original `athletes` document with `completedOnboarding: false` still existed
3. On login, if the coach document wasn't immediately available or if there was any delay, the system would check the athlete document
4. Finding `completedOnboarding: false`, it would show the athlete onboarding modal

## Solution (3-Part Fix)

### Part 1: Update Athlete Document on Coach Switch
**File:** `public/index.html` (Switch to Coach Mode handler)

When you click "Switch to Coach Mode":
```javascript
// Also update athlete document to mark onboarding as completed
// This prevents onboarding modal from showing if system checks athlete first
if (userProfile) {
  await updateDoc(doc(db, 'athletes', auth.currentUser.uid), {
    completedOnboarding: true,  // Mark as completed
    convertedToCoach: true       // Track conversion
  });
}
```

**Why:** Even if the system checks the athlete document, it will find `completedOnboarding: true` and not show onboarding.

### Part 2: Defensive Coach Detection
**File:** `public/index.html` (Auth State Listener)

The coach check now explicitly forces onboarding to be hidden:
```javascript
if (coachSnap.exists()) {
  // ALWAYS hide onboarding for coaches
  e('onboardingModal').hidden = true;  // Force hide
  e('authScreen').hidden = true;
  e('mainDashboard').hidden = false;
  // ...
  return;  // Exit early - don't check athlete
}
```

**Why:** Double-checks that onboarding modal is hidden before showing coach dashboard.

### Part 3: Error Handling
**File:** `public/index.html` (Auth State Listener error catch)

If any error occurs during auth check:
```javascript
catch (err) {
  console.log('Auth check error:', err);
  // Error loading - show auth screen, NOT onboarding
  e('authScreen').hidden = false;
  e('mainDashboard').hidden = true;
  e('onboardingModal').hidden = true;
}
```

**Why:** Shows login screen on error instead of onboarding, safer fallback.

## Now When You Switch to Coach Mode

1. **Click "Switch to Coach Mode"** in your Profile
2. Confirm the switch
3. System creates `coaches` document
4. System updates `athletes` document to mark onboarding as complete
5. Page reloads automatically
6. Auth listener checks for coach document → **FOUND**
7. Shows coach dashboard directly ✓
8. **No onboarding modal appears**

## When You Sign In Again

1. Enter email and password
2. Firebase Auth validates credentials
3. Auth listener fires
4. Checks for coach document → **FOUND**
5. Forces onboarding modal to be hidden
6. Shows coach dashboard immediately ✓
7. Coach tabs only visible

## Commits Made

1. **e3dc7ff** - Add `accountType` field to coach profiles
2. **1c75a8d** - Add early return in auth listener
3. **aae0beb** - Add "Switch to Coach Mode" button
4. **e779d2a** - Fix onboarding to prevent athlete modal

## Testing Checklist

✓ Sign in to athlete account
✓ Click Profile tab
✓ Scroll down to "Switch to Coach Mode"
✓ Click button and confirm
✓ Page reloads
✓ See "Welcome, Coach!" header
✓ Only "Coach" tab visible
✓ No onboarding modal appears
✓ Sign out
✓ Sign back in with same account
✓ Goes directly to coach dashboard
✓ Still no onboarding modal

## Browser Console Messages

You should see these logs (open DevTools F12):
- "Coach check: COACH FOUND"
- "Loading coach dashboard"

## Troubleshooting

If you still see athlete onboarding:

1. **Hard refresh browser:** Ctrl+Shift+R (Windows/Linux) or Cmd+Shift+R (Mac)
2. **Clear cache:** DevTools > Application > Clear site data
3. **Check browser console:** Look for "Coach check: COACH FOUND" message
4. **Try incognito/private mode:** To eliminate cache issues
5. **Sign out completely:** Then sign back in fresh

## Technical Details

### File Structure in Firestore
```
coaches/{userId}
├── email: "your@email.com"
├── accountType: "coach"
├── createdAt: timestamp
└── managedAthletes: ["athlete1@email.com", ...]

athletes/{userId}
├── email: "your@email.com"
├── accountType: "athlete"
├── completedOnboarding: true  ← Changed to true when you switch
├── convertedToCoach: true     ← New field to track
└── [other athlete data...]
```

### Auth Flow Priority

1. **Check for coach document first** ← HIGHEST PRIORITY
   - If found: Show coach dashboard, exit
   - If not found: Continue

2. **Check for completed athlete**
   - If found with `completedOnboarding: true`: Show athlete dashboard
   - If not found: Continue

3. **Check for incomplete athlete**
   - If found with `completedOnboarding: false`: Show onboarding modal
   - If not found: Show onboarding modal

4. **Error handler**
   - Shows login screen (safest fallback)

## Why This Works

- **Multi-layer protection:** Coach status checked first, then athlete document checked second, then defensive checks
- **Data consistency:** Athlete document is updated so it's accurate if checked
- **Graceful degradation:** Errors show safe login screen, not onboarding
- **Early exit:** Coach flow returns immediately, no athlete checks

## Future Improvements

1. Add coach profile completion (name, team, etc.)
2. Option to convert back to athlete-only mode
3. Create separate coach onboarding flow
4. Add team approval workflow
5. Bulk upload rosters from CSV
