'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {dispatch}=require('./service.cjs');
const owner='operator',email='operator@example.test';
const token={email,email_verified:true,auth_time:Math.floor(Date.now()/1000)};
const operator={uid:owner,email,emailVerified:true,disabled:false,tokensValidAfterTime:new Date(0).toUTCString()};
test('ordinary accounts, stale sessions, revoked sessions and unset owner cannot read data',async()=>{
  const ctx={owner,auth:{getUser:async()=>operator}};
  for(const session of [null,{uid:'head',token},{uid:owner,token:{...token,email_verified:false}},{uid:owner,token:{...token,auth_time:1}}]){
    await assert.rejects(dispatch({auth:session,data:{action:'dashboard'}},ctx),/sign|owner/i);
  }
  const request={auth:{uid:owner,token},data:{action:'dashboard'}};
  for(const settings of [{owner:''},{auth:{getUser:async()=>({...operator,disabled:true})}},{auth:{getUser:async()=>({...operator,tokensValidAfterTime:new Date(Date.now()+5000).toUTCString()})}}]){
    await assert.rejects(dispatch(request,{...ctx,...settings}),/owner/i);
  }
});
test('owner operations use real Firestore emulator documents and a controlled Auth double',async()=>{
  assert.match(process.env.FIRESTORE_EMULATOR_HOST||'',/^(127\.0\.0\.1|localhost):\d+$/);
  const {initializeApp,deleteApp}=require('firebase-admin/app');
  const {getFirestore,FieldValue}=require('firebase-admin/firestore');
  const app=initializeApp({projectId:'demo-cutiq-team-rules'},'owner-test'),db=getFirestore(app);
  const target={uid:'tester',email:'tester@example.test',disabled:false,emailVerified:true,metadata:{}};
  let revoked=false;
  const auth={getUser:async uid=>uid===owner?operator:target,listUsers:async()=>({users:[target]}),
    updateUser:async(uid,patch)=>Object.assign(target,patch),revokeRefreshTokens:async()=>{revoked=true;}};
  const call=(action,uid,value,revision)=>dispatch({auth:{uid:owner,token},data:{action,uid,value,revision}},
    {auth,db,owner,stamp:()=>FieldValue.serverTimestamp()});
  try{
    await db.doc('athletes/tester').set({bodyFat:'SECRET'});
    await db.doc('coachingTeams/head').set({name:'Team',active:true});
    await db.doc('accountSupport/tester').set({category:'Bug',message:'Hello'});
    const data=await call('dashboard');
    assert.equal(data.accounts[0].athlete,true);
    assert.ok(!JSON.stringify(data).includes('SECRET'));
    const report=data.reports.find(r=>r.uid==='tester');
    await call('reply','tester','Thank you',report.version);
    await assert.rejects(call('reply','tester','Old',report.version),/changed/);
    assert.equal((await db.doc('accountSupport/tester').get()).data().reply,'Thank you');
    await call('staff','head',false,data.teams.find(t=>t.uid==='head').version);
    assert.equal((await db.doc('coachingTeams/head').get()).data().active,false);
    await assert.rejects(call('disabled',owner,true));
    await call('disabled','tester',true);assert.ok(revoked&&target.disabled);
    await call('disabled','tester',false);
    await call('beta','tester','invited','');
    await assert.rejects(call('beta','tester','approved','invited'));
    await db.doc('accountBeta/tester').set({status:'requested'});
    await call('beta','tester','approved','requested');
    await db.doc('accountDeletionRequests/tester').set({status:'pending'});
    await assert.rejects(call('disabled','tester',true));
    const entry=(await call('dashboard')).requests.find(r=>r.uid==='tester');
    await call('review','tester',true,entry.version);
    assert.equal((await db.doc('accountDeletionRequests/tester').get()).data().status,'pending');
    await assert.rejects(call('delete','tester'));
  }finally{await deleteApp(app);}
});
