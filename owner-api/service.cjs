'use strict';
const {HttpsError}=require('firebase-functions/v2/https');
function requireValue(ok,code,message){if(!ok)throw new HttpsError(code,message);}
const ms=t=>t?.toMillis?.()||0;
const version=doc=>doc.updateTime?.toDate().toISOString()+'-'+doc.updateTime?.nanoseconds;
const validId=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(s);
const denied='Verified owner sign-in required.';
const limit=1000;
async function verifyOwner(request,{owner,auth}){
  const session=request.auth;
  requireValue(validId(owner)&&session?.uid===owner&&session.token?.email_verified===true,'permission-denied',denied);
  const record=await auth.getUser(owner);
  const issued=Number(session.token.auth_time)*1000;
  requireValue(record.emailVerified&&!record.disabled&&record.email===session.token.email&&issued>=Date.parse(record.tokensValidAfterTime),'permission-denied',denied);
  requireValue(issued<=Date.now()+60000&&Date.now()-issued<3600000,'unauthenticated','Sign out and sign in again. Owner sessions last one hour.');
}
async function dashboard({auth,db,owner}){
  // Only fetch the minimal fields required to classify accounts and teams.
  const queries={
    athletes:[],coaches:[],coachAccess:['teamId','role'],coachingTeams:['name','active'],
    teamMemberships:['coachId','status'],accountBeta:['status'],accountSupport:['message','category','submittedAt','reply'],
    accountDeletionRequests:['status','requestedAt','reviewedAt','disabledAt'],betaDiagnostics:['area','kind','at']
  };
  const rows={},truncated=[];
  await Promise.all(Object.entries(queries).map(async ([name,fields])=>{
    const snapshot=await db.collection(name).select(...fields).limit(limit+1).get();
    if(snapshot.size>limit)truncated.push(name);
    rows[name]=new Map(snapshot.docs.slice(0,limit).map(doc=>[doc.id,{...doc.data(),version:version(doc)}]));
  }));
  const page=await auth.listUsers(limit);
  if(page.pageToken)truncated.push('accounts');
  const accounts=page.users.map(u=>({
    uid:u.uid,email:u.email||'',verified:u.emailVerified,disabled:u.disabled,owner:u.uid===owner,
    last:Date.parse(u.metadata.lastSignInTime)||0,created:Date.parse(u.metadata.creationTime)||0,
    athlete:rows.athletes.has(u.uid),coach:rows.coaches.has(u.uid)||rows.coachAccess.has(u.uid),
    role:rows.coachAccess.get(u.uid)?.role||'',beta:rows.accountBeta.get(u.uid)?.status||'',
    deleting:rows.accountDeletionRequests.has(u.uid)
  }));
  const counts=new Map();
  for(const {coachId,status} of rows.teamMemberships.values()){
    if(status==='approved')counts.set(coachId,(counts.get(coachId)||0)+1);
  }
  return {accounts,truncated,
    teams:[...rows.coachingTeams].map(([uid,t])=>({uid,name:t.name||'Unnamed team',active:t.active===true,
      members:counts.get(uid)||0,staff:[...rows.coachAccess.values()].filter(x=>x.teamId===uid).length,version:t.version})),
    reports:[...rows.accountSupport].map(([uid,t])=>({uid,category:t.category,message:t.message,at:ms(t.submittedAt),reply:t.reply||'',version:t.version})),
    requests:[...rows.accountDeletionRequests].map(([uid,t])=>({uid,status:t.status,at:ms(t.requestedAt),reviewed:ms(t.reviewedAt),disabled:ms(t.disabledAt),version:t.version})),
    diagnostics:[...rows.betaDiagnostics].map(([uid,t])=>({uid,area:t.area,kind:t.kind,at:ms(t.at)}))
  };
}
async function dispatch(request,services){
  await verifyOwner(request,services);
  const {db,auth,owner,stamp}=services;
  const {action,uid,value,revision}=request.data||{};
  if(action==='dashboard')return dashboard(services);
  requireValue(validId(uid),'invalid-argument','Invalid account.');
  const stale=ok=>requireValue(ok,'failed-precondition','This record changed. Refresh before continuing.');
  const valid=ok=>requireValue(ok,'invalid-argument','Invalid action or value.');
  if(action==='disabled'){
    valid(typeof value==='boolean'&&uid!==owner);
    const [account,deletion]=await Promise.all([auth.getUser(uid),db.doc('accountDeletionRequests/'+uid).get()]);
    stale(!deletion.exists&&account.disabled!==value);
    await auth.updateUser(uid,{disabled:value});
    if(value)await auth.revokeRefreshTokens(uid);
    // A concurrent deletion always takes priority over a restore.
    if(!value&&(await db.doc('accountDeletionRequests/'+uid).get()).data()?.status==='processing'){
      await auth.updateUser(uid,{disabled:true});await auth.revokeRefreshTokens(uid);stale(false);
    }
  }else{
    const names=new Map([['staff','coachingTeams'],['reply','accountSupport'],['review','accountDeletionRequests'],['beta','accountBeta']]);
    valid(names.has(action));
    if(action==='beta')await auth.getUser(uid);
    const ref=db.collection(names.get(action)).doc(uid);
    await db.runTransaction(async tx=>{
      const snap=await tx.get(ref),data=snap.data();
      if(action==='beta'){
        const from=data?.status||'';
        stale(revision===from);
        const transitions=new Map([['',['invited']],['requested',['approved','declined']],['invited',['revoked']],['approved',['revoked']],['declined',['invited']],['revoked',['invited']]]);
        valid(transitions.get(from)?.includes(value));
        tx.set(ref,{status:value,updatedAt:stamp()});
        if(value==='revoked')tx.delete(db.doc('betaDiagnostics/'+uid));
      }else{
        stale(snap.exists&&version(snap)===revision);
        if(action==='staff'){
          valid(typeof value==='boolean'&&data.active!==value);
          tx.update(ref,{active:value});
        }else if(action==='reply'){
          valid(typeof value==='string'&&value.trim().length>0&&value.length<=1200);
          tx.update(ref,{reply:value.trim(),repliedAt:stamp()});
        }else{
          stale(data.status==='pending'&&!data.reviewedAt);
          tx.update(ref,{reviewedAt:stamp()});
        }
      }
    });
  }
  // Avoid storing report text, email or credentials in operational logs.
  console.info('Owner action',action);
  return {ok:true};
}
module.exports={dispatch,verifyOwner};
