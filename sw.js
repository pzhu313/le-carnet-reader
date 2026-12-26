// Verify the new issue before retiring an offline copy.
const base = new URL(self.registration.scope);
const issue = '20261226.5';
const reader = 'carnet-app-reader-'+issue;
const library = 'carnet-static-'+issue;
const home = base.href;
const documents = new Set(['', 'index.html', 'read.html']);
const files = new Set(["app.webmanifest","artwork/grid-0.json","artwork/grid-1.json","artwork/grid-2.json","artwork/grid-3.json","artwork/poster-02-001-pool.json","artwork/poster-02-001-rain.json","artwork/poster-02-001-silk.json","artwork/poster-02-002-bowl.json","artwork/poster-02-002-coast.json","artwork/poster-02-002-record.json","artwork/poster-02-057-bracelet.json","artwork/poster-02-057-theatre.json","artwork/poster-02-057-winter.json","artwork/poster-04-001-neon.json","artwork/poster-04-001-rice.json","artwork/poster-04-001-sea.json","artwork/poster-05-009-nuit.json","artwork/poster-05-009-salon.json","artwork/poster-05-009-ticker.json","artwork/still-05-009-rijks3.json","artwork/still-05-009-rijks4.json","artwork/still-05-009-steps.json","artwork/still-05-009-worth.json","features/02-001-pool.gif","features/02-001-pool.jpg","features/02-001-rain.gif","features/02-001-rain.jpg","features/02-001-silk.gif","features/02-001-silk.jpg","features/02-002-bowl.gif","features/02-002-bowl.jpg","features/02-002-coast.jpg","features/02-002-coast.webp","features/02-002-record.gif","features/02-002-record.jpg","features/02-057-bracelet.jpg","features/02-057-bracelet.webp","features/02-057-theatre.jpg","features/02-057-theatre.webp","features/02-057-winter.gif","features/02-057-winter.jpg","features/04-001-neon.jpg","features/04-001-neon.webp","features/04-001-rice.jpg","features/04-001-rice.webp","features/04-001-sea.jpg","features/04-001-sea.webp","features/05-009-cover.png","features/05-009-nuit.jpg","features/05-009-nuit.webp","features/05-009-rijks3.jpg","features/05-009-rijks4.jpg","features/05-009-salon.jpg","features/05-009-salon.webp","features/05-009-steps.jpg","features/05-009-ticker.jpg","features/05-009-ticker.webp","features/05-009-worth.jpg","icon-192.png","icon-512.png","images/OFL.txt","images/amethyst.webp","images/art-gallery.webp","images/atelier.webp","images/chair-study.webp","images/couture.webp","images/editorial-street.webp","images/editorial-supper.webp","images/italic.woff2","images/jewels.webp","images/objets.webp","images/palazzo-night.webp","images/rococo-salon.webp","images/roman.woff2","images/salon-muse.webp","images/salon.webp","images/still-life.webp","images/travel-kyoto.webp","images/travel-paris.webp","lite/04-001.webp","lite/05-009-steps.webp","lite/05-009.webp","lite/amethyst.webp","lite/art-gallery.webp","lite/atelier.webp","lite/chair-study.webp","lite/couture.webp","lite/editorial-street.webp","lite/editorial-supper.webp","lite/jewels.webp","lite/objets.webp","lite/salon-muse.webp","lite/salon.webp","lite/still-life.webp","lite/travel-kyoto.webp","monogram.svg","motion/02-001-pool.webp","motion/02-001-rain.webp","motion/02-001-silk.webp","motion/02-002-bowl.webp","motion/02-002-coast.webp","motion/02-002-record.webp","motion/02-057-bracelet.webp","motion/02-057-theatre.webp","motion/02-057-winter.webp","motion/04-001-neon.webp","motion/04-001-rice.webp","motion/04-001-sea.webp","motion/05-009-nuit.webp","motion/05-009-salon.webp","motion/05-009-ticker.webp","pack/art.json","pack/design.json","pack/editor.json","pack/jewels.json","pack/journeys.json","pack/portraits.json","pack/screen.json","pack/table.json"]);
function relative(url){
 const u=new URL(url);
 return u.href.startsWith(home)?u.pathname.slice(base.pathname.length):null
}
async function stage(){
 const response=await fetch(new URL('read.html?v='+issue,home),{cache:'reload'});
 if(!response.ok||response.redirected||response.type!=='basic'||
    !(await response.clone().text()).includes('data-issue="'+issue+'"'))throw Error('Issue not ready');
 await (await caches.open(reader)).put(home,response);
 await self.skipWaiting()
}
self.addEventListener('install',e=>e.waitUntil(stage()));
async function upgrade(){
 const keep=await caches.open(library);
 for(const name of await caches.keys()){
  if(name===library||name===reader||!/^carnet-(?:app-|static-)/.test(name))continue;
  const old=await caches.open(name);
  for(const req of await old.keys()){
   const rel=relative(req.url);
   if(rel===null)continue;
   if(files.has(rel)&&!(await keep.match(req))){
    try{const resp=await old.match(req);if(resp?.ok)await keep.put(req,resp)}catch{}
   }
   await old.delete(req);
  }
  if(!(await old.keys()).length)await caches.delete(name)
 }
 await self.clients.claim()
}
self.addEventListener('activate',e=>e.waitUntil(upgrade()));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||req.headers.has('range'))return;
 const rel=relative(req.url);
 if(rel===null)return;
 const nav=req.mode==='navigate'&&documents.has(rel);
 if(!nav&&(!files.has(rel)||new URL(req.url).search))return;
 const operation=(async()=>{
  const store=await caches.open(nav?reader:library),key=nav?home:req;
  const hit=await store.match(key);
  if(hit)return {response:hit};
  const response=await fetch(req,nav?{cache:'reload'}:{});
  const copy=response.clone();
  const saved=(async()=>{
   if(!copy.ok||copy.redirected||copy.type!=='basic')return;
   if(nav?!(await copy.clone().text()).includes('data-issue="'+issue+'"'):copy.headers.get('content-type')?.includes('text/html'))return;
   await store.put(key,copy)
  })().catch(()=>{});
  return {response,saved}
 })();
 e.respondWith(operation.then(x=>x.response));
 e.waitUntil(operation.then(x=>x.saved).catch(()=>{}))
});
