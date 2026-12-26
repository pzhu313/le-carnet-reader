'use strict';
const $=s=>document.querySelector(s), app=$('#app');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sections=[
 ['profile','阅读画像','Your Edition','palazzo-night','从你的偏爱，开始这一期。','#421c2d'],
 ['portraits','风格肖像','Portraits','salon-muse','在镜头之外，读一个人的选择。','#4b2331'],
 ['editor','玫瑰手稿','Lettres de la rédactrice','still-life','没有截稿日的抽屉，收留那些不宜写进导购的念头。','#834256'],
 ['screen','银幕衣橱','Ciné Mode','editorial-street','把镜头停在衣摆掠过街角的那一秒。','#27434c'],
 ['jewels','珠宝密档','Haute Joaillerie','amethyst','一百年的光，藏在镶爪与宝石之间。','#422540'],
 ['design','居室图鉴','Objets & Intérieurs','chair-study','从一把椅子，辨认五十年来生活的形状。','#755038'],
 ['journeys','远方住址','Carnet de voyage','travel-kyoto','绕过人潮，在另一座城找到一扇喜欢的窗。','#36534a'],
 ['table','席间风味','À Table','editorial-supper','一半出门赴宴，一半回家开火。','#813828'],
 ['art','博物馆长廊','Les Musées','art-gallery','沿着四座博物馆的长廊，寻找作品里的时代。','#34413e'],
].map(([key,name,en,image,intro,tone],i)=>({key,name,en,image,intro,tone,no:('0'+(i+1)).slice(-2),i}));
const sec=Object.fromEntries(sections.map(s=>[s.key,s])), channels=sections.slice(1);
const fold=x=>String(x).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f·•・〈〉《》「」'’“”"\s]/g,'');
const art=x=>tileSource(x);
const symbols={home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3Z',menu:'M4 3h6v8H4zM14 3h6v5h-6zM4 15h6v6H4zM14 12h6v9h-6z',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',save:'M5 3h14v18l-7-4-7 4z',profile:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0',arrow:'M3 12h18m-7-6 7 6-7 6',back:'M21 12H3m7-6-7 6 7 6',close:'M5 5l14 14M5 19 19 5'};
const icon=(n,fill=false)=>'<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[n]+'"/></svg>';
const styles={'古典浪漫':'浪漫|复古|古典|法式|花|玫瑰|丝绒|蕾丝|粉红','清冷极简':'极简|冷|留白|白色|素净|简洁|黑白|简约','东方意趣':'东方|中式|江南|漆|和服|中国|水墨|园林|窑|日本','都会利落':'城市|街|通勤|职场|西装|都会|风衣|都市','复古摩登':'复古|年代|旧|怀旧|红唇|好莱坞|装饰艺术|电影','自然松弛':'自然|海|树|木|旅行|乡间|植物|山|棉麻','华丽戏剧':'华丽|宫|钻|宝石|金|戏剧|奢|舞|礼服','先锋实验':'实验|解构|装置|几何|现代|先锋|未来|抽象|塑料','手作肌理':'手工|镶|针|编|雕|纺织|纹|陶|工艺'};
const categories=[['风格肖像','电影明星','电视剧明星','音乐人','模特','网络创作者 / 网红','艺术家'],['总编手记','杂文','散文','审美实验'],['银幕美衣','衣服','首饰','包包','化妆品'],['珠宝','项链','耳环','胸针','戒指','手镯'],['家居','家具','家装设计','居家收藏品'],['小众景点','豪华酒店'],['餐厅','料理'],['绘画','雕塑','其他馆藏']];
const catMap={'风格肖像':'*','电影明星':'电影演员','电视剧明星':'电视演员','网络创作者 / 网红':'网络创作者','总编手记':'手记','银幕美衣':'*','珠宝':'*','家居':'*','其他馆藏':'其他','耳环':'耳环|耳饰|耳坠|耳夹','手镯':'手镯|手链|腕','戒指':'戒指|指环','家装设计':'家装设计','居家收藏品':'收藏|器物|花瓶|器皿','包包':'包包|手袋|挎包|皮包','衣服':'衣服|衬衫|上衣|西装|裙|外套','化妆品':'化妆品|唇膏|妆容|口红'};
let state={profile:null,saved:[],read:[],notes:{},drafts:{},font:1};
let storeOK=true;
try{Object.assign(state,JSON.parse(localStorage.getItem('carnet-v1')||'{}'))}catch{storeOK=false}
let timer;
function notify(msg){$('#notice').textContent=msg;$('#notice').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#notice').classList.remove('show'),2400)}
function persist(){try{localStorage.setItem('carnet-v1',JSON.stringify(state));storeOK=true;return true}catch{storeOK=false;notify('浏览器未能保存，请用「我的」导出笔记');return false}}
const blank=()=>({gender:'',age:'',area:'',job:'',like:[],try:[],cats:[]});
let form,step,all=[],byId={},current={},last='',page=16,searchTerm='',f={},shelf='收藏',heroIndex=0;
// A feature's catalog number is independent of its place in the current issue.
const editions=FIRST.editions;
const editionOrder=['05-009','04-001','02-001','02-002','02-057'];
const counts=FIRST.counts, packed={}, fetching=new Map(), partial=FIRST.sample;
const currentCover=document.querySelector('[data-cover]').getAttribute('src');
const coverInline=FIRST.thumbs['05-009'];
const seriesByCode=FIRST.series;
const issues=FIRST.stories, stories=new Map(), storyText=new Map();
const storyCodes=Object.values(issues).sort((a,b)=>b.batch-a.batch||a.code.localeCompare(b.code)).map(x=>x.code);
const storyThumb=a=>a.story.code==='02-005'?currentCover:'lite/story-'+a.story.code+'.webp';
const byNumber=code=>byId[seriesByCode[code]];
const folioURL=a=>'#r/'+(a.story?.code||a.layout||a.id);
const folioBatch=n=>['','I','II','III','IV'][n];
function address(){
 const hash=location.hash.slice(1)||(/\/stories(?:\.html)?$/.test(location.pathname)?'stories':'home');
 if(/^0[2-9]-\d{3}$/.test(hash))return 'r/'+hash;
 return hash;
}
function linkID(code){
 return Object.hasOwnProperty.call(seriesByCode,code)?seriesByCode[code]:code;
}
function termsFor(a){
 const body=a.story?storyText.get(a.story.code)||'':(a.body||[]).join(' ');
 a.words=[a.s.name,a.title,a.sub,a.code,a.original,a.layout,a.story?.code,a.story?.slug,...a.meta,...(a.tags||[]),body].join(' ').toLowerCase();
 delete a.indexed;
}
async function readStory(a){
 const c=a.story.code;
 if(stories.has(c))return;
 const d=await fileData('stories/'+c+'.json');
 if(d.code!==c||!d.paras?.length||!d.photos?.length)throw Error('missing story');
 if('caches' in window&&'serviceWorker' in navigator&&!navigator.serviceWorker.controller){
  caches.open('carnet-static-'+document.documentElement.dataset.issue)
   .then(store=>store.put('stories/'+c+'.json',new Response(JSON.stringify(d),{headers:{'content-type':'application/json'}}))).catch(()=>{});
 }
 stories.set(c,d);
 if(!storyText.has(c)){
  storyText.set(c,d.paras.join('\n'));
  termsFor(byNumber(c));
 }
}
let textReady=false,textReadyTask=null;
function searchText(){
 if(textReady||textReadyTask||!searchTerm.trim())return;
 const el=$('#textNotice');
 if(el)el.textContent='正在检索新刊正文…';
 textReadyTask=fileData('pack/story-text.json').then(data=>{
  for(const c of storyCodes){
   storyText.set(c,data[c]);
   termsFor(byNumber(c))
  }
  textReady=true;
  if($('#textNotice'))$('#textNotice').textContent='';
  if($('#q'))results();
 }).catch(()=>{
   if($('#textNotice'))$('#textNotice').innerHTML='新刊全文索引暂时无法读取。<button data-act="reindex">重试</button>';
 }).finally(()=>textReadyTask=null)
}
const asSection=id=>({restaurants:'table',recipes:'table',accessories:'screen'}[id.split('-')[0]]||id.split('-')[0]);
const allowedKey=k=>Object.hasOwnProperty.call(counts,k);
const connected=navigator.connection||{};
const lowData=connected.saveData||/^(slow-2g|2g|3g)$/.test(connected.effectiveType||'');
const canAuto=()=>!lowData&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
function attachItems(s,items){
 const list=items.map((r,i)=>({...r,folio:s===sec.portraits?(r.folio||i+1):r.folio}));
 if(s===sec.portraits)list.sort((a,b)=>Number(!!b.layout)-Number(!!a.layout));
 s.rows=list.map((a,i)=>{
  a.s=s;a.i=i;a.id=a.uid;
  a.meta=[a.group,a.museum,a.region,a.year].filter(Boolean);
  if(a.layout&&editions[a.layout].sections)a.body=editions[a.layout].sections.flatMap(q=>q.p);
  if(issues[a.id]){
    a.story=issues[a.id];a.original=a.title;
    a.title=a.story.title;a.sub=a.story.dek;
  }
  termsFor(a);
  byId[a.id]=a;return a
 });
 all=channels.flatMap(q=>q.rows||[]);
}
function init(){
 categories[3]=uniq([...categories[3],...FIRST.jewels]);
 for (const s of channels)attachItems(s,partial[s.key]);
 const selectable=new Set(categories.flat());
 const valid=id=>typeof id==='string'&&allowedKey(asSection(id));
 const prior=JSON.stringify([state.saved,state.read,state.profile?.cats]);
 state.saved=state.saved.filter(valid);
 state.read=state.read.filter(valid);
 if(state.profile)state.profile.cats=(state.profile.cats||[]).filter(k=>selectable.has(k));
 if(prior!==JSON.stringify([state.saved,state.read,state.profile?.cats]))persist();
 window.addEventListener('hashchange',render);history.scrollRestoration='manual';render();
}
let completeIssue;
const issueArrives=new Promise(ok=>completeIssue=ok);
window.finishReadingIssue=data=>{
 for(const [code,article] of Object.entries(data)){
  Object.assign(editions[code],article);
  const a=byId[seriesByCode[code]];
  a.body=article.sections.flatMap(s=>s.p);
  a.words+=' '+a.body.join(' ').toLowerCase();delete a.indexed
 }
 completeIssue();
};
function requestPack(name){
 if(fetching.has(name))return fetching.get(name);
 const abort=typeof AbortController==='function'?new AbortController():null;
 let timer;
 const task=Promise.race([
  fetch('pack/'+name+'.json',{signal:abort?.signal}).then(r=>{if(!r.ok)throw Error('unavailable');return r.json()}),
  new Promise((_,no)=>{timer=setTimeout(()=>{abort?.abort();no(Error('slow'))},18000)})
 ]).finally(()=>{clearTimeout(timer);fetching.delete(name)});
 fetching.set(name,task);return task
}
async function needSection(k){
 if(packed[k]||!allowedKey(k))return;
 const rows=await requestPack(k);
 if(packed[k])return;
 if(!Array.isArray(rows)||rows.length!==counts[k])throw Error('bad section');
 attachItems(sec[k],rows);packed[k]=true;
}
const allPacked=()=>channels.every(s=>packed[s.key]);
let token=0, personalReady=false;
async function completeCatalog(update){
 const q=channels.filter(s=>!packed[s.key]).map(s=>s.key);
 const failed=[];
 const run=async()=>{while(q.length){let k=q.shift();try{await needSection(k);update?.()}catch{failed.push(k)}}};
 await Promise.all([run(),run(),run()]);
 if(failed.length)throw Error('missing sections')
}
function catalogHint(bad){
 const info=$('#catalogueNotice');if(!info)return;
 info.innerHTML=bad?'有些栏目还没载入。<button data-act="retry">重新加载</button>':allPacked()?'':'正在载入全刊，已可检索当前内容…'
}
async function searchAll(stamp){
 const fresh=()=>{if(token===stamp&&current.key==='search'){catalogHint(false);results()}};
 try{await completeCatalog(fresh);await issueArrives;fresh()}
 catch{if(token===stamp)catalogHint(true)}
}
async function personalized(stamp){
 try{
  await issueArrives;await completeCatalog();
  personalReady=true;
  if(token===stamp&&current.key==='home'&&window.scrollY<60){app.innerHTML=shell(home(),'home');observeMedia()}
 }catch{if(token===stamp)notify('已显示本期选读，部分个性化内容暂未载入')}
}
function loadView(key,id,failed){
 const heading=key==='c'?sec[id]?.name:key==='shelf'?'我的书房':byId[id]?.title||'美感札记';
 const context=key==='r'||key==='c'?'index':key;
 app.innerHTML=shell('<section class="waiting" role="status"><em>Le Carnet</em><h1>'+esc(heading)+'</h1><p>'+(failed?'这次没有载入成功。可以重试，或先读本期五篇长文。':'正在翻开这一页…')+'</p>'+(failed?'<button data-act="retry" class="primary">重新加载</button>':'')+'<a href="#home">回到本期长读</a></section>',context)
}
function render(){
 const stamp=++token;
 const [key,link='']=address().split('/'),id=key==='r'?linkID(link):link;
 if($('#imageView')?.open)$('#imageView').close();
 const item=byId[id];
 let needed=[];
 if(key==='c'&&allowedKey(id))needed=[id];
 if(key==='r'&&!item?.layout&&!item?.story)needed=[asSection(id)];
 if(key==='shelf')needed=uniq([...state.saved,...state.read,...Object.keys(state.notes),...Object.keys(state.drafts)].filter(k=>!byId[k]?.story&&!byId[k]?.layout).map(asSection));
 needed=needed.filter(k=>allowedKey(k)&&!packed[k]);
 const wantsArticle=key==='r'&&item?.layout&&!editions[item.layout].sections;
 const wantsStory=key==='r'&&item?.story&&!stories.has(item.story.code);
 if(wantsArticle||wantsStory||needed.length){
  if(last){scrolls[last]=window.scrollY;last=''}
  if(wantsStory){
   document.title=item.title+' · Le Carnet';
   app.innerHTML=shell(storyLoading(item),'index');window.scrollTo(0,0)
  }else loadView(key,id,false);
  const promises=needed.map(needSection);
  if(wantsArticle)promises.push(issueArrives);
  if(wantsStory)promises.push(readStory(item));
  Promise.all(promises).then(()=>{if(stamp===token)drawScreen()}).catch(()=>{if(stamp===token)loadView(key,id,true)});
 }else drawScreen()
}
function drawScreen(){
 paint();
 observeMedia();
 if($('#q'))searchText();
 if(current.key==='search'&&!allPacked())searchAll(token);
 if(current.key==='home'&&!personalReady&&state.profile&&(state.profile.like.length||state.profile.try.length||state.profile.cats.length))personalized(token)
}
const surface=FIRST.view;
const preloads=new Map(),buffered=new Map(), seenMotion=new WeakMap();
const singlePixel='data:image/gif;base64,R0lGODlhAQABAIAAAN7Uxv///yH5BAEAAAEALAAAAAABAAEAAAIBRAA7';
const imageURL=data=>'data:image/webp;base64,'+data;
function keepImage(key,data){
 if(buffered.size>=180)buffered.delete(buffered.keys().next().value);
 buffered.set(key,imageURL(data));
}
function fileData(path){
 if(preloads.has(path))return preloads.get(path);
 const ctl=typeof AbortController==='function'?new AbortController():null;
 const fail=setTimeout(()=>ctl?.abort(),16500);
 const pending=fetch(path,{signal:ctl?.signal}).then(r=>{
  if(!r.ok)throw Error('missing');
  return r.json();
 }).finally(()=>{clearTimeout(fail);preloads.delete(path)});
 preloads.set(path,pending);return pending;
}
function getPicture(key,group){
 if(buffered.has(key))return Promise.resolve(buffered.get(key));
 return fileData('artwork/'+group+'.json').then(pack=>{
  if(!buffered.has(key))for(const [id,data] of Object.entries(pack))keepImage(id,data);
  if(!buffered.has(key))throw Error('picture data');
  return buffered.get(key)
 });
}
// Every picture carries a matching preview; the high-resolution image replaces it after decoding.
function progressive(key,group,base){
 if(buffered.has(key))return buffered.get(key);
 return (base||singlePixel)+'" data-picture="'+esc(key)+'" data-group="'+esc(group)
}
function tileSource(name){
 return progressive(name,surface.tilePack[name],imageURL(surface.tile[name]))
}
function coverPreview(code){
 if(code==='05-009')return coverInline;
 const id=surface.pageCovers[code];
 return progressive(id,'poster-'+id,FIRST.thumbs[code])
}
function stillSource(m){
 const key=m.file;
 return progressive(key,m.group,m.tiny?imageURL(m.tiny):FIRST.thumbs[key.slice(0,6)])
}
function opening(code){
 const key=surface.pageCovers[code];
 const size=surface.dsize[key]||[1122,1402];
 return '<img src="'+coverPreview(code)+'" width="'+size[0]+'" height="'+size[1]+'" fetchpriority="high"'+(code==='05-009'?' data-large="lite/05-009.webp"':'');
}
async function upgrade(img,src){
 if(!src||!img.isConnected||img.dataset.playing||img.src===src)return;
 const picture=new Image();picture.decoding='async';picture.src=src;
 if(picture.decode){try{await picture.decode()}catch{return}}
 if(img.isConnected&&!img.dataset.playing){img.src=src;img.removeAttribute('data-picture')}
}
function reveal(img){
 const {picture,group,large}=img.dataset;
 if(large){
  if(!lowData&&img.clientWidth*(window.devicePixelRatio||1)>485){
    const sharpen=()=>{const box=img.getBoundingClientRect();if(img.isConnected&&box.bottom>0&&box.top<innerHeight)upgrade(img,large)};
    if(img.clientWidth>460)sharpen();else setTimeout(sharpen,1600)
  }
  delete img.dataset.large;return
 }
 if(!picture||!group||img.dataset.requested)return;
 img.dataset.requested='1';
 getPicture(picture,group).then(src=>upgrade(img,src)).catch(()=>{
  delete img.dataset.requested;
  const backup=img.dataset.backup;
  if(backup&&!lowData)upgrade(img,backup);
  else if(surface.tilePack[picture])upgrade(img,'lite/'+picture+'.webp');
 })
}
function setMovie(btn,play,manual){
 const im=btn.closest('figure').querySelector('img');
 if(manual)btn.dataset.touched='1';
 const prev=seenMotion.get(im);
 if(prev)prev.onload=prev.onerror=null;
 seenMotion.delete(im);
 if(!play){
  delete im.dataset.playing;
  im.src=buffered.get(btn.dataset.key)||im.dataset.still||btn.dataset.poster;
  btn.setAttribute('aria-pressed','false');btn.textContent='播放动图';return
 }
 if(!im.dataset.still)im.dataset.still=im.getAttribute('src');
 const next=new Image();
 seenMotion.set(im,next);
 btn.setAttribute('aria-pressed','true');
 btn.textContent='取消加载';
 next.onload=()=>{
  if(!im.isConnected||seenMotion.get(im)!==next)return;
  im.dataset.playing='1';im.src=next.src;
  btn.textContent='暂停动图';seenMotion.delete(im)
 };
 next.onerror=()=>{
  if(!im.isConnected||seenMotion.get(im)!==next)return;
  if(manual&&next.getAttribute('src')!==btn.dataset.original){
   next.src=btn.dataset.original;return
  }
  seenMotion.delete(im);btn.textContent='播放动图';btn.setAttribute('aria-pressed','false')
 };
 next.fetchPriority=manual?'high':'low';next.src=btn.dataset.anim;
}
function playWhenVisible(img){
 const b=img.closest('figure')?.querySelector('[data-act=play]');
 if(!b||b.dataset.touched||!canAuto()||img.dataset.playing||seenMotion.has(img))return;
 const start=()=>{
  if(!img.isConnected||b.dataset.touched||img.dataset.playing||seenMotion.has(img))return;
  const rect=img.getBoundingClientRect();
  if(rect.bottom>=-250&&rect.top<=innerHeight+250)setMovie(b,true,false);
  else animateWatch?.observe(img);
 };
 if(img.dataset.picture&&img.dataset.group)getPicture(img.dataset.picture,img.dataset.group).then(start,start);
 else start()
}
const watch='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting&&e.target.isConnected){watch.unobserve(e.target);reveal(e.target)}
},{rootMargin:(lowData?'450px':'720px')+' 0px'}):null;
const animateWatch='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting&&e.target.isConnected){animateWatch.unobserve(e.target);playWhenVisible(e.target)}
},{rootMargin:'240px 0px'}):null;
function observeMedia(){
 watch?.disconnect();animateWatch?.disconnect();
 for(const img of app.querySelectorAll('img[data-picture],img[data-large]')){
  if(watch)watch.observe(img);else reveal(img)
 }
 if(canAuto())for(const img of app.querySelectorAll('img[data-motion]'))animateWatch?.observe(img)
}
function artFigure(m){
 const label=m.animated?'<button type="button" data-act="play" aria-pressed="false" data-key="'+m.file+'" data-anim="motion/'+m.file+'.webp" data-original="'+esc(m.src)+'" data-poster="'+esc(m.poster)+'">播放动图</button>':'';
 return '<figure class="illustration"><img decoding="async" src="'+stillSource(m)+'" data-backup="'+esc(m.poster||m.src)+'" '+(m.animated?'data-motion="1"':'')+' alt="'+esc(m.cap)+'" width="'+Number(m.width)+'" height="'+Number(m.height)+'"><figcaption>'+label+'<span>'+esc(m.cap)+'</span><small>'+esc(m.credit)+'</small></figcaption></figure>'
}

function personal(limit=9) {
 const p=state.profile||blank();
 const labels=[...p.like,...p.try];const match=labels.map(k=>[k,new RegExp(styles[k])]);
 const scored=all.map(a=>{
  const hit=p.cats.filter(c=>categories[a.s.i-1].includes(c)&&(catMap[c]==='*'||new RegExp(catMap[c]||c).test(a.words)));
  const st=match.filter(([,r])=>r.test(a.words)).map(([k])=>k);
  const extra=hit.some(h=>h===a.group||catMap[h]===a.group||(h==='居家收藏品'&&a.group==='居家收藏'))?10:0;
  return {a,score:hit.length*11+extra+st.reduce((n,x)=>n+(p.try.includes(x)?3:2),0)-(state.read.includes(a.id)?4:0),reason:[...hit,...st].slice(0,2).join(' · ')}
 }).sort((a,b)=>b.score-a.score);
 const picks=[],used={};
 for(let j=0;j<limit;j++){let next=scored.find(x=>!picks.includes(x)&&(!used[x.a.s.key]||used[x.a.s.key]< (x.score>=10?2:1)));if(!next)break;picks.push(next);let k=next.a.s.key;used[k]=(used[k]||0)+1}
 return picks
}
const nav=[['home','本期','home'],['index','栏目','menu'],['search','搜索','search'],['shelf','书房','save'],['me','我的','profile']];
const logo='<a href="#home" class="logo"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgcng9IjIxIiBmaWxsPSIjNDIxYzJkIi8+PGcgc3Ryb2tlPSIjZTRjNDkwIiBzdHJva2Utd2lkdGg9IjEuMzUiIGZpbGw9Im5vbmUiPjxlbGxpcHNlIGN4PSI1MCIgY3k9IjUwIiByeD0iMzQiIHJ5PSIzOSIvPjxlbGxpcHNlIGN4PSI1MCIgY3k9IjUwIiByeD0iMzEiIHJ5PSIzNiIvPjxwYXRoIGQ9Ik0yNyAzMmg5bDE0IDMwIDE0LTMwaDltLTQyIDB2MzZtMzgtMzZ2MzZtLTQzIDBoMTJtMjQgMGgxMm0tNDAtMzYgMTYgMzQgMTYtMzRNNTAgMTdsMS40IDQgNCAxLjQtNCAxLjQtMS40IDQtMS40LTQtNC0xLjQgNC0xLjR6Ii8+PC9nPjwvc3ZnPgoK" alt="">美感札记<i>Le Carnet</i></a>';
function shell(html,key){
 const links=nav.map(([id,title,n])=>'<a href="#'+id+'" '+(id===key?'aria-current="page"':'')+'>'+icon(n)+title+'</a>').join('');
 return '<header><div class="bar">'+logo+'<nav>'+links+'</nav><button class="addApp" data-act="install">安装</button><a class="topsearch" href="#search" aria-label="搜索">'+icon('search')+'</a></div></header><main>'+html+'</main><footer>美感札记　 ·　 LE CARNET　 /　 私人美学读本</footer><nav class="dock">'+links+'</nav>'
}
function go(hash){if(location.hash==='#'+hash)render();else location.hash=hash}
function choose(key,labels,multi=true){
 return '<div class="choices">'+labels.map(x=>'<button class="chip" type="button" data-k="'+key+'" data-v="'+esc(x)+'" aria-pressed="'+(multi?form[key].includes(x):form[key]===x)+'">'+esc(x)+'</button>').join('')+'</div>'
}
function profile(){
 const back=state.profile?'me':'home';
 const heading=['从认识你开始','你偏爱的气质','想翻阅哪些栏目'][step];
 const hint=['所有资料均可留空，只保存在这台设备的浏览器中。','两栏可以多选。我们把熟悉的风格与新鲜的尝试穿插编排。','可多选。以后随时可以在「我的」里重新编排。'][step];
 return '<main class="gate"><div class="front"><div class="fronttop"><span>私人美学读本</span><span>№ 01　/　09</span></div><div class="mast"><i>Le Carnet</i><h1>美感札记</h1><p>衣 饰　·　居 所　·　远 方　·　艺 术</p></div></div><div class="intro"><div class="stepbar"><span>0'+(step+1)+'　/　03</span><span class="track"><i style="width:'+((step+1)*100/3)+'%"></i></span><button data-act="skip">'+(state.profile?'放弃修改':'跳过，直接阅读')+' ↗</button></div><h2>'+heading+'</h2><p class="hint">'+hint+'</p><form id="setup">'+
 (step===0?'<fieldset><legend>性别</legend>'+choose('gender',['女','男','非二元','不透露'],false)+'</fieldset><fieldset><legend>年龄</legend>'+choose('age',['18 岁以下','18–24','25–34','35–44','45–54','55–64','65+'],false)+'</fieldset><div class="pair"><label>生活地区<input name="area" maxlength="48" placeholder="城市或地区" value="'+esc(form.area)+'"></label><label>职业<input name="job" maxlength="42" placeholder="自由填写" value="'+esc(form.job)+'"></label></div>':
 step===1?'<fieldset><legend>一直喜欢</legend>'+choose('like',Object.keys(styles))+'</fieldset><fieldset><legend>想多看看</legend>'+choose('try',Object.keys(styles))+'</fieldset>':
 categories.map((arr,i)=>'<fieldset><legend>'+sections[i+1].no+'　'+sections[i+1].name+'</legend>'+choose('cats',arr)+'</fieldset>').join(''))+
 '<div class="actions">'+(step?'<button type="button" data-act="prevstep">'+icon('back')+' 上一步</button>':'')+'<button class="primary">'+['继续选择风格','选择阅读品类','打开我的杂志'][step]+icon('arrow')+'</button></div></form></div></main>'
}
const eyebrow=(k,en)=>'<div class="eyebrow"><span>'+esc(k)+'</span> <em>'+esc(en)+'</em></div>';
const heading=(name,en,goTo='',label='全部')=>'<div class="heading"><h2>'+esc(name)+' <em>'+esc(en)+'</em></h2>'+(goTo?'<a href="#'+goTo+'">'+label+' '+icon('arrow')+'</a>':'')+'</div>';
function headline(a){
 if(a.layout==='02-057')return esc(a.title).replace('，','，<br>').replace('那位','<wbr><span class="phrase">那位')+'</span>';
 let parts=a.title.match(/^(.{3,10}[，。？])(.{3,12})$/u);
 if(parts)return '<span class="phrase">'+esc(parts[1])+'</span><span class="phrase">'+esc(parts[2])+'</span>';
 return esc(a.title)
}
function cover(s,a,reason=''){
 if(a.story)return newCover(a,reason);
 const portrait=editions[a.layout],haute=a.layout==='05-009';
 return '<article class="hero '+s.key+(haute?' haute':'')+'" style="--tone:'+(portrait?portrait.ink:s.tone)+'"><div class="stage"><img src="'+(portrait?coverPreview(a.layout):art(s.image))+'" alt=""><div>'+s.en+'</div>'+(portrait?'<small class="credit">'+(haute?'本刊插画':'本刊意象图')+'</small>':'<small class="credit">栏目意象图</small>')+'</div><div class="lead">'+eyebrow('Nº '+s.no+'　/　'+s.name,reason||'Sélection')+'<a href="#r/'+a.id+'"><h1>'+(haute?'一九二九年，<br>晚饭以前':headline(a))+'</h1></a><p>'+(portrait?esc(portrait.sub):esc(a.body[0].slice(0,66))+(a.body[0].length>66?'…':''))+'</p><a class="readmore" href="#r/'+a.id+'">阅读全文 '+icon('arrow')+'</a><div class="switch"><span>0'+(heroIndex+1)+'　 /　 03</span><button aria-label="上一封面" data-act="hero" data-inc="-1">'+icon('back')+'</button><button aria-label="下一封面" data-act="hero" data-inc="1">'+icon('arrow')+'</button></div></div></article>'
}
function card(a,reason=''){
 if(a.story)return storyCard(a);
 const s=a.s;
 return '<a class="card" href="#r/'+a.id+'"><div class="crop"><img loading="lazy" src="'+(editions[a.layout]?coverPreview(a.layout):art(s.image))+'" alt=""><i>'+s.no+'</i></div>'+eyebrow(s.name,reason||a.group)+'<h3>'+esc(a.title)+'</h3><p>'+esc(a.sub)+'</p></a>'
}
const paths=[
 ['给红色留多少地方','La couleur','couture','从一颗扣子到整件大衣，颜色的分量要用面积来称。',[['editor','给一抹红'],['screen','驼色外套'],['portraits','让红色从边缘'],['art','红衣男孩'],['screen','红唇和红毛衣']]],
 ['一枚耳坠的独白','Le bijou','atelier','顺着耳垂往下看，脸、颈项与衣领，共同决定了首饰的尺寸。',[['portraits','一只耳坠'],['jewels','耳环|耳饰|耳坠'],['screen','腮红和耳环']]],
 ['空椅子，满房间','La chambre','salon','从一间屋子的空处入手，读懂主人希望人怎样相处。',[['editor','一把椅子'],['design','Louis Ghost'],['art','^卧室'],['journeys','旧朝仓家住宅']]],
 ['花开在桌上','Les fleurs','objets','一束花从领口走到枝头，最后只剩碗里的一缕香。',[['portraits','弗里达'],['art','^鸢尾花'],['editor','花谢'],['journeys','秘密花园'],['table','桂花糖芋苗']]]
];
const findPath=i=>FIRST.paths[i].map(k=>byId[k]).filter(Boolean);
function features(){
 return heading('一起读','Dossiers')+'<div class="paths">'+paths.map(([title,en,img,line],i)=>'<a href="#feature/'+i+'"><img src="'+art(img)+'" loading="lazy" alt=""><div><em>'+en+'</em><h3>'+title+'</h3><p>'+line+'</p></div></a>').join('')+'</div>'
}
function feature(i){
 const [title,en,img,line]=paths[i];
 return '<section class="channel" style="--tone:#502638"><img src="'+art(img)+'" alt=""><div><a href="#home">'+icon('back')+' 本期　/　专题 0'+(i+1)+'</a><em>'+en+'</em><h1>'+title+'</h1><p>'+line+'</p></div></section>'+heading('阅读次序','Itinéraire')+findPath(i).map(row).join('')
}
function home(){return frontPage()}
function indexView(){
 return heading('栏目目录','Sommaire','stories','新刊 32 篇')+'<a href="#profile" class="foliohead">'+eyebrow('01　阅读画像','Your Edition')+'调整我的偏好 '+icon('arrow')+'</a><div class="cards index">'+channels.map(s=>'<a href="#c/'+s.key+'" class="card"><div class="crop"><img loading="lazy" src="'+art(s.image)+'" alt=""><i>'+s.no+'</i></div><h3>'+s.name+' <em>'+s.en+'</em></h3><p>'+esc(s.intro)+'</p><small>'+counts[s.key]+' 篇'+'</small></a>').join('')+'</div>'
}
function saveBtn(a){let yes=state.saved.includes(a.id);return '<button class="bookmark" data-act="save" data-id="'+a.id+'" aria-label="'+(yes?'取消收藏':'收藏')+'" aria-pressed="'+yes+'">'+icon('save',yes)+'</button>'}
function row(a){
 if(a.story)return storyRow(a);
 const no=a.topic?String(a.topic).padStart(3,'0'):String(a.folio||a.i+1).padStart(3,'0');
 return '<article class="row" style="--tone:'+a.s.tone+'"><a href="#r/'+a.id+'">'+(editions[a.layout]?'<img width="48" height="67" src="'+(FIRST.thumbs[a.layout]||coverInline)+'" alt="">':'<i>'+no+'</i>')+'<div><small>'+esc([editions[a.layout]?a.layout+'　图文特辑':a.s.name,...a.meta].join('　·　'))+'</small><h3>'+esc(a.title)+'</h3><p>'+esc(a.sub)+'</p></div></a>'+saveBtn(a)+'</article>'
}
const special={editor:'每篇均可在文末改写、保存和导出本机版本。',table:'餐厅按 The 50 Best 2026 世界榜入选。名次是该榜评选结果，餐厅短评为资料编写，菜式随季节调整。食谱为两人份家庭改写。',screen:'保留原选题序号及代码。衣服、首饰、包包、化妆品四组为另编的衣橱实验。',journeys:'目的地为编辑选题。出发前请确认当地开放时间、季节与预约条件。',jewels:'以设计、制作或系列发布的年份为线索，每篇附选件资料。',design:'地区指项目所在地、品牌或设计师的关联地区。',art:'绘画、雕塑与其他馆藏分柜陈列，点击篇末来源可访问馆方资料。'};
const uniq=a=>[...new Set(a.filter(Boolean))];
function pick(key,title,opts){
 if(opts.length<2)return '';
 return '<label class="select"><span>'+title+'</span><select data-filter="'+key+'" aria-label="'+title+'"><option value="">全部</option>'+opts.map(v=>'<option '+(f[key]===String(v)?'selected':'')+' value="'+esc(v)+'">'+esc(v)+'</option>').join('')+'</select></label>'
}
function input(placeholder){
 return '<label class="query">'+icon('search')+'<input type="search" id="q" autocomplete="off" placeholder="'+placeholder+'" value="'+esc(searchTerm)+'" aria-label="'+placeholder+'"></label>'
}
function channel(s){
 const regions=uniq(s.rows.map(a=>a.region)).sort((a,b)=>a.localeCompare(b,'zh'));
 return '<section class="channel '+s.key+'" style="--tone:'+s.tone+'"><img src="'+art(s.image)+'" alt=""><div><a href="#index">'+icon('back')+' 目录　/　'+s.no+'</a><em>'+s.en+'</em><h1>'+s.name+'</h1><p>'+s.intro+'</p></div></section>'+
 '<div class="listhead">'+(special[s.key]?'<p class="hint">'+special[s.key]+'</p>':'')+'<div class="filters">'+input('在'+s.name+'中查找')+pick('group','分类',uniq(s.rows.map(a=>a.group)))+pick('museum','馆藏',uniq(s.rows.map(a=>a.museum)))+(s.key==='art'?'':pick('region','地区',regions))+(['jewels','design'].includes(s.key)?pick('decade','年代',uniq(s.rows.map(decade)).sort()):'')+'</div></div><div id="results"></div>'
}
function decade(a){let y=String(a.year).match(/(?:19|20)\d{2}/);return y?Math.floor(Number(y[0])/10)*10+' 年代':''}
function searchView(){return heading('全刊检索','Recherche')+'<div id="catalogueNotice" role="status"></div>'+'<div class="filters">'+input('输入文章编号、标题、正文或关键词')+pick('col','栏目',channels.map(s=>s.name))+'</div><div class="choices suggest">'+['舒淇','莫妮卡','帕特洛','风衣','玫瑰','装饰艺术','椅','京都','柠檬','雕塑'].map(k=>'<button class="chip" data-act="find" data-v="'+k+'">'+k+'</button>').join('')+'</div><div id="results"></div>'}
function shelfView(){
 return heading('我的书房','Bibliothèque')+'<div class="choices">'+['收藏','阅读记录','笔记','改稿'].map(n=>'<button class="chip" data-act="shelf" data-v="'+n+'" aria-pressed="'+(shelf===n)+'">'+n+'</button>').join('')+'</div><div class="filters">'+input('在'+shelf+'中查找')+'</div><div id="results"></div>'
}
function listing(){
 let {key,s}=current;
 let base=key==='shelf'?(shelf==='收藏'?state.saved:shelf==='阅读记录'?state.read:Object.keys(shelf==='改稿'?state.drafts:state.notes)).map(k=>byId[k]).filter(Boolean):s?s.rows:all;
 let terms=searchTerm.trim().split(/\s+/).map(fold).filter(Boolean);
 return base.filter(a=>Object.entries(f).every(([k,v])=>!v||v===(k==='col'?a.s.name:k==='decade'?decade(a):a[k]))&&terms.every(t=>((a.indexed||(a.indexed=fold(a.words)))+(key==='shelf'?fold((state.notes[a.id]||'')+(state.drafts[a.id]||'')):'')).includes(t)))
}
function results(){
 if(!$('#results'))return;let rows=listing();
 let out=rows.slice(0,page);
 $('#results').innerHTML='<div id="textNotice" role="status"></div><p class="count">'+rows.length+' 篇'+'</p>'+(out.length?
 out.map(row).join('')+(out.length<rows.length?'<button class="more" data-act="more">继续翻阅　'+out.length+' / '+rows.length+'　↓</button>':''):
 '<div class="empty">'+(current.key==='shelf'&&!searchTerm?'这里还是空的。读到喜欢的文章时，可以收藏或留下笔记。':'没有找到相符的条目。试试短一点的词，或清除筛选。')+'<br><button data-act="reset">清除筛选</button>　<a href="#index">浏览栏目</a></div>');observeMedia()
}
function me(){
 const p=state.profile||blank();
 return '<div class="narrow">'+heading('我的阅读画像','Mon Carnet')+'<section class="paper"><h3>'+esc([p.gender,p.age,p.area,p.job].filter(Boolean).join('　·　')||'匿名读者')+'</h3>'+[['一直喜欢',p.like],['想多看看',p.try],['阅读品类',p.cats]].map(([name,arr])=>'<p><b>'+name+'</b><br>'+esc(arr.join('　/　')||'尚未选择')+'</p>').join('')+'<a class="primary" href="#profile">修改画像 '+icon('arrow')+'</a></section>'+heading('本机资料','Archives')+
 '<p class="hint">'+(storeOK?'本机浏览器保存个人信息、偏好、进度、笔记与改稿。清除浏览器数据或更换设备可能丢失记录。':'本次浏览器无法持久保存。')+' 导出的文本只含笔记、改稿及收藏标题。此版本没有账户或跨设备同步。</p><div class="actions"><button data-act="export" class="primary">导出阅读手册</button><button data-act="erase">清除本机资料</button></div>'+heading('关于本刊','Colophon')+'<p class="hint">公开阅读版 · '+Object.values(counts).reduce((x,y)=>x+y,0)+' 篇文稿。新刊 32 篇附摄影、剧照与档案图，出处见图注和篇末。另收录 5 篇图文特辑。其余栏目插图为样刊意象图。餐厅与旅行栏目供行前选读，营业、预约及菜单以场所最新信息为准。文中链接会前往外部资料网站。</p></div>'
}
function reader(a){
 const {s}=a;const editor=s===sec.editor;
 const previous=s.rows[a.i-1],next=s.rows[a.i+1];
 const more=paths.map((p,i)=>findPath(i).includes(a)?'<a href="#feature/'+i+'">专题继续读　·　'+p[0]+' ↗</a>':'').join('');
 const links=a.sources?.filter(q=>/^https?:\/\//.test(q.url))||[];
 const refName={art:'馆藏资料',jewels:'珠宝档案',design:'设计出处',journeys:'目的地资料',table:'餐厅档案'}[s.key];
 const edited=state.drafts[a.id];
 const photos=a.chicagoImageId&&/^[\da-f-]+$/i.test(a.chicagoImageId);
 const text=edited?edited.split(/\n+/):a.body;
 const isRecipe=a.group==='料理';
 return '<div class="narrow reading" style="--tone:'+s.tone+';--fs:'+state.font+'"><div class="readerbar"><button data-act="back">'+icon('back')+' 返回</button><a href="#c/'+s.key+'">'+s.no+'　'+s.name+'</a><div><button data-act="font" aria-label="切换字号">Aa</button>'+saveBtn(a)+'</div></div><article class="article">'+eyebrow(a.topic?(a.code?'No. '+a.topic+' / '+a.code:'衣橱实验室　·　'+a.group):editor?(edited?'本机改稿':'总编拟稿'):a.group,s.en)+
 '<h1>'+headline(a)+'</h1><p class="subtitle">'+esc(a.sub)+'</p><div class="tags">'+uniq([a.museum,a.year,a.region,...a.tags]).map(x=>'<button type="button" data-act="tag" data-v="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div>'+
 (links.length&&refName?'<a class="ref" target="_blank" rel="noopener noreferrer" href="'+esc(links[0].url)+'">'+refName+' ↗</a>':'')+
 (photos?'<figure><button data-act="aic">查看芝加哥艺术博物馆开放图像 ↗</button></figure>':'')+
 '<div class="prose '+(isRecipe?'recipe':'')+'">'+text.map((p,i)=>'<p>'+(isRecipe&&i>=2?'<button class="cooked" data-act="cook" aria-label="切换第 '+(i-1)+' 步完成状态" aria-pressed="false"><b>'+('0'+(i-1)).slice(-2)+'</b></button>':'')+esc(p)+'</p>').join('')+'</div>'+ (isRecipe?'<div class="hint">点按步骤序号，勾选本次已完成的步骤。烹调时间需随炉具和食材调整。</div>':'')+
 (a.visitNote?'<aside class="visit"><b>行前一页　·　2026 年 12 月编校</b><p>'+esc(a.visitNote)+'</p></aside>':'')+(more?'<div class="sources">'+more+'</div>':'')+(links.length?'<div class="sources"><small>延伸阅读与资料</small>'+links.map(q=>'<a href="'+esc(q.url)+'" target="_blank" rel="noopener noreferrer">'+esc(q.name||new URL(q.url).hostname)+' ↗</a>').join('')+'</div>':'')+
 (editor?'<details><summary>总编改稿台</summary><textarea rows="14" id="draft" aria-label="改写正文">'+esc(edited||a.body.join('\n\n'))+'</textarea><button class="primary" data-act="draft">保存本机改稿</button>　<button data-act="undo">恢复拟稿</button></details>':'')+
 '<details '+(state.notes[a.id]?'open':'')+'><summary>我的页边笔记</summary><textarea id="note" aria-label="我的页边笔记" rows="4" maxlength="10000" placeholder="记下一处令你停留的细节…">'+esc(state.notes[a.id])+'</textarea><button data-act="note" class="primary">保存笔记</button></details></article><div class="neighbors">'+[previous,next].map((q,i)=>q?'<a href="#r/'+q.id+'"><small>'+(i?'下一篇 →':'← 上一篇')+'</small>'+esc(q.title)+'</a>':'<div></div>').join('')+'</div></div>'
}
let returnList='',scrolls={},previousHash='';
let installEvent=null;
window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault();installEvent=e;
 if($('#pwa #systemInstall'))$('#systemInstall').hidden=false;
});
window.addEventListener('appinstalled',()=>{
 installEvent=null;
 if($('#pwa').open)$('#pwa').close();
 notify('美感札记已添加');
});
function guide(){
 const c=$('#pwa'),installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 c.innerHTML='<button data-act="closeInstall" aria-label="关闭安装说明">'+icon('close')+'</button><img src="icon-192.png" alt=""><i>Le Carnet</i><h2>'+(installed?'已在独立窗口阅读':'把美感札记放到主屏幕')+'</h2>'+
 '<p class="installLead">从主屏幕上的图标打开本刊。阅读画像、笔记与收藏只保存在当前设备的浏览器里。</p>'+
 '<button id="systemInstall" class="primary" data-act="systemInstall" '+(installEvent&&!installed?'':'hidden')+'>安装美感札记</button>'+
 '<h3>iPhone · Safari</h3><p>在 Safari 中打开本页，轻点「共享」，选择「添加到主屏幕」。如果看到「作为网页 App 打开」，请开启，再点「添加」。</p>'+
 '<h3>安卓 · Chrome</h3><p>用 Chrome 打开本页，点右上角菜单，选择「安装并创建快捷方式」或「添加到主屏幕」，按提示安装。</p>'+
 '<h3>从微信打开时</h3><p>先点右上角菜单，选择在系统浏览器中打开。首次打开请联网，新刊可在篇首点「离线保存图文」，其他插图需加载后才能离线查看。</p>'+
 '<button class="linkcopy" data-act="appurl">复制阅读网址</button>';
 c.showModal();
}
async function copyAddress(){
 const url=new URL('read.html',document.baseURI).href;
 try{await navigator.clipboard.writeText(url);$('.linkcopy').textContent='已复制阅读网址'}
 catch{const t=document.createElement('input');t.readOnly=true;t.value=url;t.setAttribute('aria-label','阅读网址');$('.linkcopy').replaceWith(t);t.select()}
}

function longRead(a) {
 let special=editions[a.layout],secName=a.s.name;
 const set=special.sections;
 const num=i=>String(i+(a.layout==='02-001'||a.layout==='02-002'?0:1)).padStart(2,'0');
 const doc=set.map((c,i)=>{
  const media=pos=>c.media.filter(m=>m.after===pos).map(artFigure).join('');
  return '<section id="passage-'+i+'" class="passage">'+(c.title?'<h2><i>'+num(i)+'</i>'+esc(c.title)+'</h2>':'')+media(0)+c.p.map((p,j)=>'<p class="'+(special.emph.includes((i+1)+'.'+(j+1))?'pull':'')+'">'+esc(p)+'</p>'+media(j+1)).join('')+'</section>'
 }).join('');
 const sources=special.refs.filter(x=>/^https?:\/\//.test(x.url));
 const next=all.find(q=>q.layout===editionOrder[(editionOrder.indexOf(a.layout)+1)%editionOrder.length]);
 return '<div class="reading featureRead narrow" style="--fs:'+state.font+';--tone:'+special.color+';--deep:'+special.ink+'"><div class="readerbar"><button data-act="back">'+icon('back')+' 返回</button><a href="#c/'+a.s.key+'">'+esc(secName)+' · '+a.layout+'</a><div><button data-act="font" aria-label="切换字号">Aa</button>'+saveBtn(a)+'</div></div>'+
 '<article class="article"><div class="featureHead"><em>'+esc(special.en)+'</em><h1>'+esc(special.title)+'</h1><p class="subtitle">'+esc(special.sub)+'</p></div><figure class="opening">'+opening(a.layout)+' alt="'+esc(special.coverCap)+'"><figcaption>'+esc(special.coverCredit)+'</figcaption></figure>'+
 '<details class="chapters"><summary>本篇目录</summary>'+set.map((c,i)=>'<button data-act="jump" data-i="'+i+'"><i>'+num(i)+'</i>'+esc(c.title||'序章')+'</button>').join('')+'</details>'+doc+
 '<div class="ending"><i>Fin.</i></div>'+
 (special.archive.length?'<section class="archive"><h3>图版与档案</h3>'+special.archive.map(t=>'<p>'+esc(t)+'</p>').join('')+'</section>':'')+
 (special.note?'<p class="hint">'+esc(special.note)+'</p>':'')+
 '<details><summary>资料与图源</summary><div class="sources">'+sources.map(z=>'<a href="'+esc(z.url)+'" target="_blank" rel="noopener noreferrer">'+esc(z.name)+' · '+esc(z.publisher||'原文')+' ↗</a>').join('')+'</div></details>'+
 '<details '+(state.notes[a.id]?'open':'')+'><summary>我的页边笔记</summary><textarea id="note" aria-label="我的页边笔记" rows="4" maxlength="10000" placeholder="记下一处令你停留的细节…">'+esc(state.notes[a.id])+'</textarea><button class="primary" data-act="note">保存笔记</button></details></article><div class="neighbors"><a href="#home">本期目录</a><a href="#r/'+next.id+'">下一篇 · '+esc(editions[next.layout].label)+'</a></div></div>'
}
// The public article number is a permanent alias. Shelf entries and notes use the original uid.
function newCover(a,reason){
 const s=a.s, d=a.story;
 const heroPhoto=d.code==='02-005'?currentCover:storyThumb(a);
 return '<article class="hero currentIssue '+s.key+'" style="--tone:'+s.tone+'"><a class="stage" href="'+folioURL(a)+'" aria-label="'+esc(a.title)+'"><img fetchpriority="high" src="'+heroPhoto+'" data-large="stories/'+esc(d.cover)+'" alt=""><div>'+s.en+'</div><small class="credit">'+(d.code==='02-005'?'《重庆森林》剧照':'图源见内页')+'</small></a>'+
 '<div class="lead">'+eyebrow(d.code+'　/　'+s.name,reason||'Vol. '+folioBatch(d.batch))+'<a href="'+folioURL(a)+'"><h1>'+headline(a)+'</h1></a><p>'+esc(d.dek)+'</p><a class="readmore" href="'+folioURL(a)+'">阅读全文 '+icon('arrow')+'</a><div class="switch"><span>0'+(heroIndex+1)+'　 /　 03</span><button aria-label="上一封面" data-act="hero" data-inc="-1">'+icon('back')+'</button><button aria-label="下一封面" data-act="hero" data-inc="1">'+icon('arrow')+'</button></div></div></article>';
}
function storyCard(a){
 const t=a.story;
 return '<a class="card storyCard" href="'+folioURL(a)+'"><div class="crop"><img loading="lazy" decoding="async" src="'+storyThumb(a)+'" alt=""></div><div>'+eyebrow(a.s.name,'№ '+t.code)+'<h3>'+esc(a.title)+'</h3><p>'+esc(a.sub)+'</p></div></a>'
}
function storyRow(a){
 const d=a.story;
 return '<article class="row storyRow" style="--tone:'+a.s.tone+'"><a href="'+folioURL(a)+'"><img loading="lazy" decoding="async" width="110" height="88" src="'+storyThumb(a)+'" alt=""><div><small>'+d.code+'　·　'+a.s.name+'　·　约 '+d.minutes+' 分钟</small><h3>'+esc(a.title)+'</h3><p>'+esc(a.sub)+'</p></div></a>'+saveBtn(a)+'</article>';
}
function storyCatalog(id){
 const volume=/^[1-4]$/.test(id)?+id:0;
 const groups=[4,3,2,1].filter(n=>!volume||n===volume);
 return '<div class="volumes"><div class="volumeTitle"><div><em>Le Carnet　/　I – IV</em><h1>新刊长读</h1></div><a href="#search" aria-label="搜索全刊">'+icon('search')+' 搜索</a></div>'+
 '<div class="volumeLinks">'+[0,4,3,2,1].map(n=>'<a href="#stories'+(n?'/'+n:'')+'" '+(n===volume?'aria-current="page"':'')+'>'+(n?'第'+('〇一二三四'[n])+'辑':'全部 32 篇')+'</a>').join('')+'</div>'+
 groups.map(n=>'<section>'+heading('第'+('〇一二三四'[n])+'辑','Vol. '+folioBatch(n))+
 storyCodes.map(byNumber).filter(a=>a.story.batch===n).map(storyRow).join('')+'</section>').join('')+'</div>';
}
function sourceLink(url,label){
 return /^https?:\/\//i.test(url)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>':esc(label);
}
function photoPlate(p,idx){
 const lead=idx===0;
 return '<figure class="storyPlate" style="--natural:'+p.w+'px"><button type="button" class="plateButton" data-act="inspect" data-i="'+idx+'" aria-label="放大查看第 '+(idx+1)+' 张图片"><img width="'+p.w+'" height="'+p.h+'" alt="'+esc(p.cap)+'" decoding="async" '+(lead?'fetchpriority="high"':'loading="lazy"')+' src="stories/'+esc(p.file)+'"></button>'+
 '<figcaption><span class="plateNo">'+String(idx+1).padStart(2,'0')+'</span><span>'+esc(p.cap)+'<small>'+sourceLink(p.url,p.credit)+'</small></span></figcaption></figure>';
}
function storyBar(a){
 return '<div class="readerbar"><button data-act="back">'+icon('back')+' 返回</button><a href="#c/'+a.s.key+'">'+esc(a.s.name)+' · '+a.story.code+'</a><div><button data-act="font" aria-label="切换字号">Aa</button>'+saveBtn(a)+'</div></div>';
}
function storyHeader(a){
 const d=a.story;
 return '<div class="featureHead"><em>'+a.s.en+'　/　Vol. '+folioBatch(d.batch)+'</em><div class="storySlug">'+esc(d.slug)+'</div><h1>'+esc(a.title)+'</h1><p class="subtitle">'+esc(a.sub)+'</p></div>';
}
function storyLoading(a){
 return '<div class="narrow featureRead storyRead" style="--tone:'+a.s.tone+';--deep:'+a.s.tone+'">'+storyHeader(a)+'<p role="status" class="fetchStory">正在翻开图文…</p><a href="#stories">返回新刊目录</a></div>';
}
function readingGuide(code){
 const group=code.slice(0,2);
 if(code==='08-051')return '这份家常食谱尚未经过实厨试做。';
 if(code==='08-002')return '本文依据公开资料写成，含想象场景。餐厅会随季节更换菜品。';
 if(code==='08-003')return '本文依据公开访谈与历年餐单写成，家常做法为创作设想。预约前请先查看餐厅的营业公告。';
 if(code==='04-031')return '文末对话为虚构。';
 if(code==='05-001')return '文中舞会场景为虚构。';
 return ({'02':'人物与角色的经历请分别阅读。','03':'本篇为文学随笔，含虚构情节。','04':'本文从服装与场景出发，呈现一种观看影片的角度。','05':'珠宝的年代、材质及收藏记录可查阅下方档案。','06':'生活场景为文学设想，设计资料见下方图录。','07':'这趟纸上旅行取材于图像与文献。开放时间和参观安排请以场馆公告为准。','08':'本文依据公开资料写成。历年菜式仅供赏读，菜单以餐厅当季供应为准。','09':'图像细节与史料可参阅下方馆藏记录。'})[group]||'';
}
function expanded(a){
 const s=a.s,story=stories.get(a.story.code), sections=story.sections.length?story.sections:[{start:0,title:''}];
 const number=i=>String(i+1).padStart(2,'0');
 const media=n=>story.photos.map((pic,i)=>pic.after===n?photoPlate(pic,i):'').join('');
 const chapters=story.sections.length?'<details class="chapters"><summary>本篇目录　·　'+sections.length+' 节</summary>'+
 sections.map((c,i)=>'<button data-act="jump" data-i="'+i+'"><i>'+number(i)+'</i>'+esc(c.title)+'</button>').join('')+'</details>':'';
 const prose=sections.map((c,i)=>{
   const until=sections[i+1]?.start??story.paras.length;
   return '<section class="passage" id="passage-'+i+'">'+(c.title?'<h2><i>'+number(i)+'</i>'+esc(c.title)+'</h2>':'')+
   story.paras.slice(c.start,until).map((p,j)=>'<p>'+esc(p)+'</p>'+media(c.start+j+1)).join('')+'</section>'
 }).join('');
 const attribution=story.refs.length?'<details class="refList"><summary>资料与出处　·　'+story.refs.length+'</summary><div class="sources">'+story.refs.map(q=>sourceLink(q.url,q.name||q.url)).join('')+'</div></details>':'';
 const localDraft=state.drafts[a.id];
 const editor=s===sec.editor?'<details '+(localDraft?'open':'')+'><summary>总编改稿台'+(localDraft?'　·　已保存本机改稿':'')+'</summary><textarea rows="14" id="draft" aria-label="改写正文">'+esc(localDraft||story.paras.join('\n\n'))+'</textarea><button class="primary" data-act="draft">保存本机改稿</button>　<button data-act="undo">恢复原稿</button></details>':'';
 const recipe=story.code==='08-051'?'<details><summary>厨房备忘　·　两人份</summary><div class="prose recipe">'+[
  '细干面 160 克、小葱 65 克、菜籽油 30 毫升、清水 1.5 升、生抽 20 毫升、老抽 4 毫升、白糖 5 克。',
  '把生抽、老抽和白糖拌匀。小葱洗净擦干，切成四厘米长的段，葱白和葱绿分开放，粗葱白顺长剖开。',
  '小锅冷油放葱白，小火约 4 分钟。葱白透黄时放葱绿，另起一锅烧水。',
  '葱绿小火再煎约 6 至 8 分钟，勤翻动。葱叶呈浅栗色时关火，趁余温未将细葱煎黑，赶快捞净摊开。',
  '葱油稍放凉后舀进酱碗搅匀。水开下面，照包装时间提早半分钟尝面，无白芯仍弹牙时捞出沥干，趁热拌匀，临上桌再搁脆葱。'
 ].map((t,i)=>'<p>'+(i?'<button class="cooked" data-act="cook" aria-label="标记第 '+i+' 步" aria-pressed="false"><b>'+number(i-1)+'</b></button>':'')+esc(t)+'</p>').join('')+'</div></details>':'';
 const next=byNumber(storyCodes[(storyCodes.indexOf(story.code)+1)%storyCodes.length]);
 const note='<details '+(state.notes[a.id]?'open':'')+'><summary>我的页边笔记</summary><textarea id="note" aria-label="我的页边笔记" rows="4" maxlength="10000" placeholder="记下一处令你停留的细节…">'+esc(state.notes[a.id])+'</textarea><button data-act="note" class="primary">保存笔记</button></details>';
 const tags=uniq([a.museum,a.year,a.region,...a.tags]).map(x=>'<button type="button" data-act="tag" data-v="'+esc(x)+'">'+esc(x)+'</button>').join('');
 const more=paths.map((p,i)=>findPath(i).includes(a)?'<a href="#feature/'+i+'">专题继续读　·　'+p[0]+' ↗</a>':'').join('');
 const offline='serviceWorker' in navigator&&window.isSecureContext?'<button data-act="offline" class="downloadStory">离线保存图文</button>':'';
 return '<div class="reading featureRead storyRead narrow" style="--fs:'+state.font+';--tone:'+s.tone+';--deep:'+s.tone+'">'+storyBar(a)+'<article class="article" data-story="'+story.code+'">'+storyHeader(a)+
 '<div class="folioTools"><a href="#stories/'+story.batch+'">第'+('〇一二三四'[story.batch])+'辑</a><span>约 '+a.story.minutes+' 分钟</span><button data-act="copyStory">复制链接</button>'+offline+'</div>'+
 media(0)+chapters+prose+'<div class="ending"><i>Fin.</i></div>'+
 '<aside class="articleNote">'+esc(readingGuide(story.code))+'</aside>'+
 (a.visitNote?'<aside class="visit"><b>行前一页　·　2026 年 12 月编校</b><p>'+esc(a.visitNote)+'</p></aside>':'')+
 '<div class="tags">'+tags+'</div>'+(more?'<div class="sources">'+more+'</div>':'')+recipe+attribution+editor+note+
 '</article><div class="neighbors"><a href="#stories">新刊目录</a><a href="'+folioURL(next)+'"><small>下一篇 →</small>'+esc(next.title)+'</a></div></div>';
}
function inspectPhoto(a,i){
 const item=stories.get(a.story.code).photos[+i];
 let dialog=$('#imageView');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='imageView';dialog.setAttribute('aria-label','查看大图');
  document.body.appendChild(dialog);
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>{dialog.innerHTML='';document.body.classList.remove('imageOpen')});
 }
 dialog.innerHTML='<button aria-label="关闭大图" data-act="dismiss">'+icon('close')+'</button><figure><img alt="'+esc(item.cap)+'" src="stories/'+esc(item.file)+'"><figcaption>'+esc(item.cap)+'<br>'+sourceLink(item.url,item.credit)+'</figcaption></figure>';
 dialog.showModal();document.body.classList.add('imageOpen')
}
async function copyStory(a){
 const url=new URL('stories.html'+folioURL(a),document.baseURI).href;
 try{await navigator.clipboard.writeText(url);notify('已复制本篇链接')}
 catch{window.prompt('复制本篇链接',url)}
}
async function keepStory(a,b){
 const d=stories.get(a.story.code);
 b.disabled=true;b.textContent='正在保存…';
 try{
  const store=await caches.open('carnet-static-'+document.documentElement.dataset.issue);
  const files=['stories/'+d.code+'.json','lite/story-'+d.code+'.webp',...d.photos.map(p=>'stories/'+p.file)];
  for(const path of files){
   if(await store.match(path))continue;
   const r=await fetch(path,{cache:'force-cache'});
   if(!r.ok||r.redirected||r.headers.get('content-type')?.includes('text/html'))throw Error('missing');
   await store.put(path,r)
  }
  if(!navigator.serviceWorker.controller)await Promise.race([navigator.serviceWorker.ready,new Promise((_,bad)=>setTimeout(bad,8000))]);
  b.textContent='已保存到本机';notify('图文已保存，可从书房的阅读记录打开')
 }catch{b.textContent='重试离线保存';notify('未能完整保存，请联网后重试');b.disabled=false}
}

function frontPage(){
 const has=personalReady&&(state.profile.cats.length+state.profile.like.length+state.profile.try.length),personalPicks=has?personal(12):FIRST.picks.map(k=>({a:byId[k]}));
 let series=editionOrder.map(l=>all.find(a=>a.layout===l));
 const chosen=has?personalPicks.slice(0,3):['02-005','07-004','05-004'].map(code=>({a:byNumber(code)}));
 const item=chosen[heroIndex]||chosen[0],folders=new Set();
 const highlights=['04-004','06-004','07-004'].filter(code=>code!==item.a.story?.code);
 if(highlights.length<3)highlights.push('09-004');
 const rest=[...personalPicks,...all.map(a=>({a}))].filter(q=>q.a&&q.a!==item.a&&!highlights.includes(q.a.story?.code)&&!folders.has(q.a.s)&&!q.a.layout&&folders.add(q.a.s)).slice(0,6);
 return '<div class="ticker"><a href="#stories" class="fresh">新刊　32 篇</a><a href="#profile">01　阅读画像</a>'+channels.map(s=>'<a href="#c/'+s.key+'">'+s.no+'　'+s.name+'</a>').join('')+'</div>'+cover(item.a.s,item.a,item.reason)+
 heading('新刊选读','À découvrir','stories','全部 32 篇')+'<div class="cards highlights">'+highlights.map(code=>storyCard(byNumber(code))).join('')+'</div>'+
 heading('图文特辑','Grand format')+'<div class="longlist">'+series.map(a=>row(a)).join('')+'</div>'+
 heading(has?'为你选读':'编辑选读','À la une','index','全部栏目')+'<div class="cards">'+rest.map(y=>card(y.a,y.reason)).join('')+'</div>'+features()
}

function paint(){
 let hash=address();
 const [route,link]=hash.split('/'),entry=route==='r'?linkID(link):link;
 if((route==='c'&&!channels.some(s=>s.key===entry))||(route==='r'&&!Object.hasOwnProperty.call(byId,entry))){
  hash='index';
  history.replaceState(null,'','#index')
 }
 const [key,id]=hash.split('/'),a=key==='r'?byId[entry]:null,s=key==='c'&&sec[id]?.i?sec[id]:null;
 if(last)scrolls[last]=window.scrollY;
 if(!a&&['c','search','shelf','index','home','feature','stories'].includes(key))returnList=hash;
 if(!a&&previousHash!==hash){page=16;searchTerm='';f={};previousHash=hash;
  if(key==='search'&&id){try{searchTerm=decodeURIComponent(id)}catch{searchTerm=''}}
 }
 current={key,a,s};last=hash;
 document.title=(a?.title||s?.name||(key==='stories'?'新刊长读':'美感札记'))+' · Le Carnet';
 if(key==='profile'){
  step=0;form=JSON.parse(JSON.stringify(state.profile||blank()));app.innerHTML=profile()
 }else{
  if(!state.profile){state.profile=blank();persist()}
  if(a){state.read=[a.id,...state.read.filter(id=>id!==a.id)].slice(0,500);persist()}
  if(a?.story){
   app.innerHTML=shell(expanded(a),'index');
   window.scrollTo(0,0);
   const chapter=Number(hash.split('/')[2]);
   if(Number.isInteger(chapter)&&chapter>0)document.getElementById('passage-'+(chapter-1))?.scrollIntoView();
   return;
  }
  if(editions[a?.layout]){app.innerHTML=shell(longRead(a),'index');window.scrollTo(0,0);return}
  app.innerHTML=shell(a?reader(a):key==='stories'?storyCatalog(id):key==='feature'&&Number.isInteger(+id)&&paths[+id]?feature(+id):s?channel(s):key==='index'?indexView():key==='search'?searchView():key==='shelf'?shelfView():key==='me'?me():home(),a||s?'index':key==='stories'?'home':key);
  results();
 }
 window.scrollTo(0,a||key==='profile'?0:(scrolls[hash]||0))
}
function resetFilters(){searchTerm='';f={};page=16;if($('#q'))$('#q').value='';document.querySelectorAll('[data-filter]').forEach(o=>o.value='');results()}
function downloadNotes(){
 const t=['# 美感札记 · 我的手册','## 收藏',...state.saved.map(id=>byId[id]?.title||id)];
 for(let [key,name] of [['notes','笔记'],['drafts','改稿']]){t.push('## '+name);for(let [id,v] of Object.entries(state[key]))t.push('### '+(byId[id]?.title||(allowedKey(asSection(id))?id:'已下架内容')),v)}
 const a=document.createElement('a');a.download='美感札记-我的手册.txt';a.href=URL.createObjectURL(new Blob(['\ufeff'+t.join('\n\n')],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6000)
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='setup')return;e.preventDefault();
 if(step===2){state.profile=form;persist();heroIndex=0;scrolls.home=0;go('home');return}
 step++;app.innerHTML=profile();window.scrollTo(0,0)
});
document.addEventListener('input',e=>{
 const o=e.target;if(o.id==='q'){searchTerm=o.value;page=16;results();searchText()}
 else if(o.name==='area'||o.name==='job')form[o.name]=o.value
});
document.addEventListener('change',e=>{
 if(e.target.dataset.filter){f[e.target.dataset.filter]=e.target.value;page=16;results()}
});
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return;let {act,k,v,id,inc,i}=b.dataset;let {a}=current;
 if(k){
  if(Array.isArray(form[k]))form[k]=form[k].includes(v)?form[k].filter(q=>q!==v):[...form[k],v];
  else form[k]=form[k]===v?'':v;
  for(let x of document.querySelectorAll('[data-k="'+k+'"]'))x.setAttribute('aria-pressed',String(Array.isArray(form[k])?form[k].includes(x.dataset.v):form[k]===x.dataset.v));return
 }
 switch(act){
 case 'retry':render();break;
 case 'reindex':searchText();break;
 case 'inspect':inspectPhoto(a,i);break;
 case 'dismiss':$('#imageView')?.close();break;
 case 'copyStory':copyStory(a);break;
 case 'offline':keepStory(a,b);break;
 case 'install':guide();break;
 case 'closeInstall':$('#pwa').close();break;
 case 'systemInstall':if(installEvent){installEvent.prompt();installEvent=null;b.hidden=true}break;
 case 'appurl':copyAddress();break;
 case 'play':setMovie(b,b.getAttribute('aria-pressed')!=='true',true);break;
case 'jump':b.closest('details').open=false;document.getElementById('passage-'+i)?.scrollIntoView({behavior:'smooth'});break;
 case 'skip':if(state.profile)go('me');else{state.profile=blank();persist();go('home')}break;
 case 'prevstep':step--;app.innerHTML=profile();window.scrollTo(0,0);break;
 case 'cook':{let yes=b.getAttribute('aria-pressed')==='true';b.setAttribute('aria-pressed',String(!yes));break}
 case 'hero':heroIndex=(heroIndex+Number(inc)+3)%3;app.innerHTML=shell(home(),'home');observeMedia();break;
 case 'back':go(returnList||(a.story?'stories':'c/'+a.s.key));break;
 case 'tag':go('search/'+encodeURIComponent(v));break;
 case 'find':$('#q').value=v;searchTerm=v;page=16;results();searchText();break;
 case 'shelf':shelf=v;f={};page=16;searchTerm='';render();break;
 case 'more':page+=24;results();break;
 case 'reset':resetFilters();break;
 case 'save':{
  let saved=state.saved.includes(id);
  state.saved=saved?state.saved.filter(x=>x!==id):[id,...state.saved];
  if(persist())notify(saved?'已取消收藏':'已收进书房');b.outerHTML=saveBtn(byId[id]);if(current.key==='shelf')results();break
 }
 case 'font':state.font=state.font===1?1.15:state.font===1.15?1.3:1;persist();$('.reading').style.setProperty('--fs',state.font);break;
 case 'note':{const t=$('#note').value.trim();if(t)state.notes[a.id]=t;else delete state.notes[a.id];if(persist())notify(t?'笔记已保存':'笔记已清空');break}
 case 'draft':if($('#draft').value.trim()){state.drafts[a.id]=$('#draft').value.trim();if(persist())notify('改稿已保存在本机');render()}break;
 case 'undo':if(confirm('确认删除这篇的本机改稿？')){delete state.drafts[a.id];persist();render()}break;
 case 'aic':{let img=new Image();img.alt=a.title;img.referrerPolicy='no-referrer';img.onerror=()=>{img.replaceWith(document.createTextNode('暂时无法载入，请从文末资料访问馆藏页。'))};img.src='https://www.artic.edu/iiif/2/'+a.chicagoImageId+'/full/843,/0/default.jpg';b.replaceWith(img);break}
 case 'export':Promise.all(uniq([...state.saved,...Object.keys(state.notes),...Object.keys(state.drafts)].map(asSection)).map(needSection)).then(downloadNotes).catch(downloadNotes);break;
 case 'erase':if(confirm('将清除本机画像、收藏、阅读记录、笔记及改稿。确定继续吗？')){state={profile:null,saved:[],read:[],notes:{},drafts:{},font:1};persist();go('profile')}break;
 }
});
init();
if('serviceWorker' in navigator&&window.isSecureContext)document.addEventListener('DOMContentLoaded',async()=>{
 try{
  const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
  if(navigator.serviceWorker.controller && !reg.installing && !reg.waiting && 'caches' in window && !await caches.has('carnet-app-reader-'+document.documentElement.dataset.issue))await reg.update();
 }catch{}
},{once:true});


