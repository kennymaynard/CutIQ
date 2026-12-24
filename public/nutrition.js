// Recipe metadata and calculations are independent of Firebase and the view.
const Nutrition = (() => {
  const occasions = ['Before school','Packable lunch','Pre-practice','Post-practice','Tournament day','Between matches','Post-weigh-in','Hotel & travel','No cook','Budget'];
  const aliases = {
    milk:/milk|dairy|whey|yogurt|cheese|cream|butter(?!nut)|parmesan|cheddar|mozzarella|casein/,
    egg:/egg|mayo|caesar/, peanut:/peanut/, 'tree nut':/almond|walnut|cashew|pecan|pistachio|hazelnut|macadamia|brazil nut|pine nut|mixed nuts/,
    fish:/tuna|salmon|fish|tilapia|anchovy|caesar/, shellfish:/shrimp|scallop|crab|lobster|clam|prawn|mussel|oyster/,
    wheat:/wheat|bread|wrap|tortilla|buns?|roll|pasta|noodle|cracker|flour|bagel|pretzel|pita|toast|pizza|soy sauce|muffin|macaroni/,
    soy:/soy|tofu|edamame|teriyaki|tempeh|miso/, sesame:/sesame|tahini|benne/
  };
  aliases.treenut=aliases['tree nut'];
  aliases.soya=aliases.soy;
  aliases.soybean=aliases.soy;
  aliases.dairy=aliases.milk;
  aliases.gluten=aliases.wheat;
  aliases.nut=/nut|almond|cashew|pecan|pistachio/;
  const words=s=>String(s||'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
  const hay=m=>[m.name,m.ingredients,...Object.keys(m.portions||{})].join(' ').toLowerCase();
  function conflict(m,p) {
    const text=hay(m);
    return words(p.allergies).some(x=>{
      const key=x.replace(/-/g,' ').replace(/s$/,'');
      return text.includes(x)||(key.length>2&&text.includes(key))|| (Object.hasOwn(aliases,key)&&aliases[key].test(text));
    });
  }
  function meta(m) {
    const n=m.name.toLowerCase(), text=n+' '+(m.instructions||'').toLowerCase();
    const method=m.tool||(/greek yogurt|mixed nuts|apple w|jerky|cottage cheese|cheese & crackers|protein bar|turkey & avocado wrap|^tuna salad$/.test(n)?'No cook':
      /hash browns|eggs & toast|avocado toast|bacon & eggs|chicken thighs/.test(n)?'Stovetop':/air.fry/.test(text)?'Air fryer':/slow.cook/.test(text)?'Slow cooker':
      /smoked/.test(n)?'Smoker':/grill/.test(text)?'Grill':/bake|roast|pizza|meatloaf|muffin/.test(text)?'Oven':
      /smoothie|shake|blend/.test(text)?'Blender':/toast|bagel/.test(text)?'Toaster':
      /mix|assemble|pack|layer|wrap|tuna salad|greek yogurt|mixed nuts|apple w|jerky|cottage cheese|cheese & crackers|protein bar/.test(text)&&
      !/cook |heat |simmer|boil|fry|sauté|scramble|sear/.test(text)?'No cook':'Stovetop');
    const minutes=m.minutes||({'Air fryer':25,'Slow cooker':360,Smoker:180,Grill:30,Oven:45,Blender:8,Toaster:10,'No cook':5,Stovetop:25}[method]);
    const portable=/wrap|sandwich|burrito|pretzel|bar\b|apple|nuts|crackers|jerky|roll-up|bagel|bites/.test(n);
    const snack=/banana|oat|toast|fruit|pretzel|yogurt|apple|bagel|smoothie|granola/.test(n);
    const tags=[/egg|toast|oat|pancake|breakfast|granola|yogurt|smoothie/.test(n),portable||/salad/.test(n),snack,
      /chicken|turkey|salmon|beef|steak|milk|yogurt|tuna/.test(n),portable||snack,portable&&snack,
      /rice|bagel|milk|banana|smoothie|sandwich|yogurt/.test(n),portable||method==='No cook',method==='No cook',
      /egg|oat|bean|banana|tuna|potato|rice|pasta|apple/.test(n)&&!/steak|shrimp|salmon|rib|scallop/.test(n)];
    return {method,minutes,tags:occasions.filter((_,i)=>tags[i])};
  }
  function allowed(m,p) {
    const {method,minutes}=meta(m);
    return !conflict(m,p)&&(!p.time||minutes<=p.time)&&(!p.tool||method===p.tool||method==='No cook');
  }
  function prioritize(pool,p,day,favorites) {
    const practice=p.practice?.includes(day);
    const score=m=>{
      const {tags}=meta(m);
      return (words(p.likes).some(x=>hay(m).includes(x))?2:0)+(favorites.includes(m.name)?2:0)
        +(practice&&(tags.includes('Post-practice')||tags.includes('Pre-practice'))?1:0)
        +(p.budget&&tags.includes('Budget')?1:0);
    };
    return pool.flatMap(m=>Array(1+score(m)).fill(m));
  }
  function vary(plan,slots,poolFor,limit) {
    if(!limit)return 0;
    const counts=new Map();
    const count=m=>counts.get(m.name)||0;
    const use=m=>counts.set(m.name,count(m)+1);
    for(const day of Object.values(plan))for(const m of Object.values(day))if(m?.locked)use(m);
    let misses=0;
    for(const [day,meals] of Object.entries(plan))for(const slot of slots){
      const m=meals[slot];
      if(!m||m.locked)continue;
      if(count(m)>=limit){
        const choices=poolFor(slot,day).filter(x=>count(x)<limit);
        if(choices.length){
          choices.sort((a,b)=>Math.abs(a.cals-m.cals)-Math.abs(b.cals-m.cals));
          meals[slot]={...choices[0],locked:false};
        }else misses++;
      }
      use(meals[slot]);
    }
    return misses;
  }
  function totals(entries) {
    return ['energyKcal','protein','carbs','fat'].map(k=>{
      const values=entries.map(x=>x.nutrients?.[k]);
      return values.every(Number.isFinite)?Math.round(values.reduce((a,b)=>a+b,0)):null;
    });
  }
  function scale(raw,factor){
    return String(raw).replace(/^(?:(?:(\d+) )?(\d+)\/(\d+)|(\d+(?:\.\d+)?))\b/,(_,whole,num,den,n)=>
      String(+(factor*(n?+n:Number(whole||0)+num/den)).toFixed(3)));
  }
  function expand(db,ideas){
    const add=(category,name,minutes,tool,macros,portions,instructions)=>{
      const base=ideas.find(x=>x.name===name);
      const [cals,protein,carbs,fat]=macros;
      db[category].push({name,minutes,tool,cals,protein,carbs,fat,portions:portions||base.portions,instructions:instructions||base.instructions});
    };
    add('breakfasts','Breakfast burrito',12,'Stovetop',[420,23,47,15]);
    add('breakfasts','Blueberry overnight oats',5,'No cook',[340,19,52,7]);
    add('lunches','Buffalo chicken wrap',8,'No cook',[365,40,32,9]);
    add('lunches','Pulled BBQ chicken sandwich',12,'Stovetop',[390,39,44,7]);
    add('lunches','Chicken quesadilla',12,'Stovetop',[445,44,33,15],{'cooked chicken':'4 oz',tortilla:'1',cheddar:'1 oz',salsa:'2 tbsp'},'Fold chicken and cheese into a tortilla. Toast on both sides until heated through and serve with salsa.');
    add('dinners','Chicken salad pita',5,'No cook',[405,42,40,9],{'cooked chicken':'4 oz',pita:'1',lettuce:'1 cup',tomato:'0.5 medium','Greek yogurt':'2 tbsp'},'Toss chilled cooked chicken with yogurt. Fill the pita with chicken, lettuce and tomato.');
    add('dinners','Tuna chickpea salad',5,'No cook',[365,37,27,11]);
    add('dinners','Steak and rice bowl',20,'Stovetop',[470,39,53,12],{'cooked steak':'4 oz','cooked rice':'1 cup',broccoli:'1 cup'},'Steam broccoli and serve with hot rice and sliced cooked steak.');
    add('dinners','Chicken Alfredo pasta',30,'Stovetop',[565,49,70,10]);
    add('dinners','Homemade pita pizza',15,'Oven',[390,22,43,14],{pita:'1',marinara:'0.25 cup',mozzarella:'2 oz'},'Spread marinara on pita, add mozzarella and bake at 400°F until bubbling.');
    add('dinners','Smash burger',15,'Stovetop',[460,33,30,23],{'ground beef':'4 oz',bun:'1',cheddar:'1 oz',lettuce:'1 leaf'},'Press beef flat on a hot skillet. Flip and cook to 160°F. Melt cheese over the patty and assemble on the bun with lettuce.');
    add('dinners','Loaded baked potato',60,'Oven',[415,31,53,9],{potato:'1 large','cooked chicken':'2 oz',cheddar:'0.5 oz','Greek yogurt':'2 tbsp'},'Pierce and bake potato at 425°F until tender. Split and top with hot cooked chicken, cheddar and yogurt.');
    add('snacks','Fruit and pretzels',3,'No cook',[205,3,48,1]);
    add('snacks','Strawberry banana smoothie',5,'Blender',[275,10,51,5]);
    add('snacks','Fruit and yogurt parfait',5,'No cook',[390,26,53,8]);
  }
  return {occasions,words,hay,conflict,meta,allowed,prioritize,vary,totals,scale,expand};
})();
if(typeof module!=='undefined')module.exports=Nutrition;
