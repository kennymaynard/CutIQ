const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

let workerPromise;
const worker = () => workerPromise ||= import('data:text/javascript;base64,' + Buffer.from(fs.readFileSync(path.join(__dirname, '../food-api/worker.js'))).toString('base64')).then(m => m.default);
const originalFetch = global.fetch;
after(() => { global.fetch = originalFetch; });
const env = { USDA_API_KEY: 'server-only-test-key', FOOD_RATE_LIMIT: { limit: async () => ({ success: true }) } };
const request = url => new Request('https://worker.example' + url, { headers: { Origin: 'https://cutiq-a8494.web.app' } });

const offProduct = { code: '012345678901', product_name: 'Yogurt', brands: 'Demo', serving_size: '150 g', serving_quantity: 150, nutriments: { 'energy-kcal_100g': 70, proteins_100g: 5, carbohydrates_100g: 7, fat_100g: 2 } };
const usdaProduct = { fdcId: 123, description: 'Oats', servingSize: 40, servingSizeUnit: 'g', foodNutrients: [{ nutrientId: 1008, unitName: 'KCAL', value: 380 }, { nutrientId: 1003, unitName: 'G', value: 13 }] };

test('barcode lookup normalizes Open Food Facts per-100g data and source', async () => {
  global.fetch = async url => {
    assert.match(String(url), /world\.openfoodfacts\.org\/api\/v2\/product\/012345678901/);
    return Response.json({ status: 1, product: offProduct });
  };
  const response = await (await worker()).fetch(request('/barcode?code=012345678901'), env);
  assert.equal(response.status, 200);
  const { food } = await response.json();
  assert.equal(food.source, 'Open Food Facts');
  assert.equal(food.servingGrams, 150);
  assert.equal(food.nutrients.energyKcal, 70);
  assert.equal(food.nutrients.protein, 5);
  assert.equal(food.basis, 'per 100 g');
});

test('barcode input validation and missing products are explicit', async () => {
  global.fetch = async () => Response.json({ status: 0 });
  const app = await worker();
  assert.equal((await app.fetch(request('/barcode?code=123'), env)).status, 400);
  assert.equal((await app.fetch(request('/barcode?code=12345678'), env)).status, 404);
});

test('food search merges sources, preserves missing nutrients, and never returns USDA key', async () => {
  global.fetch = async url => String(url).includes('openfoodfacts.org')
    ? Response.json({ products: [offProduct] })
    : Response.json({ foods: [usdaProduct] });
  const response = await (await worker()).fetch(request('/foods?q=oats'), env);
  assert.equal(response.status, 200);
  const text = await response.text();
  assert.ok(!text.includes(env.USDA_API_KEY));
  const result = JSON.parse(text);
  assert.equal(result.foods.length, 2);
  const food = result.foods.find(item => item.source === 'USDA FoodData Central');
  assert.equal(food.nutrients.energyKcal, 380);
  assert.equal(food.nutrients.protein, 13);
  assert.equal(food.nutrients.carbs, null);
  assert.equal(food.servingGrams, 40);
});

test('food search reports partial source outages without hiding available food', async () => {
  global.fetch = async url => {
    if (String(url).includes('openfoodfacts.org')) throw Error('unavailable');
    return Response.json({ foods: [usdaProduct] });
  };
  const result = await (await (await worker()).fetch(request('/foods?q=oats'), env)).json();
  assert.equal(result.foods.length, 1);
  assert.match(result.warnings.join(' '), /Open Food Facts unavailable/);
});

test('rate limits and untrusted origins are enforced', async () => {
  const app = await worker();
  const limited = { ...env, FOOD_RATE_LIMIT: { limit: async () => ({ success: false }) } };
  assert.equal((await app.fetch(request('/foods?q=oats'), limited)).status, 429);
  const untrusted = new Request('https://worker.example/foods?q=oats', { headers: { Origin: 'https://evil.example' } });
  assert.equal((await app.fetch(untrusted, env)).status, 403);
});

const scoutRequest = (overrides = {}) => new Request('https://worker.example/scout', {
  method: 'POST',
  headers: { Origin: 'https://cutiq-a8494.web.app', Authorization: 'Bearer test-token', 'Content-Type': 'video/mp4', 'X-Singlet': 'red', 'X-Video-Consent': 'confirmed', 'X-Team-Id': 'head', ...(overrides.headers || {}) },
  body: overrides.body || new Uint8Array([0, 0, 0, 1])
});

test('scouting sends consented video to Gemini and returns bounded unverified observations', async () => {
  let prompt;
  global.fetch = async (url, options) => {
    url = String(url);
    if (url.includes('identitytoolkit')) return Response.json({ users: [{ localId: 'head' }] });
    if (url.includes('/documents/coaches/')) return Response.json({ fields: {} });
    if (url.includes('generativelanguage')) {
      assert.equal(options.headers['x-goog-api-key'], 'gemini-server-secret');
      prompt = JSON.parse(options.body).contents[0].parts[0].text;
      return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({ offense: 'Possible single leg', observations: [{ timestamp: '0:12', category: 'neutral', observation: 'Possible entry', uncertainty: 'View obscured' }] }) }] } }] });
    }
    throw Error('Unexpected request');
  };
  const response = await (await worker()).fetch(scoutRequest(), { ...env, GEMINI_API_KEY: 'gemini-server-secret', FIREBASE_WEB_API_KEY: 'firebase-web-key' });
  assert.equal(response.status, 200);
  const text = await response.text();
  assert.ok(!text.includes('gemini-server-secret'));
  const data = JSON.parse(text);
  assert.match(data.disclaimer, /Unverified/);
  assert.equal(data.report.observations[0].timestamp, '0:12');
  assert.match(prompt, /unverified AI interpretation/i);
});

test('scouting rejects unconsented, oversized, and unauthorized video', async () => {
  let geminiCalled = false;
  global.fetch = async url => {
    url = String(url);
    if (url.includes('identitytoolkit')) return Response.json({ users: [{ localId: 'head' }] });
    if (url.includes('/documents/coaches/')) return Response.json({ fields: {} });
    if (url.includes('generativelanguage')) { geminiCalled = true; return Response.json({}); }
    throw Error('Unexpected request');
  };
  const app = await worker(), cfg = { ...env, GEMINI_API_KEY: 'secret' };
  assert.equal((await app.fetch(scoutRequest({ headers: { 'X-Video-Consent': '' } }), cfg)).status, 400);
  assert.equal((await app.fetch(scoutRequest({ headers: { 'Content-Length': '12000001' } }), cfg)).status, 413);
  assert.equal((await app.fetch(scoutRequest({ headers: { 'Content-Type': 'application/pdf' } }), cfg)).status, 400);
  assert.equal(geminiCalled, false);
  global.fetch = async url => String(url).includes('identitytoolkit') ? Response.json({ users: [{ localId: 'volunteer' }] }) : Response.json({ fields: { role: { stringValue: 'volunteerCoach' }, teamId: { stringValue: 'head' } } });
  assert.equal((await app.fetch(scoutRequest(), cfg)).status, 403);
});

test('assistant scouting requires current team access and active team', async () => {
  global.fetch = async url => {
    url = String(url);
    if (url.includes('identitytoolkit')) return Response.json({ users: [{ localId: 'assistant' }] });
    if (url.includes('/documents/coachAccess/')) return Response.json({ fields: { role: { stringValue: 'assistantCoach' }, teamId: { stringValue: 'head' } } });
    if (url.includes('/documents/coachingTeams/')) return Response.json({ fields: { active: { booleanValue: false } } });
    throw Error('Gemini must not be called for inactive teams');
  };
  const response = await (await worker()).fetch(scoutRequest(), { ...env, GEMINI_API_KEY: 'secret' });
  assert.equal(response.status, 403);
});

test('resumable uploads enforce the 500 MB limit, chunk boundaries and cleanup',async()=>{
  let deleted=false,uploaded=0;
  global.fetch=async(url,options)=>{
    url=String(url);
    if(url.includes('identitytoolkit'))return Response.json({users:[{localId:'head'}]});
    if(url.includes('/documents/coaches/'))return Response.json({fields:{}});
    if(url.includes('/upload/v1beta/files'))return new Response(null,{headers:{'X-Goog-Upload-URL':'https://generativelanguage.googleapis.com/transfer'}});
    if(url.endsWith('/transfer')){
      uploaded+=options.body.length;
      return Response.json({file:{name:'files/tmp1'}});
    }
    if(url.endsWith('/files/tmp1')&&options.method==='DELETE'){deleted=true;return new Response(null);}
    throw Error('Unexpected call');
  };
  const app=await worker(),cfg={...env,GEMINI_API_KEY:'test'};
  const send=(mode,headers,body)=>app.fetch(scoutRequest({headers:{'X-Upload-Mode':mode,...headers},body}),cfg);
  assert.equal((await send('start',{'X-Video-Size':'500000001'})).status,413);
  assert.equal((await send('start',{'X-Video-Size':'500000000'})).status,200);
  const start=await send('start',{'X-Video-Size':'8388612'});
  const session=(await start.json()).session;
  const headers={'X-Upload-Session':session,'X-Upload-Offset':'0'};
  assert.equal((await send('chunk',headers,new Uint8Array(1024))).status,400);
  const chunk=await send('chunk',headers,new Uint8Array(8388608));
  assert.equal((await chunk.json()).offset,8388608);
  const last=await send('chunk',{...headers,'X-Upload-Offset':'8388608'},new Uint8Array(4));
  const final=(await last.json()).session;
  assert.equal(uploaded,8388612);
  assert.equal((await send('cleanup',{'X-Upload-Session':final})).status,200);
  assert.ok(deleted);
});
