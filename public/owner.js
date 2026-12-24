import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {sendPasswordResetEmail,sendEmailVerification,getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut,setPersistence,browserSessionPersistence} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFunctions,httpsCallable} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js';
  const app = initializeApp({
    apiKey: "AIzaSyA0lOlKLAE2Es39BTbvmLaHHSei6opb2ak",
    authDomain: "cutiq-a8494.firebaseapp.com",
    projectId: "cutiq-a8494",
    storageBucket: "cutiq-a8494.firebasestorage.app",
    messagingSenderId: "1329832778",
    appId: "1:1329832778:web:2a977162f78d14f2e2d7b3"
  });

  const auth = getAuth(app);
const call=httpsCallable(getFunctions(app,'us-central1'),'ownerConsole');
const el=id=>document.getElementById(id);
const views={
  Accounts:['All accounts','Athletes','Coaches','Disabled','Unverified'],
  Teams:['All teams','Active','Staff paused'],
  Support:['All reports','Awaiting reply','Bug','Account','Privacy','Feedback'],
  Deletion:['All requests','Pending','Processing'],
  Beta:['All accounts','Requested','Invited','Approved','Declined','Revoked'],
  Errors:['All diagnostics','Runtime','Promise']
};
let validUntil=0,data,accounts,view='Accounts',limit=30,generation=0,expiry;
const date=ms=>ms?new Date(ms).toLocaleString():'—';
function add(parent,tag,text,cls=''){
  const node=document.createElement(tag);node.textContent=text;node.className=cls;parent.append(node);return node;
}
function button(parent,label,fn){
  const b=add(parent,'button',label);b.type='button';b.onclick=fn;return b;
}
function clear(){
  data=null;accounts=null;el('workspace').hidden=el('refresh').hidden=true;
  for(const name of ['directory','rows','metrics','tabs','summary','limited'])el(name).replaceChildren();
  el('search').value='';
}
function error(err){
  el('status').textContent=err.code==='functions/unauthenticated'?'Session expired. Sign out and sign in again.':
    err.code==='functions/permission-denied'?'Signed in, but owner access was denied. Check that CUTIQ_OWNER_UID matches your Firebase Authentication user ID. Sign out to switch accounts.':
    err.code==='functions/failed-precondition'?'The record changed. Refresh before retrying.':
    'Unable to confirm this action. Check the owner service and refresh. Error code '+(err.code||'unknown');
}
async function load(){
  const id=++generation;el('status').textContent='Refreshing…';
  try{
    const result=await call({action:'dashboard'});
    if(id!==generation)return;
    data=result.data;accounts=new Map(data.accounts.map(u=>[u.uid,u]));
    el('workspace').hidden=el('refresh').hidden=false;
    el('status').textContent='';el('summary').textContent='Updated '+date(Date.now());
    el('limited').textContent=data.truncated.length?'Partial results. First 1,000 records only for '+data.truncated.join(', ')+'. Counts may be incomplete.':'';
    el('directory').replaceChildren();
    el('exportProfiles').disabled=!!data.truncated.length||!data.accounts.length;
    el('exportScope').textContent=data.truncated.length?'Export unavailable while data is incomplete.':'Includes every account regardless of filters. Excludes grades, health records, videos and support messages.';
    const metrics=el('metrics');metrics.replaceChildren();
    for(const [label,value] of [
      ['Registered',accounts.size],['Athletes',data.accounts.filter(a=>a.athlete).length],
      ['Coaches',data.accounts.filter(a=>a.coach).length],['Signed in · 7 days',data.accounts.filter(a=>a.last>Date.now()-604800000).length],
      ['Teams',data.teams.length],['Awaiting reply',data.reports.filter(t=>!t.reply).length]
    ]){
      const box=add(metrics,'div','');add(box,'small',label);add(box,'strong',value);
    }
    const tabs=el('tabs');tabs.replaceChildren();
    for(const name of Object.keys(views))button(tabs,name,()=>select(name));
    select(view,true);
  }catch(err){if(id===generation){clear();error(err);el('refresh').hidden=false;}}
}
async function change(b,payload,question){
  if(!confirm(question))return;
  const id=generation;b.disabled=true;
  try{await call(payload);if(id===generation)await load();}
  catch(err){if(id===generation){b.disabled=false;error(err);el('status').scrollIntoView();}}
}
function select(name,preserve=false){
  view=name;limit=30;
  const filter=el('filter'),previous=preserve?filter.value:'';
  if(!preserve)el('search').value='';
  filter.replaceChildren();
  for(const label of views[name])filter.add(new Option(label,label));
  if(views[name].includes(previous))filter.value=previous;
  for(const b of el('tabs').children)b.setAttribute('aria-pressed',String(b.textContent===view));
  render();
}
function render(){
  if(!data)return;
  const rows=el('rows');rows.replaceChildren();
  const term=el('search').value.trim().toLowerCase(),filter=el('filter').value;
  const records={Accounts:data.accounts,Teams:data.teams,Support:data.reports,Deletion:data.requests,Beta:data.accounts,Errors:data.diagnostics}[view];
  el('hint').textContent={
    Accounts:'Disabling blocks new sign-ins. Existing tokens may continue until expiry. Dual-role users appear in both role counts.',
    Teams:'Pause or restore staff access. Head coaches retain control of their team.',
    Support:'Replies appear in Settings. The sender can close an answered report.',
    Deletion:'Review only. Use the operator procedure in RELEASE.md for permanent removal.',
    Beta:'Invite registered users here. They accept in Settings. Membership is separate from team permissions.',
    Errors:'Latest opt-in error per beta tester. No message contents or stack traces are collected.'
  }[view];
  const matches=records.filter(r=>{
    const account=accounts.get(r.uid);
    if(![r.uid,account?.email,r.name,r.message].some(x=>String(x??'').toLowerCase().includes(term)))return false;
    if(filter.startsWith('All '))return true;
    switch(view){
      case 'Accounts':return {Athletes:r.athlete,Coaches:r.coach,Disabled:r.disabled,Unverified:!r.verified}[filter];
      case 'Teams':return r.active===(filter==='Active');
      case 'Support':return filter==='Awaiting reply'?!r.reply:r.category===filter;
      default:return (r.beta||r.status||r.kind)===filter.toLowerCase();
    }
  }).sort((a,b)=>(b.at||b.created||0)-(a.at||a.created||0));
  for(const r of matches.slice(0,limit)){
    const {uid}=r,user=accounts.get(uid),who=user?.email||uid;
    const row=add(rows,'article','','row'),info=add(row,'div',''),actions=add(row,'div','','actions');
    add(info,'strong',r.name||who);add(info,'small',r.name?who+' · '+uid:uid);
    const action=(label,key,value,revision=r.version)=>{
      const b=button(actions,label,()=>change(b,{action:key,uid,value,revision:revision??null},label+' for '+who+'?'));
    };
    if(view==='Accounts'){
      add(info,'p',[r.athlete?'Athlete':'',r.coach?r.role||'Coach':'',r.verified?'Verified':'Unverified',r.disabled?'Disabled':'Enabled',r.owner?'Owner':''].filter(Boolean).join(' · '));
      add(info,'small','Joined '+date(r.created)+' · Last sign-in '+date(r.last));
      if(!r.owner&&!r.deleting)action(r.disabled?'Enable sign-in':'Disable sign-in','disabled',!r.disabled);
      if(r.deleting)add(actions,'small','Deletion requested');
    }else if(view==='Teams'){
      add(info,'p',r.members+' athletes · '+r.staff+' staff · '+(r.active?'Active':'Staff paused'));
      action(r.active?'Pause staff access':'Restore staff access','staff',!r.active);
    }else if(view==='Support'){
      add(info,'small',r.category+' · '+date(r.at));add(info,'p',r.message);
      const reply=add(actions,'textarea','');reply.value=r.reply;reply.placeholder='Private reply';reply.maxLength=1200;
      reply.setAttribute('aria-label','Reply to '+who);
      const send=button(actions,r.reply?'Update reply':'Post reply',()=>{
        if(!reply.value.trim()){reply.focus();return;}
        change(send,{action:'reply',uid,value:reply.value,revision:r.version},'Post this reply in Settings for '+who+'?');
      });
    }else if(view==='Deletion'){
      add(info,'p',r.status+' · '+date(r.at));if(r.reviewed)add(info,'small','Reviewed '+date(r.reviewed));
      if(r.status==='pending'&&!r.reviewed)action('Mark reviewed','review',true);
      if(r.disabled)add(info,'small','Earliest finish '+date(r.disabled+3900000));
    }else if(view==='Beta'){
      add(info,'p',r.beta||'Not enrolled');
      if(r.disabled||r.deleting)continue;
      if(r.beta==='requested'){action('Approve','beta','approved',r.beta);action('Decline','beta','declined',r.beta);}
      else if(['invited','approved'].includes(r.beta))action('Revoke','beta','revoked',r.beta);
      else action('Invite','beta','invited',r.beta);
    }else add(info,'p',r.kind+' · '+r.area+' · '+date(r.at));
  }
  if(!matches.length)add(rows,'p','No matching records.');
  el('more').hidden=matches.length<=limit;
}
for(const link of document.querySelectorAll('.serviceLinks a')){
  link.target='_blank';link.rel='noopener noreferrer';
}
function prepareDirectory(){
  if(!data||data.truncated.length||!data.accounts.length||Date.now()>=validUntil)return;
  if(!confirm('Print all '+data.accounts.length+' account summaries, including email addresses? Save this private PDF only on a trusted device.'))return;
  const directory=el('directory');
  directory.replaceChildren();
  add(directory,'h1','CutIQ · Account directory');
  add(directory,'p','Private · '+data.accounts.length+' accounts · '+el('summary').textContent);
  const table=add(directory,'table',''),head=table.createTHead().insertRow();
  for(const label of ['Account','Profile','Access','Joined','Last sign-in'])add(head,'th',label);
  const body=table.createTBody();
  const day=ms=>ms?new Date(ms).toLocaleDateString():'—';
  for(const user of [...data.accounts].sort((a,b)=>(a.email||a.uid).localeCompare(b.email||b.uid))){
    const row=body.insertRow();
    const id=row.insertCell();
    add(id,'strong',user.email||'No email on file');
    add(id,'small',user.uid);
    const roles=[user.owner&&'Owner',user.athlete&&'Athlete',user.coach&&({assistantCoach:'Assistant coach',volunteerCoach:'Volunteer coach',headCoach:'Head coach'}[user.role]||'Coach')];
    row.insertCell().textContent=roles.filter(Boolean).join(', ')||'Unassigned';
    const state=row.insertCell();
    state.textContent=user.disabled?'Disabled':'Enabled';
    if(user.email)add(state,'small',user.verified?'Verified':'Unverified');
    row.insertCell().textContent=day(user.created);
    row.insertCell().textContent=day(user.last);
  }
  window.print();
}
el('exportProfiles').onclick=prepareDirectory;
window.addEventListener('afterprint',()=>el('directory').replaceChildren());
el('more').onclick=()=>{limit+=30;render();};
el('search').oninput=el('filter').onchange=()=>{limit=30;render();};
el('refresh').onclick=load;
el('exit').onclick=async()=>{generation++;clear();await signOut(auth);};
function authError(err){
  return ({
    'auth/too-many-requests':'Too many attempts. Wait before trying again.',
    'auth/network-request-failed':'Check your connection and retry.',
    'auth/web-storage-unsupported':'Allow browser storage for CutIQ and retry.',
    'auth/operation-not-allowed':'Check that email and password sign-in is enabled in Firebase.'
  })[err.code]||'Check your account details or use Forgot password.';
}
el('reset').onclick=async()=>{
  const email=el('email');
  if(!email.reportValidity())return;
  const id=generation;
  el('reset').disabled=true;
  try{
    await sendPasswordResetEmail(auth,email.value.trim());
    if(id===generation)el('status').textContent='If the account exists, check your inbox and spam for a password reset link.';
  }catch(err){
    if(id===generation)el('status').textContent=err.code==='auth/user-not-found'?'If the account exists, check your inbox and spam for a password reset link.':'Could not request a reset. Check your connection and retry later.';
  }finally{el('reset').disabled=false;}
};
let resendTimer;
function verificationError(err){
  const code=err?.code||'unknown';
  const reason={
    'auth/too-many-requests':'Firebase temporarily blocked requests. Wait before trying again.',
    'auth/quota-exceeded':'Firebase reached its email quota. Check project usage before retrying.',
    'auth/network-request-failed':'Check your connection before retrying.',
    'auth/user-token-expired':'Sign out and sign in again.',
    'auth/requires-recent-login':'Sign out and sign in again.',
    'auth/invalid-email':'Check the email shown above and sign in with the correct account.'
  }[code]||'Check Firebase Authentication settings and retry.';
  return reason+' ('+code+')';
}
el('verify').onclick=async()=>{
  const user=auth.currentUser,id=generation;
  if(!user||user.emailVerified||el('verify').disabled)return;
  el('verify').disabled=el('checkEmail').disabled=true;
  el('status').textContent='Requesting a verification email…';
  try{
    await sendEmailVerification(user);
    if(id!==generation)return;
    el('status').textContent='Firebase accepted the request for '+user.email+' at '+new Date().toISOString()+'. Check your inbox and spam. Open the newest link, then check verification status here.';
    el('verify').textContent='Resend available in 60 seconds';
    resendTimer=setTimeout(()=>{
      if(id!==generation)return;
      el('verify').disabled=false;
      el('verify').textContent='Resend verification email';
    },60000);
  }catch(err){
    if(id!==generation)return;
    el('verify').disabled=false;
    el('status').textContent='Could not confirm the email request. '+verificationError(err);
  }finally{if(id===generation)el('checkEmail').disabled=false;}
};
el('checkEmail').onclick=async()=>{
  const user=auth.currentUser,id=generation;
  if(!user)return;
  el('checkEmail').disabled=true;
  el('status').textContent='Checking verification…';
  try{
    await user.reload();
    if(id!==generation)return;
    if(!user.emailVerified){
      el('status').textContent='This address is still unverified. Open the latest link for '+user.email+' and check again.';
      return;
    }
    await user.getIdToken(true);
    if(id===generation)location.reload();
  }catch(err){
    if(id===generation)el('status').textContent='Could not refresh verification. '+verificationError(err);
  }finally{if(id===generation)el('checkEmail').disabled=false;}
};
el('login').onsubmit=async event=>{
  event.preventDefault();el('signInBtn').disabled=true;
  try{
    await setPersistence(auth,browserSessionPersistence);
    await signInWithEmailAndPassword(auth,el('email').value.trim(),el('password').value);
  }catch(err){el('status').textContent='Sign-in failed. '+authError(err);}
  finally{el('password').value='';el('signInBtn').disabled=false;}
};
onAuthStateChanged(auth,async user=>{
  const id=++generation;clearTimeout(expiry);clear();el('login').hidden=!!user;el('exit').hidden=!user;
  el('status').textContent='';
  el('identity').hidden=!user;
  el('identity').textContent=user?'Signed in as '+user.email:'';
  clearTimeout(resendTimer);
  el('verify').textContent='Send verification email';
  el('verify').hidden=el('checkEmail').hidden=true;
  el('verify').disabled=el('checkEmail').disabled=false;
  if(!user)return;
  if(user.emailVerified===false){
    el('status').textContent='Request a verification email below or check your status if you already opened the link.';
    el('verify').hidden=el('checkEmail').hidden=false;return;
  }
  el('status').textContent='Checking owner access…';
  try{
    const token=await user.getIdTokenResult(true);
    if(id!==generation)return;
    validUntil=Date.parse(token.authTime)+3600000;
    const remaining=validUntil-Date.now();
    const expire=()=>{generation++;clear();el('status').textContent='Session expired. Sign out and sign in again.';};
    if(!(remaining>0)){expire();return;}
    expiry=setTimeout(expire,remaining);
    await load();
  }catch(err){if(id===generation)error(err);}
});
window.addEventListener('pagehide',()=>{clearTimeout(expiry);generation++;clear();});
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload();});
