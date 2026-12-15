// Verify all new features are present in HTML

const checks = [
  { id: 'dailyWeightDate', desc: 'Daily weight date field' },
  { id: 'dailyWeightInput', desc: 'Daily weight input' },
  { id: 'logDailyWeightBtn', desc: 'Log daily weight button' },
  { id: 'waterAmountInput', desc: 'Water amount input' },
  { id: 'logWaterBtn', desc: 'Log water button' },
  { id: 'resetWaterBtn', desc: 'Reset water button' },
  { id: 'waterTotalDisplay', desc: 'Water total display' },
  { id: 'waterLogBody', desc: 'Water log table' },
  { id: 'bfpDate', desc: 'BFP assessment date' },
  { id: 'bfpWeight', desc: 'BFP weight' },
  { id: 'subscapularBFP', desc: 'Subscapular measurement' },
  { id: 'tricepsBFP', desc: 'Triceps measurement' },
  { id: 'abdominalBFP', desc: 'Abdominal measurement' },
  { id: 'calculateBFPBtn', desc: 'Calculate BFP button' },
  { id: 'bfpResultPercent', desc: 'BFP result display' },
  { id: 'leanBodyMass', desc: 'Lean body mass display' },
  { id: 'maxEligibleWeight', desc: 'Max eligible weight' },
  { id: 'minEligibleWeight', desc: 'Min eligible weight' },
  { id: 'bfpHistoryBody', desc: 'BFP history table' },
  { id: 'timelineGoalWeight', desc: 'Timeline goal weight' },
  { id: 'weightLossPerWeek', desc: 'Weight loss per week' },
  { id: 'generateTimelineBtn', desc: 'Generate timeline button' },
  { id: 'timelineBody', desc: 'Timeline table' },
  { id: 'weightHistoryBody', desc: 'Weight history table' }
];

let found = 0;
let missing = [];

checks.forEach(check => {
  const el = document.getElementById(check.id);
  if(el) {
    console.log(`✓ ${check.desc}`);
    found++;
  } else {
    console.log(`✗ ${check.desc}`);
    missing.push(check.id);
  }
});

console.log(`\n${found}/${checks.length} elements found`);
if(missing.length > 0) {
  console.log('Missing:', missing.join(', '));
}

// Check functions exist
const functions = [
  'logDailyWeight',
  'updateWeightHistoryTable',
  'logWater',
  'updateWaterDisplay',
  'deleteWaterEntry',
  'resetWaterLog',
  'calculateWrestlingBFP',
  'updateBFPHistoryTable',
  'generateTimelineWithBFP',
  'getWeightClassFromWeight',
  'loadWeightData'
];

console.log('\n=== JavaScript Functions ===');
let funcFound = 0;
functions.forEach(func => {
  if(typeof window[func] === 'function') {
    console.log(`✓ ${func}()`);
    funcFound++;
  } else {
    console.log(`✗ ${func}()`);
  }
});
console.log(`${funcFound}/${functions.length} functions available`);

// Check localStorage keys
const keys = [
  'cutiq_daily_weight_log',
  'cutiq_water_log',
  'cutiq_bfp_assessments'
];

console.log('\n=== localStorage Keys ===');
keys.forEach(key => {
  const val = localStorage.getItem(key);
  if(val !== null) {
    console.log(`✓ ${key} exists`);
  } else {
    console.log(`- ${key} (empty - will be created on use)`);
  }
});

console.log('\n=== Feature Verification Complete ===');
