const CACHE='noa-wellness-safety-2026-12-15-1';
const ASSETS=['./','./index.html','./app.js','./safety.js','./improvements.js','./improvements.css','./manifest.json','./icon.svg','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{try{await c.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})));}catch(err){await caches.delete(CACHE);throw err;}})));
self.addEventListener('message',e=>{if(e.data?.type==='ACTIVATE_UPDATE')self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();const keys=await caches.keys();await Promise.all(keys.filter(k=>k!==CACHE&&(k.startsWith('noa-wellness-')||/^noa-v\d+$/.test(k))).map(k=>caches.delete(k)));})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);
 if(u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{const c=await caches.open(CACHE),cached=await c.match(e.request,{ignoreSearch:true});if(cached)return cached;try{return await fetch(e.request);}catch{if(e.request.mode==='navigate')return(await c.match('./index.html'))||Response.error();return Response.error();}})());
});