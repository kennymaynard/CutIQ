const origins=new Set(['https://cutiq-a8494.web.app','https://cutiq-a8494.firebaseapp.com']);
export default {async fetch(request,env){
 const url=new URL(request.url),origin=request.headers.get('Origin');
 const headers={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'};
 if(origins.has(origin))headers['Access-Control-Allow-Origin']=origin;
 const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
 if(origin&&!origins.has(origin))return reply({error:'Origin not allowed'},403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'GET, OPTIONS'}});
 if(request.method!=='GET')return reply({error:'Method not allowed'},405);
 if(url.pathname==='/health')return reply({service:'cutiq-food-api',configured:Boolean(env.USDA_API_KEY||env.usda_api_api)});
 if(url.pathname!=='/search')return reply({error:'Not found'},404);
 const q=(url.searchParams.get('q')||'').trim();
 if(q.length<2||q.length>100)return reply({error:'Enter 2–100 characters'},400);
 const key=env.USDA_API_KEY||env.usda_api_api;if(!key)return reply({error:'Nutrition service not configured'},503);
 try{
 const limit=await env.FOOD_RATE_LIMIT.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'});if(!limit.success)return reply({error:'Try again shortly'},429);
 const upstream=new URL('https://api.nal.usda.gov/fdc/v1/foods/search');upstream.searchParams.set('api_key',key);upstream.searchParams.set('query',q);upstream.searchParams.set('pageSize','15');
 const response=await fetch(upstream,{signal:AbortSignal.timeout(10000)});if(!response.ok)return reply({error:'USDA service unavailable'},502);
 const data=await response.json();return reply({source:'USDA FoodData Central',foods:(data.foods||[]).map(f=>({fdcId:f.fdcId,description:f.description,dataType:f.dataType,brandOwner:f.brandOwner,servingSize:f.servingSize,servingSizeUnit:f.servingSizeUnit,nutrients:f.foodNutrients||[]}))});
 }catch{return reply({error:'Nutrition lookup unavailable'},502);}
}};
// Dedicated API deployment revision 2.
