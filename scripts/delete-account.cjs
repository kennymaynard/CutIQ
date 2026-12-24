// Operator tool. No credentials or admin code belong in public/.
'use strict';
const PROJECT='cutiq-a8494';
const roots=['athletes','users','profiles','matchVideos','competitionWeighIns',
  'accountBeta','betaDiagnostics','accountSupport','accountConsents','coachAccess','videoShares','athleteShares','teamAnnouncements'];
function validate(uid) {
  if(!/^[A-Za-z0-9_-]{1,128}$/.test(uid||''))throw Error('Expected one Firebase UID.');
}
async function inventory(db,uid){
  validate(uid);
  const refs=new Map(),teams=new Set();
  const add=ref=>refs.set(ref.path,ref);
  for(const name of roots)add(db.collection(name).doc(uid));
  // Parent documents may be absent while subcollections still exist.
  for(const [collection,sub] of [['videoShares','athletes'],['athleteShares','members']]){
    for(const parent of await db.collection(collection).listDocuments()){
      if(parent.id!==uid)add(parent.collection(sub).doc(uid));
    }
  }
  const owned=db.collection('coaches').doc(uid);
  const children=await owned.listCollections();
  if(children.length)teams.add('coach records');
  add(owned);
  if((await db.doc('coachingTeams/'+uid).get()).exists)teams.add('coaching team');
  for(const [collection,field,remove] of [
    ['teamMemberships','athleteId',true],['teamMemberships','coachId',false],
    ['coachInvites','teamId',false],['teamInvites','coachId',false],['coachAccess','teamId',false],
    ['teams','createdBy',false],['mealPlans','createdBy',true],['recipes','createdBy',true]
  ]){
    const found=await db.collection(collection).where(field,'==',uid).get();
    for(const item of found.docs)if(remove)add(item.ref);else teams.add(collection);
  }
  if(!(await db.collection('teams').where('members','array-contains',uid).limit(1).get()).empty)teams.add('legacy membership');
  if(teams.size)throw Error('Resolve team ownership or retention before removal: '+[...teams].join(', '));
  return [...refs.values()];
}
async function processRequest({db,auth,bucket,uid,action='preview',now=Date.now()}){
  validate(uid);
  const ref=db.doc('accountDeletionRequests/'+uid);
  const check=s=>{
    const d=s.data();
    if(!d||!['pending','processing'].includes(d.status)||!d.requestedAt?.toMillis)
      throw Error('Missing or invalid deletion request.');
    return d;
  };
  const state=check(await ref.get());
  const account=await auth.getUser(uid).catch(err=>{
    if(err.code==='auth/user-not-found'&&state.status==='processing')return null;
    throw err;
  });
  if(account&&Date.parse(account.metadata.creationTime)>state.requestedAt.toMillis())
    throw Error('Request predates this account.');
  const refs=await inventory(db,uid);
  const prefix='matchVideos/'+uid+'/';
  const [videos]=await bucket.getFiles({prefix});
  if(action==='preview')return {status:state.status,paths:refs.length,videos:videos.length};
  if(action==='begin'){
    if(!account)throw Error('Use finish to complete interrupted cleanup.');
    await db.runTransaction(async tx=>{
      const current=check(await tx.get(ref));
      if(!current.requestedAt.isEqual(state.requestedAt))throw Error('Request changed. Preview again.');
      if(current.status==='pending')tx.update(ref,{status:'processing'});
    });
    await auth.updateUser(uid,{disabled:true});
    await auth.revokeRefreshTokens(uid);
    await ref.update({disabledAt:new Date(now)});
    return {status:'disabled',next:'Wait at least 65 minutes for issued tokens to expire, then run finish.'};
  }
  if(action!=='finish'||state.status!=='processing'||!state.disabledAt?.toMillis||
     now-state.disabledAt.toMillis()<65*60000||(account&&!account.disabled))
    throw Error('A disabled account and completed token expiry interval are required.');
  // Keep the request through every failure. Re-running finish is safe.
  if(videos.length)await bucket.deleteFiles({prefix});
  if((await bucket.getFiles({prefix,maxResults:1}))[0].length)throw Error('Video cleanup incomplete.');
  for(const target of refs)await db.recursiveDelete(target);
  if(account)await auth.deleteUser(uid);
  await ref.delete();
  return {status:'finished'};
}
module.exports={processRequest};
if(require.main===module){
  (async()=>{
    const [uid,action='preview',confirmation]=process.argv.slice(2);
    validate(uid);
    if(action!=='preview'&&confirmation!=='--confirm='+uid)throw Error('Confirm the specific UID.');
    if(Object.keys(process.env).some(k=>k.endsWith('_EMULATOR_HOST')))throw Error('Do not mix emulators and production.');
    const {initializeApp}=require('firebase-admin/app');
    const app=initializeApp({projectId:PROJECT,storageBucket:PROJECT+'.firebasestorage.app'});
    const db=require('firebase-admin/firestore').getFirestore(app);
    const auth=require('firebase-admin/auth').getAuth(app);
    const bucket=require('firebase-admin/storage').getStorage(app).bucket();
    console.log(await processRequest({db,auth,bucket,uid,action}));
  })().catch(err=>{console.error(err.message);process.exitCode=1;});
}
