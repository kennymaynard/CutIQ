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
