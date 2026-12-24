const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc, query, where, writeBatch } = require('firebase/firestore');

const projectId = 'demo-cutiq-team-rules';
let environment;

before(async () => {
  environment = await initializeTestEnvironment({
    projectId,
    firestore: {
      host: '127.0.0.1',
      port: 8080,
      rules: fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8')
    }
  });
  await environment.withSecurityRulesDisabled(async context => {
    const db = context.firestore();
    await setDoc(doc(db, 'coaches/head'), { teamName: 'Demo Team', activeTeamCode: 'TEAM123456' });
    await setDoc(doc(db, 'coachingTeams/head'), { teamId: 'head', headCoachId: 'head', name: 'Demo Team', active: true });
    await setDoc(doc(db, 'coachAccess/assistant'), { teamId: 'head', role: 'assistantCoach', email: 'assistant@example.test', inviteCode: 'seeded-assistant-invite' });
    await setDoc(doc(db, 'coachAccess/volunteer'), { teamId: 'head', role: 'volunteerCoach', email: 'volunteer@example.test', inviteCode: 'seeded-volunteer-invite' });
    await setDoc(doc(db, 'teamMemberships/head_athlete'), { coachId: 'head', athleteId: 'athlete', status: 'approved', athleteName: 'Athlete' });
    await setDoc(doc(db, 'teamMemberships/head_athlete2'), { coachId: 'head', athleteId: 'athlete2', status: 'approved', athleteName: 'Athlete 2' });
    await setDoc(doc(db, 'teamMemberships/head_pending'), { coachId: 'head', athleteId: 'pending', status: 'pending', athleteName: 'Pending' });
    await setDoc(doc(db, 'teamMemberships/head_pending2'), { coachId: 'head', athleteId: 'pending2', status: 'pending', athleteName: 'Pending 2' });
    await setDoc(doc(db, 'athletes/athlete/foodLog/log1'), { food: 'Example' });
    await setDoc(doc(db, 'athletes/athlete/favoriteFoods/food1'), { food: 'Example' });
    await setDoc(doc(db, 'athletes/athlete/recentFoods/food1'), { food: 'Example' });
    await setDoc(doc(db, 'coaches/head/events/2026-12-20'), { name: 'Tournament' });
    await setDoc(doc(db, 'coaches/head/practicePlans/plan1'), { id: 'plan1', title: 'Practice', content: 'Drills', updatedAt: '2026-12-16' });
    await setDoc(doc(db, 'coaches/head/aiScouting/report1'), { id: 'report1', name: 'Opponent', observations: 'Unverified', strengths: '', plan: '', confirmed: '', updatedAt: '2026-12-16' });
    await setDoc(doc(db, 'coaches/head/matches/match1'), {
      athleteId: 'athlete', date: '2026-12-16', result: 'Win - Decision', opponent: 'Opponent', event: 'Dual', actions: []
    });
    await setDoc(doc(db, 'coachInvites/valid-invite-code-123456789'), {
      teamId: 'head', email: 'newcoach@example.test', role: 'assistantCoach',
      expiresAt: new Date(Date.now() + 86400000), createdBy: 'head'
    });
    await setDoc(doc(db, 'coachInvites/expired-invite-code-123456789'), {
      teamId: 'head', email: 'expired@example.test', role: 'volunteerCoach',
      expiresAt: new Date(Date.now() - 86400000), createdBy: 'head'
    });
  });
});

after(async () => environment?.cleanup());

const account = (uid, email, verified = true) => environment.authenticatedContext(uid, {
  email,
  email_verified: verified
}).firestore();

const approvedMembership = db => doc(db, 'teamMemberships/head_athlete');
const pendingMembership = db => doc(db, 'teamMemberships/head_pending');
const approvedMembershipForRemoval = db => doc(db, 'teamMemberships/head_athlete2');
const pendingMembershipForApproval = db => doc(db, 'teamMemberships/head_pending2');


test('head coach can approve and remove athletes and manage team records', async () => {
  const db = account('head', 'head@example.test');
  await assertSucceeds(updateDoc(pendingMembershipForApproval(db), { status: 'approved' }));
  await assertSucceeds(deleteDoc(approvedMembershipForRemoval(db)));
  await assertSucceeds(setDoc(doc(db, 'coaches/head/events/2026-12-21'), { name: 'Practice' }));
  await assertSucceeds(setDoc(doc(db, 'coachInvites/new-invite-code-123456789'), {
    teamId: 'head', email: 'new@example.test', role: 'assistantCoach',
    expiresAt: new Date(Date.now() + 86400000), createdBy: 'head'
  }));
});

test('assistant can read roster and manage approved team operations', async () => {
  const db = account('assistant', 'assistant@example.test');
  await assertSucceeds(getDoc(approvedMembership(db)));
  await assertSucceeds(getDocs(query(collection(db, 'teamMemberships'), where('coachId', '==', 'head'))));
  await assertSucceeds(getDoc(doc(db, 'coaches/head/events/2026-12-20')));
  await assertSucceeds(setDoc(doc(db, 'coaches/head/practicePlans/new-plan'), {
    id: 'new-plan', title: 'Assistant Plan', content: 'Practice', updatedAt: '2026-12-16'
  }));
  await assertSucceeds(setDoc(doc(db, 'coaches/head/lineups/lineup1'), {
    id: 'lineup1', date: '2026-12-20', entries: { '120': 'athlete' }
  }));
  await assertSucceeds(setDoc(doc(db, 'coaches/head/matches/match2'), {
    athleteId: 'athlete', date: '2026-12-16', result: 'Win - Decision', opponent: 'Opponent', event: 'Dual', actions: []
  }));
});

test('assistant cannot approve/remove athletes, change coaching roles, or delete team', async () => {
  const db = account('assistant', 'assistant@example.test');
  await assertFails(updateDoc(pendingMembership(db), { status: 'approved' }));
  await assertFails(deleteDoc(approvedMembership(db)));
  await assertFails(setDoc(doc(db, 'coachInvites/escalation-invite-code-123456'), {
    teamId: 'head', email: 'attacker@example.test', role: 'assistantCoach',
    expiresAt: new Date(Date.now() + 86400000), createdBy: 'assistant'
  }));
  await assertFails(deleteDoc(doc(db, 'coachAccess/volunteer')));
  await assertFails(updateDoc(doc(db, 'coachingTeams/head'), { active: false }));
  await assertFails(deleteDoc(doc(db, 'coachingTeams/head')));
  await assertFails(updateDoc(doc(db, 'coaches/head'), { teamName: 'Hijacked' }));
});

test('volunteer can view roster, schedule, and plans but cannot write team data', async () => {
  const db = account('volunteer', 'volunteer@example.test');
  await assertSucceeds(getDoc(approvedMembership(db)));
  await assertSucceeds(getDoc(doc(db, 'coaches/head/events/2026-12-20')));
  await assertSucceeds(getDoc(doc(db, 'coaches/head/practicePlans/plan1')));
  await assertFails(setDoc(doc(db, 'coaches/head/practicePlans/unauthorized'), {
    id: 'unauthorized', title: 'No', content: 'No', updatedAt: '2026-12-16'
  }));
  await assertFails(setDoc(doc(db, 'coaches/head/matches/unauthorized'), {
    athleteId: 'athlete', date: '2026-12-16', result: 'Win - Decision', opponent: 'Opponent', event: 'Dual', actions: []
  }));
  await assertFails(deleteDoc(approvedMembership(db)));
  await assertFails(deleteDoc(doc(db, 'coachAccess/assistant')));
});

test('unrelated users cannot view or mutate team records', async () => {
  const db = account('outsider', 'outsider@example.test');
  await assertFails(getDoc(approvedMembership(db)));
  await assertFails(getDoc(doc(db, 'coaches/head/practicePlans/plan1')));
  await assertFails(setDoc(doc(db, 'coaches/head/events/2026-12-22'), { name: 'Unauthorized' }));
  await assertFails(getDoc(doc(db, 'coachingTeams/head')));
});

test('food logs, favorites and recents are private to the athlete', async () => {
  const athlete = account('athlete', 'athlete@example.test');
  const coach = account('head', 'head@example.test');
  const outsider = account('outsider', 'outsider@example.test');
  await assertSucceeds(getDoc(doc(athlete, 'coaches/athlete')));
  for (const [kind, id] of [['foodLog', 'log1'], ['favoriteFoods', 'food1'], ['recentFoods', 'food1']]) {
    await assertSucceeds(getDoc(doc(athlete, 'athletes', 'athlete', kind, id)));
    await assertFails(getDoc(doc(coach, 'athletes', 'athlete', kind, id)));
    await assertFails(getDoc(doc(outsider, 'athletes', 'athlete', kind, id)));
  }
  await assertSucceeds(setDoc(doc(athlete, 'athletes/athlete/foodLog/new'), { food: 'Lunch' }));
  await assertFails(setDoc(doc(outsider, 'athletes/athlete/foodLog/forged'), { food: 'Forged' }));
});

test('AI scouting reports are private to head and assistant coaches', async () => {
  const head = account('head', 'head@example.test');
  const assistant = account('assistant', 'assistant@example.test');
  const volunteer = account('volunteer', 'volunteer@example.test');
  const outsider = account('outsider', 'outsider@example.test');
  const report = db => doc(db, 'coaches/head/aiScouting/report1');
  await assertSucceeds(getDoc(report(head)));
  await assertSucceeds(getDoc(report(assistant)));
  await assertSucceeds(updateDoc(report(assistant), { observations: 'Reviewed but unverified' }));
  await assertFails(getDoc(report(volunteer)));
  await assertFails(updateDoc(report(volunteer), { confirmed: 'Forged' }));
  await assertFails(getDoc(report(outsider)));
});

test('invitation is bound to the exact verified email and cannot grant head coach', async () => {
  const invited = account('new-coach', 'newcoach@example.test');
  const batch = writeBatch(invited);
  batch.set(doc(invited, 'coachAccess/new-coach'), {
    teamId: 'head', role: 'assistantCoach', email: 'newcoach@example.test', inviteCode: 'valid-invite-code-123456789'
  });
  batch.delete(doc(invited, 'coachInvites/valid-invite-code-123456789'));
  await assertSucceeds(batch.commit());
  await assertFails(setDoc(doc(invited, 'coachAccess/new-coach-2'), {
    teamId: 'head', role: 'assistantCoach', email: 'newcoach@example.test', inviteCode: 'valid-invite-code-123456789'
  }));

  const wrongEmail = account('wrong-email', 'wrong@example.test');
  await assertFails(setDoc(doc(wrongEmail, 'coachAccess/wrong-email'), {
    teamId: 'head', role: 'assistantCoach', email: 'wrong@example.test', inviteCode: 'valid-invite-code-123456789'
  }));
  const unverified = account('unverified', 'newcoach@example.test', false);
  await assertFails(setDoc(doc(unverified, 'coachAccess/unverified'), {
    teamId: 'head', role: 'assistantCoach', email: 'newcoach@example.test', inviteCode: 'valid-invite-code-123456789'
  }));
  const escalated = account('escalated', 'newcoach@example.test');
  await assertFails(setDoc(doc(escalated, 'coachAccess/escalated'), {
    teamId: 'head', role: 'headCoach', email: 'newcoach@example.test', inviteCode: 'valid-invite-code-123456789'
  }));
  const expired = account('expired', 'expired@example.test');
  await assertFails(setDoc(doc(expired, 'coachAccess/expired'), {
    teamId: 'head', role: 'volunteerCoach', email: 'expired@example.test', inviteCode: 'expired-invite-code-123456789'
  }));
});

test('volunteer access excludes private match reports and attendance', async () => {
  const db = account('volunteer', 'volunteer@example.test');
  for (const path of ['matches/match1','attendance/2026-12-20','aiScouting/report1','recruiting/athlete']) {
    await assertFails(getDoc(doc(db,'coaches/head/'+path)));
  }
});

test('assessment, competition, meal plans and groceries stay private to authorized accounts', async () => {
  const owner = account('athlete','athlete@example.test');
  const head = account('head','head@example.test');
  const outsider = account('outsider','outsider@example.test');
  for (const path of ['athletes/athlete','athletes/athlete/mealPlans/week','athletes/athlete/groceryList/onion','athletes/athlete/weightLog/2026-12-20']) {
    await assertSucceeds(setDoc(doc(owner,path),{weight:135}));
    await assertFails(getDoc(doc(head,path)));
    await assertFails(getDoc(doc(outsider,path)));
  }
  await assertFails(updateDoc(doc(head,'athletes/athlete'),{certifiedMinimumWeight:130}));
  const path='competitionWeighIns/athlete/records/2026-12-20';
  const record={weight:136.6,event:'Dual',officialDate:'',recordedBy:'athlete',updatedAt:require('firebase/firestore').serverTimestamp()};
  await assertSucceeds(setDoc(doc(owner,path),record));
  await assertSucceeds(getDoc(doc(head,path)));
  await assertFails(getDoc(doc(outsider,path)));
  await assertFails(setDoc(doc(owner,path),{...record,weight:'136.6'}));
  await assertFails(setDoc(doc(head,path),record));
});

test('inactive teams revoke staff reads and writes even with cached access records',async()=>{
  const head=account('head','head@example.test'), assistant=account('assistant','assistant@example.test');
  const team=doc(head,'coachingTeams/head');
  await assertSucceeds(updateDoc(team,{active:false}));
  try {
    await assertFails(getDoc(approvedMembership(assistant)));
    await assertFails(setDoc(doc(assistant,'coaches/head/events/2026-12-21'),{name:'Practice'}));
  } finally { await updateDoc(team,{active:true}); }
});

test('shared recipes and legacy plans cannot be overwritten or reassigned by another account',async()=>{
  const owner=account('owner','owner@example.test'), stranger=account('stranger','stranger@example.test');
  for(const path of ['recipes/sample','mealPlans/sample','teams/sample']){
    await assertFails(setDoc(doc(stranger,path),{createdBy:'owner'}));
    await assertSucceeds(setDoc(doc(owner,path),{createdBy:'owner'}));
    await assertFails(updateDoc(doc(stranger,path),{name:'Changed'}));
    await assertFails(deleteDoc(doc(stranger,path)));
    await assertFails(updateDoc(doc(owner,path),{createdBy:'stranger'}));
    await assertSucceeds(deleteDoc(doc(owner,path)));
  }
});

test('deletion requests require fresh sign-in and cannot be forged, listed or changed during processing',async()=>{
  const {serverTimestamp}=require('firebase/firestore');
  const path='accountDeletionRequests/requester';
  const recent=environment.authenticatedContext('requester',{auth_time:Math.floor(Date.now()/1000)}).firestore();
  const stale=environment.authenticatedContext('requester',{auth_time:1}).firestore();
  const other=account('other','other@example.test');
  const request={status:'pending',requestedAt:serverTimestamp()};
  await assertFails(setDoc(doc(stale,path),request));
  await assertFails(setDoc(doc(other,path),request));
  await assertFails(setDoc(doc(recent,path),{...request,status:'processing'}));
  await assertSucceeds(setDoc(doc(recent,path),request));
  await assertFails(getDoc(doc(other,path)));
  await assertFails(getDocs(collection(recent,'accountDeletionRequests')));
  await assertSucceeds(deleteDoc(doc(recent,path)));
  await assertSucceeds(setDoc(doc(recent,path),request));
  await environment.withSecurityRulesDisabled(ctx=>updateDoc(doc(ctx.firestore(),path),{status:'processing'}));
  await assertFails(deleteDoc(doc(recent,path)));
  await assertFails(updateDoc(doc(recent,path),{status:'pending'}));
});
test('reports and signup receipts are private, bounded and immutable by the client',async()=>{
  const {serverTimestamp}=require('firebase/firestore');
  const owner=account('reporter','r@example.test'),other=account('outsider','o@example.test');
  for(const [name,value] of [
    ['accountSupport',{category:'Bug',message:'Example',submittedAt:serverTimestamp()}],
    ['accountConsents',{role:'athlete',guardian:true,version:'2026-12-24',acceptedAt:serverTimestamp()}]
  ]){
    const path=name+'/reporter';
    await assertFails(setDoc(doc(owner,path),{...value,extra:true}));
    await assertFails(setDoc(doc(other,path),value));
    await assertSucceeds(setDoc(doc(owner,path),value));
    await assertSucceeds(getDoc(doc(owner,path)));
    await assertFails(getDoc(doc(other,path)));
    await assertFails(setDoc(doc(owner,path),value));
  }
});

test('operator cleanup requires a request and removes orphaned shares and nested logs without touching another athlete',async()=>{
  assert.ok(process.env.FIRESTORE_EMULATOR_HOST);
  const {initializeApp,deleteApp}=require('firebase-admin/app');
  const {getFirestore}=require('firebase-admin/firestore');
  const {processRequest}=require('../scripts/delete-account.cjs');
  const app=initializeApp({projectId},'cleanup-test'),db=getFirestore(app);
  try{
    const uid='eraseMe',account={disabled:false,metadata:{creationTime:'2020-01-01'}};
    const auth={getUser:async()=>account,updateUser:async(_,v)=>Object.assign(account,v),
      revokeRefreshTokens:async()=>{},deleteUser:async()=>{account.removed=true;}};
    let files=['matchVideos/eraseMe/1','matchVideos/eraseMe2/1'];
    const bucket={getFiles:async({prefix})=>[files.filter(x=>x.startsWith(prefix))],
      deleteFiles:async({prefix})=>{files=files.filter(x=>!x.startsWith(prefix));}};
    const now=Date.now(),run=(action,elapsed=0)=>processRequest({db,auth,bucket,uid,action,now:now+elapsed});
    const request=db.doc('accountDeletionRequests/'+uid);
    await assert.rejects(run('begin'),/Missing/);
    await request.set({requestedAt:new Date(now),status:'pending'});
    const paths=['athletes/eraseMe','athletes/eraseMe/foodLog/1','videoShares/head/athletes/eraseMe/videos/v/feedback/f','athleteShares/head/members/eraseMe','matchVideos/eraseMe/videos/v','competitionWeighIns/eraseMe/records/d','teamMemberships/head_eraseMe'];
    for(const path of paths)await db.doc(path).set({athleteId:uid,coachId:'head'});
    const keep=db.doc('athletes/eraseMe2/foodLog/1');await keep.set({keep:true});
    const team=db.doc('coachingTeams/'+uid);await team.set({active:true});
    await assert.rejects(run('begin'),/team ownership/);await team.delete();
    assert.equal((await run('preview')).videos,1);
    assert.equal(account.disabled,false);
    await run('begin');await assert.rejects(run('finish'),/expiry/);
    assert.equal((await request.get()).data().status,'processing');
    await run('finish',66*60000);
    assert.equal(account.removed,true);
    assert.deepEqual(files,['matchVideos/eraseMe2/1']);
    assert.ok((await keep.get()).exists);
    for(const path of [...paths,request.path])assert.equal((await db.doc(path).get()).exists,false,path);
  }finally{await deleteApp(app);}
});

test('beta requests are isolated and tester diagnostics require approval and bounded fields',async()=>{
  const {serverTimestamp}=require('firebase/firestore');
  const tester=account('beta','test@example.test'),other=account('outside','other@example.test');
  const ref=doc(tester,'accountBeta/beta'),diag=doc(tester,'betaDiagnostics/beta');
  const report={kind:'runtime',area:'home',at:serverTimestamp()};
  await assertFails(setDoc(ref,{status:'approved',updatedAt:serverTimestamp()}));
  await assertSucceeds(setDoc(ref,{status:'requested',updatedAt:serverTimestamp()}));
  await assertFails(getDoc(doc(other,'accountBeta/beta')));
  await assertFails(setDoc(diag,report));
  await assertFails(updateDoc(ref,{status:'approved',updatedAt:serverTimestamp()}));
  await environment.withSecurityRulesDisabled(ctx=>updateDoc(doc(ctx.firestore(),'accountBeta/beta'),{status:'invited'}));
  await assertSucceeds(setDoc(ref,{status:'approved',updatedAt:serverTimestamp()}));
  await assertSucceeds(setDoc(diag,report));
  await assertFails(setDoc(diag,{...report,message:'unexpected'}));
  await assertFails(getDoc(doc(other,'betaDiagnostics/beta')));
  await assertSucceeds(deleteDoc(diag));await assertSucceeds(deleteDoc(ref));
  const ticket=doc(tester,'accountSupport/beta');
  await setDoc(ticket,{category:'Bug',message:'Issue',submittedAt:serverTimestamp()});
  await assertFails(deleteDoc(ticket));
  await environment.withSecurityRulesDisabled(ctx=>updateDoc(doc(ctx.firestore(),'accountSupport/beta'),{reply:'Resolved'}));
  await assertFails(deleteDoc(doc(other,'accountSupport/beta')));
  await assertSucceeds(deleteDoc(ticket));
});
