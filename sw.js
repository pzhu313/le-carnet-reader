const key="carnet-app-8b3d57b957eb",shell=["./","./app.js","./app.webmanifest","./content.js","./features/05-009-cover.png","./icon-192.png","./icon-512.png","./images/italic.woff2","./images/roman.woff2","./minis.js","./monogram.svg","./style.css"];
const base=self.registration.scope;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(key);
 await cache.addAll(shell.map(name=>new Request(new URL(name,base),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith('carnet-app-')&&k!==key).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.search||!u.href.startsWith(base))return;
 const path=u.href.slice(base.length);
 if(!shell.includes('./'+path)&&! /^(features|images|works)\/[a-zA-Z0-9_.-]+$/.test(path))return;
 e.respondWith((async()=>{
  const cache=await caches.open(key),hit=await cache.match(req);
  if(hit)return hit;
  const result=await fetch(req);
  if(result.ok&&result.type==='basic'&&!result.redirected)try{await cache.put(req,result.clone())}catch{}
  return result
 })())
});
