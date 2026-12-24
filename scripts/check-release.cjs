// Read-only check. Run from a checkout of the release being verified.
const fs=require('node:fs');
const path=require('node:path');
const host='https://cutiq-a8494.web.app';
const worker='https://cutiq-food-api.kennymaynard-07.workers.dev';
async function get(url){
  const res=await fetch(url,{signal:AbortSignal.timeout(20000),headers:{Origin:host}});
  if(!res.ok)throw Error('HTTP '+res.status);
  return res;
}
async function check(name,run){
  try{await run();console.log('OK',name);}
  catch(err){process.exitCode=1;console.error('FAILED',name,err.message);}
}
const assets=['index.html','owner.html','owner.js','privacy.html','terms.html','cutiq-ui.js','cutiq-ui.css','nutrition.js','vendor/upc.js','meals.webp'];
async function verify(){
  for(const file of assets)await check(file,async()=>{
    const body=Buffer.from(await (await get(host+'/'+(file==='index.html'?'':file))).arrayBuffer());
    if(!body.equals(fs.readFileSync(path.join(__dirname,'../public',file))))throw Error('Served file differs from this checkout.');
  });
  await check('food service',async()=>{
    const res=await get(worker+'/health');
    const status=await res.json();
    if(!status.configured||status.service!=='cutiq-food-api')throw Error('Unexpected health response');
  });
  await check('barcode service',async()=>{
    const res=await get(worker+'/barcode?code=049000028911');
    const {food}=await res.json();
    if(!food?.description||!food?.nutrients)throw Error('Product lookup unavailable');
  });
}
verify();
