const { test } = require('node:test');
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { uploadBytes, getMetadata, ref, deleteObject } = require('firebase/storage');
const { setDoc, deleteDoc, doc } = require('firebase/firestore');
const fs = require('node:fs');

test('video upload belongs to athlete and coach reads require live membership and share',async()=>{
  const env=await initializeTestEnvironment({
    projectId:'demo-cutiq-team-rules',
    storage:{host:'127.0.0.1',port:9199,rules:fs.readFileSync('storage.rules','utf8')},
    firestore:{host:'127.0.0.1',port:8080,rules:fs.readFileSync('firestore.rules','utf8')}
  });
  try {
    const video=uid=>ref(env.authenticatedContext(uid).storage(),'matchVideos/player/match1');
    const file=new Uint8Array([1,2,3]), metadata={contentType:'video/mp4'};
    await assertFails(uploadBytes(video('coach'),file,metadata));
    await assertFails(uploadBytes(video('player'),file,{contentType:'application/pdf'}));
    await assertSucceeds(uploadBytes(video('player'),file,metadata));
    await assertFails(getMetadata(video('coach')));
    await env.withSecurityRulesDisabled(async context=>{
      const db=context.firestore();
      await setDoc(doc(db,'teamMemberships/coach_player'),{status:'approved'});
      await assertFails(getMetadata(video('coach')));
      const share=doc(db,'videoShares/coach/athletes/player/videos/match1');
      await setDoc(share,{event:'Dual'});
      await assertSucceeds(getMetadata(video('coach')));
      await deleteDoc(share);
      await assertFails(getMetadata(video('coach')));
    });
    await assertFails(deleteObject(video('coach')));
    await assertSucceeds(deleteObject(video('player')));
  } finally { await env.cleanup(); }
});
