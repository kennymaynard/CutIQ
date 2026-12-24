'use strict';
const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {defineString}=require('firebase-functions/params');
const {initializeApp}=require('firebase-admin/app');
const {getAuth}=require('firebase-admin/auth');
const {getFirestore,FieldValue}=require('firebase-admin/firestore');
const owner=defineString('CUTIQ_OWNER_UID',{description:'Your verified Firebase Authentication UID for the CutIQ owner console'});
const app=initializeApp();
const {dispatch}=require('./service.cjs');

exports.ownerConsole=onCall({
  region:'us-central1',maxInstances:2,timeoutSeconds:60,
  cors:['https://cutiq-a8494.web.app','https://cutiq-a8494.firebaseapp.com']
},async request=>{
  try{
    return await dispatch(request,{owner:owner.value(),auth:getAuth(app),db:getFirestore(app),stamp:()=>FieldValue.serverTimestamp()});
  }catch(err){
    if(err instanceof HttpsError)throw err;
    console.error('Owner operation failed',String(err.code||'internal').slice(0,60));
    throw new HttpsError('internal','The operation could not be confirmed. Refresh the dashboard before retrying.');
  }
});
