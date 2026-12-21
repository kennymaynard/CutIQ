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
  assert.equal(ctx.getWeightClass(132),'132 (est.)');
  assert.equal(ctx.getWeightClass(132.01),'138 (est.)');
  assert.equal(ctx.getWeightClass(236),'Official review');
  ctx.userProfile.eligibilityRules={association:'Sample',season:'2026',verified:true,weightClasses:['140','134']};
  assert.equal(ctx.getWeightClass(133),'134 (est.)');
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
