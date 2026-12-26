// Each issue carries its own cover, UI, contents and five long reads.
// No install-time downloads of the full library, animations or preview packs.
const home = self.registration.scope;
const latest = 'carnet-app-reader-20261226.4';
const assets = 'carnet-static-20261226.3';
const index = new URL('./',home).href;
async function stage(){
 const store = await caches.open(latest);
 // Reuse the HTML already loaded by this client when the browser caches it.
 try{
  const pages = await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const recent = pages.map(x=>new URL(x.url)).find(u=>u.pathname===new URL('read.html',home).pathname);
  const r=await fetch(recent?recent.href.split('#')[0]:new URL('read.html',home).href,{cache:'force-cache'});
  if(r.ok&&!r.redirected&&r.type==='basic'&&(await r.clone().text()).includes('data-picture'))await store.put(index,r)
 }catch{}
 await self.skipWaiting()
}
self.addEventListener('install',e=>e.waitUntil(stage()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 const keys=await caches.keys();
 const ready=await (await caches.open(latest)).match(index);
 if(ready)await Promise.all(keys.filter(k=>k!==latest&&k.startsWith('carnet-app-')).map(k=>caches.delete(k)));
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||!u.href.startsWith(home)||req.headers.has('range'))return;
 const rel=u.pathname.slice(new URL(home).pathname.length);
 const nav=req.mode==='navigate'&&(rel===''||rel==='index.html'||rel==='read.html');
 if(!nav&&(u.search||!(/^(?:pack|features|images|lite|works|motion|plates|artwork)\/[\w.-]+$/.test(rel)||/^(?:icon-(192|512)\.png|monogram\.svg|app\.webmanifest)$/.test(rel))))return;
 const operation=(async()=>{
  const c=await caches.open(nav?latest:assets);
  const key=nav?index:req;
  const hit=await c.match(key);
  if(hit&&!nav)return {result:hit};
  const network=fetch(req);
  const saving=network.then(r=>{
   const html=r.headers.get('content-type')?.includes('text/html');
   if(r.ok&&r.type==='basic'&&!r.redirected&&(nav?html:!html))return c.put(key,r.clone());
  }).catch(()=>{});
  // Stream uncached responses immediately; cache writing never blocks display.
  return {result:hit||network,saving};
 })();
 e.respondWith(operation.then(x=>x.result));
 e.waitUntil(operation.then(x=>x.saving).catch(()=>{}))
});
