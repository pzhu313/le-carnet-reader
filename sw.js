// Verify the new issue before retiring an offline copy.
const base = new URL(self.registration.scope);
const issue = '20261226.7';
const reader = 'carnet-app-reader-'+issue;
const library = 'carnet-static-'+issue;
const home = base.href;
const documents = new Set(['', 'index.html', 'read.html', 'stories.html']);
const files = new Set(["app.webmanifest","artwork/grid-0.json","artwork/grid-1.json","artwork/grid-2.json","artwork/grid-3.json","artwork/poster-02-001-pool.json","artwork/poster-02-001-rain.json","artwork/poster-02-001-silk.json","artwork/poster-02-002-bowl.json","artwork/poster-02-002-coast.json","artwork/poster-02-002-record.json","artwork/poster-02-057-bracelet.json","artwork/poster-02-057-theatre.json","artwork/poster-02-057-winter.json","artwork/poster-04-001-neon.json","artwork/poster-04-001-rice.json","artwork/poster-04-001-sea.json","artwork/poster-05-009-nuit.json","artwork/poster-05-009-salon.json","artwork/poster-05-009-ticker.json","artwork/still-05-009-rijks3.json","artwork/still-05-009-rijks4.json","artwork/still-05-009-steps.json","artwork/still-05-009-worth.json","features/02-001-pool.gif","features/02-001-pool.jpg","features/02-001-rain.gif","features/02-001-rain.jpg","features/02-001-silk.gif","features/02-001-silk.jpg","features/02-002-bowl.gif","features/02-002-bowl.jpg","features/02-002-coast.jpg","features/02-002-coast.webp","features/02-002-record.gif","features/02-002-record.jpg","features/02-057-bracelet.jpg","features/02-057-bracelet.webp","features/02-057-theatre.jpg","features/02-057-theatre.webp","features/02-057-winter.gif","features/02-057-winter.jpg","features/04-001-neon.jpg","features/04-001-neon.webp","features/04-001-rice.jpg","features/04-001-rice.webp","features/04-001-sea.jpg","features/04-001-sea.webp","features/05-009-cover.png","features/05-009-nuit.jpg","features/05-009-nuit.webp","features/05-009-rijks3.jpg","features/05-009-rijks4.jpg","features/05-009-salon.jpg","features/05-009-salon.webp","features/05-009-steps.jpg","features/05-009-ticker.jpg","features/05-009-ticker.webp","features/05-009-worth.jpg","icon-192.png","icon-512.png","images/OFL.txt","images/amethyst.webp","images/art-gallery.webp","images/atelier.webp","images/chair-study.webp","images/couture.webp","images/editorial-street.webp","images/editorial-supper.webp","images/italic.woff2","images/jewels.webp","images/objets.webp","images/palazzo-night.webp","images/rococo-salon.webp","images/roman.woff2","images/salon-muse.webp","images/salon.webp","images/still-life.webp","images/travel-kyoto.webp","images/travel-paris.webp","lite/04-001.webp","lite/05-009-steps.webp","lite/05-009.webp","lite/amethyst.webp","lite/art-gallery.webp","lite/atelier.webp","lite/chair-study.webp","lite/couture.webp","lite/editorial-street.webp","lite/editorial-supper.webp","lite/jewels.webp","lite/objets.webp","lite/salon-muse.webp","lite/salon.webp","lite/still-life.webp","lite/story-02-003.webp","lite/story-02-004.webp","lite/story-02-005.webp","lite/story-02-040.webp","lite/story-03-001.webp","lite/story-03-002.webp","lite/story-03-003.webp","lite/story-03-004.webp","lite/story-04-002.webp","lite/story-04-003.webp","lite/story-04-004.webp","lite/story-04-031.webp","lite/story-05-001.webp","lite/story-05-002.webp","lite/story-05-003.webp","lite/story-05-004.webp","lite/story-06-001.webp","lite/story-06-002.webp","lite/story-06-003.webp","lite/story-06-004.webp","lite/story-07-001.webp","lite/story-07-002.webp","lite/story-07-003.webp","lite/story-07-004.webp","lite/story-08-001.webp","lite/story-08-002.webp","lite/story-08-003.webp","lite/story-08-051.webp","lite/story-09-001.webp","lite/story-09-002.webp","lite/story-09-003.webp","lite/story-09-004.webp","lite/travel-kyoto.webp","monogram.svg","motion/02-001-pool.webp","motion/02-001-rain.webp","motion/02-001-silk.webp","motion/02-002-bowl.webp","motion/02-002-coast.webp","motion/02-002-record.webp","motion/02-057-bracelet.webp","motion/02-057-theatre.webp","motion/02-057-winter.webp","motion/04-001-neon.webp","motion/04-001-rice.webp","motion/04-001-sea.webp","motion/05-009-nuit.webp","motion/05-009-salon.webp","motion/05-009-ticker.webp","pack/art.json","pack/design.json","pack/editor.json","pack/jewels.json","pack/journeys.json","pack/portraits.json","pack/screen.json","pack/story-text.json","pack/table.json","stories/02-003.json","stories/02-003a.jpg","stories/02-003b.jpg","stories/02-003c.jpg","stories/02-003d.jpg","stories/02-003e.jpg","stories/02-003f.jpg","stories/02-004.json","stories/02-004a.jpg","stories/02-004b.jpg","stories/02-004c.jpg","stories/02-004d.jpg","stories/02-004e.jpg","stories/02-004f.jpg","stories/02-004g.png","stories/02-005.json","stories/02-005a.jpg","stories/02-005b.jpg","stories/02-005c.jpg","stories/02-005d.jpg","stories/02-005e.jpg","stories/02-005f.png","stories/02-040.json","stories/02-040a.jpg","stories/02-040b.jpg","stories/02-040c.jpg","stories/03-001.json","stories/03-001a.jpg","stories/03-001b.jpg","stories/03-002.json","stories/03-002a.jpg","stories/03-002b.jpg","stories/03-002c.jpg","stories/03-002d.jpg","stories/03-002e.jpg","stories/03-002f.jpg","stories/03-003.json","stories/03-003a.jpg","stories/03-003b.jpg","stories/03-003c.jpg","stories/03-003d.jpg","stories/03-003e.jpg","stories/03-003f.jpg","stories/03-004.json","stories/03-004a.jpg","stories/03-004b.jpg","stories/03-004c.jpg","stories/03-004d.jpg","stories/03-004e.jpg","stories/03-004f.jpg","stories/04-002.json","stories/04-002a.jpg","stories/04-002b.jpg","stories/04-002c.jpg","stories/04-002d.jpg","stories/04-002e.png","stories/04-002f.jpg","stories/04-003.json","stories/04-003a.jpg","stories/04-003b.jpg","stories/04-003c.jpg","stories/04-003d.jpg","stories/04-003e.jpg","stories/04-003f.jpg","stories/04-004.json","stories/04-004a.jpg","stories/04-004b.jpg","stories/04-004c.jpg","stories/04-004d.jpg","stories/04-004e.jpg","stories/04-004f.jpg","stories/04-031.json","stories/04-031a.jpg","stories/04-031b.jpg","stories/04-031c.jpg","stories/05-001.json","stories/05-001a.jpg","stories/05-001b.jpg","stories/05-002.json","stories/05-002a.jpg","stories/05-002b.jpg","stories/05-002c.jpg","stories/05-002d.jpg","stories/05-002e.jpg","stories/05-002f.jpg","stories/05-003.json","stories/05-003a.jpg","stories/05-003b.jpg","stories/05-003c.jpg","stories/05-003d.jpg","stories/05-003e.jpg","stories/05-004.json","stories/05-004a.jpg","stories/05-004b.jpg","stories/05-004c.jpg","stories/05-004d.jpg","stories/05-004e.jpg","stories/05-004f.jpg","stories/06-001.json","stories/06-001a.jpg","stories/06-001b.jpg","stories/06-001c.jpg","stories/06-002.json","stories/06-002a.jpg","stories/06-002b.jpg","stories/06-002c.jpg","stories/06-002d.jpg","stories/06-002e.jpg","stories/06-002f.jpg","stories/06-003.json","stories/06-003a.jpg","stories/06-003b.jpg","stories/06-003c.jpg","stories/06-003d.jpg","stories/06-003e.jpg","stories/06-003f.jpg","stories/06-004.json","stories/06-004a.jpg","stories/06-004b.jpg","stories/06-004c.jpg","stories/06-004d.jpg","stories/06-004e.jpg","stories/06-004f.jpg","stories/07-001.json","stories/07-001a.jpg","stories/07-001b.jpg","stories/07-001c.jpg","stories/07-002.json","stories/07-002a.jpg","stories/07-002b.jpg","stories/07-002c.jpg","stories/07-002d.jpg","stories/07-002e.png","stories/07-002f.jpg","stories/07-003.json","stories/07-003a.jpg","stories/07-003b.png","stories/07-003c.png","stories/07-003d.png","stories/07-003e.png","stories/07-003f.jpg","stories/07-004.json","stories/07-004a.jpg","stories/07-004b.jpg","stories/07-004c.jpg","stories/07-004d.jpg","stories/07-004e.jpg","stories/07-004f.jpg","stories/08-001.json","stories/08-001a.jpg","stories/08-001b.jpg","stories/08-001c.jpg","stories/08-001d.jpg","stories/08-001e.jpg","stories/08-001f.jpg","stories/08-002.json","stories/08-002a.jpg","stories/08-002b.jpg","stories/08-002c.jpg","stories/08-002d.jpg","stories/08-002e.jpg","stories/08-002f.jpg","stories/08-003.json","stories/08-003a.jpg","stories/08-003b.jpg","stories/08-003c.png","stories/08-003d.png","stories/08-003e.jpg","stories/08-003f.jpg","stories/08-051.json","stories/08-051a.jpg","stories/08-051b.jpg","stories/09-001.json","stories/09-001a.jpg","stories/09-001b.png","stories/09-001c.jpg","stories/09-001d.jpg","stories/09-001e.jpg","stories/09-002.json","stories/09-002a.png","stories/09-002b.jpg","stories/09-003.json","stories/09-003a.jpg","stories/09-003b.jpg","stories/09-003c.jpg","stories/09-003d.jpg","stories/09-003e.jpg","stories/09-004.json","stories/09-004a.jpg","stories/09-004b.jpg","stories/09-004c.jpg","stories/09-004d.jpg","stories/09-004e.png","stories/09-004f.jpg","stories/index.json"]);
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
   if(files.has(rel)&&!/^stories\/(?:03|08)-00[1-4]\.json$/.test(rel)&&!(await keep.match(req))){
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
