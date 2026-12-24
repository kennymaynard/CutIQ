// Exercise the shipped handlers against local Firebase Auth. No real messages or production accounts.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {initializeApp,deleteApp}=require('firebase/app');
const {getAuth,connectAuthEmulator,createUserWithEmailAndPassword,sendEmailVerification,
  sendPasswordResetEmail,applyActionCode,verifyPasswordResetCode}=require('firebase/auth');
const host=process.env.FIREBASE_AUTH_EMULATOR_HOST;
assert.match(host||'',/^(localhost|127\.0\.0\.1):\d+$/);
const projectId='demo-cutiq-team-rules',base='http://'+host;
const html=fs.readFileSync('public/index.html','utf8'),owner=fs.readFileSync('public/owner.js','utf8');
function section(src,a,b){
  const i=src.indexOf(a),j=src.indexOf(b,i+1);
  assert(i>=0&&j>i,a);
  return src.slice(i,j);
}
function handlers(auth,email,role,search){
  const nodes={};
  const e=id=>nodes[id]??={value:'',checkValidity:()=>true,reportValidity:()=>true,tagName:'BUTTON'};
  for(const [key,value] of Object.entries({signupAccountType:role,signupDOB:'1990-05-12',signupEmail:email,
    signupPassword:'local-only-test',signupPasswordConfirm:'local-only-test',authEmail:email,email}))e(key).value=value;
  e('agreeTerms').checked=true;
  const context={auth,e,el:e,URLSearchParams,location:{search,reload(){}},db:{},doc(){},serverTimestamp(){},
    writeBatch:()=>({set(){},async commit(){}}),createUserWithEmailAndPassword,sendEmailVerification,
    sendPasswordResetEmail,generation:0,setTimeout:()=>0,alert:message=>{context.warning=message}};
  vm.runInNewContext([
    section(html,'function mailFailure(', 'try { const saved = localStorage'),
    section(html,"e('forgotPasswordBtn').onclick","e('authPassword').addEventListener"),
    section(html,'function accountAction(', "accountAction('clearDevice'"),
    section(owner,"el('reset').onclick","el('checkEmail').onclick")
  ].join('\n'),context);
  return {e,context};
}
async function codes(email){
  const result=await fetch(base+'/emulator/v1/projects/'+projectId+'/oobCodes');
  assert(result.ok);
  return (await result.json()).oobCodes.filter(c=>c.email===email);
}
for(const domain of ['yahoo.com','icloud.com']){
  for(const [role,search] of [['athlete',''],['coach',''],['coach','?coachInvite=example']]){
    test(domain+' '+role+' '+(search?'invite':'standard')+' verification and reset',async()=>{
      const email='cut_test.07_'+role+(search?'invite':'')+'@'+domain;
      const app=initializeApp({projectId,apiKey:'fake-key'},email);
      try{
        const auth=getAuth(app);
        connectAuthEmulator(auth,base,{disableWarnings:true});
        const {e,context}=handlers(auth,email,role,search);
        await e('signUpBtn').onclick();
        assert.equal(auth.currentUser?.email,email,e('signupStatus').textContent);
        assert.equal(context.warning,undefined);
        const initial=await codes(email);
        assert.deepEqual(initial.map(c=>c.requestType),['VERIFY_EMAIL']);
        for(const [button,type] of [['resendVerification','VERIFY_EMAIL'],['verify','VERIFY_EMAIL'],
          ['resetAccountPassword','PASSWORD_RESET'],['forgotPasswordBtn','PASSWORD_RESET'],['reset','PASSWORD_RESET']]){
          const before=await codes(email);
          await e(button).onclick({preventDefault(){}});
          const fresh=(await codes(email)).filter(c=>!before.some(prev=>prev.oobCode===c.oobCode));
          assert.deepEqual(fresh.map(c=>c.requestType),[type],button);
          if(type==='PASSWORD_RESET')assert.equal(await verifyPasswordResetCode(auth,fresh[0].oobCode),email);
        }
        const latest=(await codes(email)).filter(c=>c.requestType==='VERIFY_EMAIL').at(-1);
        await applyActionCode(auth,latest.oobCode);
        await auth.currentUser.reload();
        assert.equal(auth.currentUser.emailVerified,true);
      }finally{await deleteApp(app);}
    });
  }
}

test('mail failure preserves the new account and shows retry guidance',async()=>{
  const user={uid:'demo',email:'test@example.invalid'},auth={currentUser:user};
  const {context,e}=handlers(auth,user.email,'athlete','');
  context.createUserWithEmailAndPassword=async()=>({user});
  context.sendEmailVerification=async()=>{throw Object.assign(new Error(),{code:'auth/too-many-requests'});};
  let reloaded=false;
  context.location.reload=()=>{reloaded=true;};
  await e('signUpBtn').onclick();
  assert.equal(reloaded,true);
  assert.match(context.warning,/Account created.*limited requests/);
  assert.equal(auth.currentUser,user);
  await e('resendVerification').onclick({preventDefault(){}});
  assert.match(e('securityResult').textContent,/limited requests/);
  assert.equal(e('resendVerification').disabled,false);
});
