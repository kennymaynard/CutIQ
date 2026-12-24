const { test }=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm');
const html=fs.readFileSync('public/index.html','utf8');
const between=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)));
const ctx={window:{},auth:{currentUser:{uid:'test'}}};
vm.runInNewContext([
  between('function calculateBFP','async function displayWeightChart'),
  between('function pounds(','let calendarVersion'),
  between('function groceryTotals','async function addIngredientsFromMealPlan'),
  between('const sets=window.cutiqClassSets','const results='),
  between('async function uploadAiVideo','\n  }')+'\n  }'
].join('\n'),ctx);
const profile={assessmentWeight:'138.0 lbs',assessmentDate:'2026-11-01',gender:'female',bodyFatPercent:'27',goalWeight:100};
const plan=(p,records=[])=>ctx.buildCalendar(p,new Map(records),'2026-12-20');

test('minimum is independent of goal and accepts recorded certification',()=>{
  assert.equal(ctx.planMinimum(profile),ctx.planMinimum({...profile,goalWeight:140}));
  assert.equal(ctx.planMinimum({...profile,certifiedMinimumWeight:'128.23'}),128.23);
  assert.equal(ctx.planMinimum({...profile,bodyFatPercent:null}),null);
  assert.equal(ctx.pounds('138abc'),null);
  assert.equal(ctx.pounds('136.6 lb'),136.6);
});
test('missing or invalid assessment stays incomplete and a missing personal goal is allowed',()=>{
  for(const assessmentDate of ['', '2026-02-30','2027-01-01'])assert.equal(plan({...profile,assessmentDate}),null);
  const p=plan({...profile,assessmentDate:{toDate:()=>new Date('2026-11-01T00:00:00Z')},goalWeight:null});
  assert.equal(p.rows[1].id,'2026-11-02');
  assert.equal(p.rows[7].estimate,135.93);
  assert.equal(p.rows.at(-1).estimate,ctx.planMinimum(profile));
});
test('competition records apply in calendar order, lower records never accelerate, correction restores plan',()=>{
  const high=plan(profile,[['2026-12-19',136.6],['2026-12-16',137],['2026-12-20',130]]);
  assert.equal(high.higher.size,2);
  assert.equal(high.rows.find(r=>r.id==='2026-12-20').estimate.toFixed(2),'136.31');
  assert.equal(high.review,true);
  assert.equal(plan(profile,[['2026-12-19',120]]).target,plan(profile).target);
  assert.equal(plan(profile).review,false);
  assert.ok(high.target>plan(profile).target);
});
test('calendar extends beyond day 85, handles leap day and avoids rounding classes down',()=>{
  const p=plan({...profile,assessmentDate:'2024-02-28'},[['2026-12-19',140]]);
  assert.equal(p.rows[1].id,'2024-02-29');
  assert.equal(p.review,true);
  ctx.userProfile={classSchedule:{division:'Girls',count:12}};
  assert.equal(ctx.getWeightClass(132,'2026-12-24'),'132 (est.)');
  assert.equal(ctx.getWeightClass(132.01,'2026-12-24'),'138 (est.)');
  assert.equal(ctx.getWeightClass(236,'2026-12-24'),'Above highest class');
  ctx.userProfile.eligibilityRules={association:'Sample',season:'2026',verified:true,weightClasses:['140','134']};
  assert.equal(ctx.getWeightClass(133,'2026-12-24'),'134 (est.)');
});
test('weekly cart sums fractions and pounds from locked meals only',()=>{
  const meal=(rice,beef)=>({locked:true,portions:{rice,beef}});
  const totals=ctx.groceryTotals({Monday:{lunch:meal('1/2 cup','1 lb'),dinner:meal('1 1/2 cups','4 oz'),snack:{portions:{rice:'9 cups'}}}});
  assert.equal(totals.get('rice'),'2 cup');
  assert.equal(totals.get('beef'),'20 oz');
});
test('500 MB client path uses 8 MiB chunks, checks offsets, rejects oversize and retains inline fallback',async()=>{
  const chunks=[],modes=[];
  ctx.fetch=async(url,{headers,body})=>{
    const mode=headers['X-Upload-Mode'];modes.push(mode);
    if(mode==='chunk')chunks.push(body);
    return Response.json(mode==='start'?{session:'start'}:mode==='chunk'?{offset:body.end,session:body.end===500000000?'final':undefined}:{ok:true});
  };
  const file={size:500000000,slice:(start,end)=>({start,end})};
  await ctx.uploadAiVideo('/analyze',file,{},{});
  assert.equal(chunks.length,60);
  assert.equal(chunks.at(-1).end,500000000);
  assert.ok(chunks.slice(0,-1).every((c,i)=>c.start===i*8388608&&c.end-c.start===8388608));
  assert.equal(modes.at(-1),'analyze');
  await assert.rejects(ctx.uploadAiVideo('/analyze',{size:500000001},{},{}),/500 MB/);
  await ctx.uploadAiVideo('/analyze',{size:12000000},{},{});
  assert.equal(modes.at(-1),undefined);
  assert.match(fs.readFileSync('storage.rules','utf8'),/request.resource.size <= 500000000/);
});

test('calendar summary follows competition resets and corrections while daily readings stay separate',()=>{
  const nodes={};
  const context={window:{},e:id=>nodes[id]??={},userProfile:{assessmentDate:'2026-12-19',assessmentWeight:135.8,certifiedMinimumWeight:120}};
  vm.runInNewContext(between('function pounds(','function generateTimeline(')+'\nlocalDay=()=>"2026-12-22";',context);
  context.renderCalendar(new Map());
  assert.equal(nodes.lossRateDisplay.textContent,'2.04 lb/week (1.5%)');
  context.renderCalendar(new Map([['2026-12-19',156.5]]));
  assert.equal(nodes.lossRateDisplay.textContent,'2.35 lb/week (1.5%)');
  assert.match(nodes.lossPerWeekDisplay.textContent,/Competition .*156.50 lb/);
  assert.match(nodes.weightTimeline.innerHTML,/154\.15<\/td>/);
  context.showDailyWeight(135.6);
  assert.match(nodes.dailyComparison.textContent,/2.03 lb/);
  context.showDailyWeight(136.8);
  assert.match(nodes.dailyComparison.textContent,/2.05 lb/);
  assert.equal(nodes.homeWeight.textContent,'136.8 lbs');
  assert.equal(nodes.lossRateDisplay.textContent,'2.35 lb/week (1.5%)');
  context.renderCalendar(new Map([['2026-12-19',136.5]]));
  assert.equal(nodes.lossRateDisplay.textContent,'2.05 lb/week (1.5%)');
  assert.doesNotMatch(nodes.weightTimeline.innerHTML,/156.50/);
  context.renderCalendar(new Map([['2026-12-19',135.6]]));
  assert.match(nodes.planBasis.textContent,/Assessment .*135.80 lb/);
  assert.match(nodes.weightTimeline.innerHTML,/<td>135.60<\/td>/);
});

test('both daily save buttons refresh the displayed weight after the transaction',async()=>{
  const nodes={}, saved=[];
  const context={e:id=>nodes[id]??={},userProfile:{},window:{},db:{},auth:{currentUser:{uid:'sample'}},
    doc:()=>({}),alert:()=>{},displayWeightChart:()=>{},loadActualWeights:()=>{},
    runTransaction:async(db,fn)=>fn({set:()=>{},update:(ref,data)=>saved.push(data.todayWeight)})};
  vm.runInNewContext([between('function pounds(','let calendarVersion'),between('async function saveDailyWeight(', "e('savePlanSettings').onclick"),between("e('quickLogBtn').onclick = async", '// CALORIE TARGET')].join('\n'),context);
  for(const [input,button,value] of [['logWeightInput','logWeightBtn',135.6],['quickLogWeightInput','quickLogBtn',138.2]]){
    context.e(input).value=String(value);
    await nodes[button].onclick();
    assert.equal(nodes.currentWeightDisplay.textContent,value+' lbs');
    assert.equal(nodes.homeWeight.textContent,value+' lbs');
    assert.equal(saved.at(-1),value);
  }
});

test('class estimates follow allowance dates, include the limit without repeated warnings',()=>{
  const nodes={};
  const context={window:ctx.window,e:id=>nodes[id]??={},userProfile:{
    assessmentDate:'2026-12-19',assessmentWeight:135.8,certifiedMinimumWeight:120,
    classSchedule:{division:'Girls',count:12,allowanceStart:'2026-12-25',allowanceEnd:'2027-02-28'}
  }};
  vm.runInNewContext(between('function pounds(','function generateTimeline(')+'\nlocalDay=()=>"2026-12-26";',context);
  for(const [weight,date,label] of [
    [136.8,'2026-12-19','138'],[134,'2026-12-24','138'],
    [134.01,'2026-12-25','138'],[134,'2026-12-25','132 & 138'],
    [133.99,'2027-02-28','132 & 138'],[134,'2027-03-01','138'],
    [156.5,'2026-12-19','165']
  ])assert.equal(context.getWeightClass(weight,date),label+' (est.)');
  context.renderCalendar(new Map([['2026-12-19',136.8]]));
  assert.match(nodes.weightTimeline.innerHTML,/132 & 138 · 134 & 140 lb limits \(est\.\)<\/td>/);
  context.renderCalendar(new Map([['2026-12-19',156.5]]));
  assert.match(nodes.weightTimeline.innerHTML,/165 \(est\.\)<\/td>/);
});

test('missing schedule still shows numeric estimates after a competition reset',()=>{
  const nodes={};
  const context={window:ctx.window,e:id=>nodes[id]??={},userProfile:{
    gender:'female',assessmentDate:'2026-12-19',assessmentWeight:135.8,certifiedMinimumWeight:120
  }};
  vm.runInNewContext(between('function pounds(','function generateTimeline(')+'\nlocalDay=()=>"2026-12-22";',context);
  const plan=context.renderCalendar(new Map([['2026-12-19',156.5]]));
  assert.equal(plan.review,true);
  assert.equal(context.getWeightClass(136.8),'138 (est.)');
  assert.match(nodes.weightTimeline.innerHTML,/165 \(est\.\)/);
  assert.doesNotMatch(nodes.weightTimeline.innerHTML,/review|Check class schedule/i);
  assert.doesNotMatch(nodes.targetDateDisplay.textContent,/review/i);
  context.userProfile.gender='male';
  assert.equal(context.getWeightClass(136.8),'138 (est.)');
  context.userProfile.classSchedule={division:'Girls',count:14};
  assert.equal(context.getWeightClass(136.8),'140 (est.)');
});

test('weekly generation uses the base estimate without a slider and keeps locked meals',async()=>{
  assert.doesNotMatch(html,/deficitSlider|calorieDeficitTarget|deficitDisplay|updateCalorieDeficit|type="range"/);
  const locked={name:'Oats',locked:true};
  const context={window:{currentMealPlan:{Monday:{breakfast:locked}}},userProfile:{goalWeight:135},
    e:id=>{assert.equal(id,'calorieTarget');return {};},console:{log(){},error(err){throw Error(err);}},
    refineMealVariety:()=>{context.refined=true;},getRandomMeal:()=>({name:'Sample'}),weeklyAdult:()=>true,weeklyFitDay:(meals,target)=>assert.equal(target,2000),
    displayMealPlan(){},saveMealPlan:async()=>{context.saved=true;}};
  vm.runInNewContext([between('function pounds(','function localDay('),between('function updateCalorieTarget()', '// MEAL GENERATION'),between('async function generateWeeklyPlan()', 'let weeklySelected=')].join('\n'),context);
  await context.generateWeeklyPlan();
  assert.equal(context.refined,true);
  assert.equal(context.saved,true);
  assert.equal(Object.keys(context.window.currentMealPlan).length,7);
  assert.equal(context.window.currentMealPlan.Monday.breakfast,locked);
  assert.equal(context.window.currentMealDailyTarget,2000);
});

test('automatic two-pound limits apply to every class across New Year, without compounding',()=>{
  for(const [division,sets] of Object.entries(ctx.window.cutiqClassSets)){
    for(const [count,classes] of Object.entries(sets)){
      ctx.userProfile={classSchedule:{division,count,allowanceStart:'',allowanceEnd:''}};
      for(const n of classes){
        const label=n+' (est.)';
        assert.notEqual(ctx.getWeightClass(n+2,'2026-12-24'),label);
        for(const date of ['2026-12-25','2026-12-26','2027-01-01','2027-02-28','2027-06-30','2027-12-25']){
          assert.equal(ctx.getWeightClass(n+2,date),label);
          assert.notEqual(ctx.getWeightClass(n+2.01,date),label);
        }
        assert.notEqual(ctx.getWeightClass(n+2,'2027-07-01'),label);
      }
    }
  }
});
test('automatic display keeps base names, respects overrides and preserves projected weights',()=>{
  ctx.userProfile={...profile,assessmentWeight:135.8};
  const original=plan(ctx.userProfile).rows;
  assert.equal(ctx.getWeightClass(134,'2026-12-24',true),'138 (est.)');
  assert.equal(ctx.getWeightClass(134,'2026-12-25',true),'132 & 138 · 134 & 140 lb limits (est.)');
  assert.equal(ctx.getWeightClass(134.01,'2027-01-01',true),'138 · 140 lb limit (est.)');
  ctx.userProfile.classSchedule={allowanceMode:'off'};
  assert.equal(ctx.getWeightClass(134,'2027-01-01',true),'138 (est.)');
  assert.deepEqual(plan(ctx.userProfile).rows,original);
});

const nutrition=require('../public/nutrition.js');
test('allergy matches, equipment and prep filters apply together',()=>{
  const m={name:'Berry bowl',portions:{'Greek yogurt':'1 cup'},tool:'No cook',minutes:5};
  assert.equal(nutrition.allowed(m,{time:5,tool:'No cook'}),true);
  assert.equal(nutrition.allowed(m,{allergies:'Milk, peanuts'}),false);
  assert.equal(nutrition.allowed(m,{time:4}),false);
  assert.equal(nutrition.allowed({...m,tool:'Grill'},{tool:'Oven'}),false);
  assert.equal(nutrition.conflict({name:'Cashew mix'},{allergies:'tree nuts'}),true);
});
test('locked meals take priority over repeat preference with limited choices',()=>{
  const a={name:'A',cals:310},b={name:'B',cals:290},locked={...a,locked:true};
  const week={Mon:{lunch:a},Tue:{lunch:locked},Wed:{lunch:a}};
  assert.equal(nutrition.vary(week,['lunch'],()=>[a,b],1),1);
  assert.equal(week.Tue.lunch,locked);
  assert.equal(week.Mon.lunch.name,'B');
});
test('unknown scanner values remain unknown in daily totals',()=>{
  const nutrients={energyKcal:100,protein:5,carbs:12,fat:4};
  assert.deepEqual(nutrition.totals([{nutrients},{nutrients:{...nutrients,fat:null}}]),[200,10,24,null]);
});
test('family shopping and recipe scaling do not alter the athlete portion',()=>{
  const lunch={locked:true,portions:{oats:'1 1/2 cups',milk:'1/2 cup'}};
  const totals=ctx.groceryTotals({Wed:{lunch}},3);
  assert.equal(totals.get('oats'),'4.5 cup');
  assert.equal(totals.get('milk'),'1.5 cup');
  assert.equal(nutrition.scale(lunch.portions.oats,2),'3 cups');
  assert.equal(lunch.portions.oats,'1 1/2 cups');
});
test('every meal slot supports a no-cook option with ingredients and estimates',()=>{
  const db={breakfasts:[],lunches:[],dinners:[],snacks:[]};
  const ideas=vm.runInNewContext(between('const detailedRecipeIdeas=','  Nutrition.expand(mealDatabase,')+';detailedRecipeIdeas');
  nutrition.expand(db,ideas);
  for(const group of Object.values(db)){
    assert.ok(group.some(x=>nutrition.allowed(x,{tool:'No cook',time:10})));
    for(const m of group)assert.ok(m.instructions&&Object.keys(m.portions).length&&m.cals>0);
  }
});

test('bundled iPhone fallback reads a UPC-A image, preserving leading zeros',async()=>{
  const source=fs.readFileSync('public/vendor/upc.js','utf8');
  const {decode}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
  const left=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
  const symbol=digits=>'0'.repeat(12)+'101'+Array.from(digits.slice(0,6),n=>left[n]).join('')+
    '01010'+Array.from(digits.slice(6),n=>left[n]).join('').replace(/[01]/g,x=>x==='0'?'1':'0')+'101'+'0'.repeat(12);
  function frame(bits){
    const width=bits.length*3,height=60,data=new Uint8ClampedArray(width*height*4).fill(255);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const offset=4*(y*width+x);
      if(bits[Math.floor(x/3)]==='1')data.fill(0,offset,offset+3);
    }
    return {width,height,data};
  }
  assert.equal(decode(frame(symbol('049000028911'))),'049000028911');
  assert.equal(decode(frame(symbol('049000028912'))),null);
  assert.equal(decode(frame('0'.repeat(100))),null);
});

test('shopping and lookup ingredient matching covers additional allergen aliases',()=>{
  for(const [allergies,name] of [['tree-nuts','macadamia'],['soybeans','tempeh'],['shellfish','prawns'],['sesame','tahini']]){
    assert.ok(nutrition.conflict({name},{allergies}));
  }
});
