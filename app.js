'use strict';
const $=s=>document.querySelector(s), app=$('#app'), zoom=$('#zoom');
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
 ['muse','缪斯来信','Correspondances','jewels','从纸上的第一笔，到每一面点亮的屏幕。','#845062']
].map(([key,name,en,image,intro,tone],i)=>({key,name,en,image,intro,tone,no:('0'+(i+1)).slice(-2),i}));
const sec=Object.fromEntries(sections.map(s=>[s.key,s])), channels=sections.slice(1);
const fold=x=>String(x).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f·•・〈〉《》「」'’“”"\s]/g,'');
const art=x=>'images/'+x+'.webp';
const symbols={home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3Z',menu:'M4 3h6v8H4zM14 3h6v5h-6zM4 15h6v6H4zM14 12h6v9h-6z',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',save:'M5 3h14v18l-7-4-7 4z',profile:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0',arrow:'M3 12h18m-7-6 7 6-7 6',back:'M21 12H3m7-6-7 6 7 6',close:'M5 5l14 14M5 19 19 5',expand:'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6'};
const icon=(n,fill=false)=>'<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[n]+'"/></svg>';
const styles={'古典浪漫':'浪漫|复古|古典|法式|花|玫瑰|丝绒|蕾丝|粉红','清冷极简':'极简|冷|留白|白色|素净|简洁|黑白|简约','东方意趣':'东方|中式|江南|漆|和服|中国|水墨|园林|窑|日本','都会利落':'城市|街|通勤|职场|西装|都会|风衣|都市','复古摩登':'复古|年代|旧|怀旧|红唇|好莱坞|装饰艺术|电影','自然松弛':'自然|海|树|木|旅行|乡间|植物|山|棉麻','华丽戏剧':'华丽|宫|钻|宝石|金|戏剧|奢|舞|礼服','先锋实验':'实验|解构|装置|几何|现代|先锋|未来|抽象|塑料','手作肌理':'手工|镶|针|编|雕|纺织|纹|陶|工艺'};
const categories=[['风格肖像','电影明星','电视剧明星','音乐人','模特','网络创作者 / 网红','艺术家'],['总编手记','杂文','散文','审美实验'],['银幕美衣','衣服','首饰','包包','化妆品'],['珠宝','项链','耳环','胸针','戒指','手镯'],['家居','家具','家装设计','居家收藏品'],['小众景点','豪华酒店'],['餐厅','料理'],['绘画','雕塑','其他馆藏'],['壁纸','插画']];
const catMap={'风格肖像':'*','电影明星':'电影演员','电视剧明星':'电视演员','网络创作者 / 网红':'网络创作者','总编手记':'手记','银幕美衣':'*','珠宝':'*','家居':'*','其他馆藏':'其他','耳环':'耳环|耳饰|耳坠|耳夹','手镯':'手镯|手链|腕','戒指':'戒指|指环','家装设计':'家装设计','居家收藏品':'收藏|器物|花瓶|器皿','包包':'包包|手袋|挎包|皮包','衣服':'衣服|衬衫|上衣|西装|裙|外套','化妆品':'化妆品|唇膏|妆容|口红'};
let state={profile:null,saved:[],read:[],notes:{},drafts:{},font:1};
let storeOK=true;
try{Object.assign(state,JSON.parse(localStorage.getItem('carnet-v1')||'{}'))}catch{storeOK=false}
let timer;
function notify(msg){$('#notice').textContent=msg;$('#notice').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#notice').classList.remove('show'),2400)}
function persist(){try{localStorage.setItem('carnet-v1',JSON.stringify(state));storeOK=true;return true}catch{storeOK=false;notify('浏览器未能保存，请用「我的」导出笔记');return false}}
const blank=()=>({gender:'',age:'',area:'',job:'',like:[],try:[],cats:[]});
let form,step,all=[],byId={},current={},last='',page=16,searchTerm='',f={},shelf='收藏',heroIndex=0;
let plates={},plateNo=0;
const boardLabels=['圣诞序曲 · 十封来信','圣诞原作 · 珍珠色的夜晚','圣诞雾绘 · 云母般的微光','粉白法式公寓 · 双屏','粉白法式公寓 · 锁屏','漏窗里的四程路 · 三种陈列','江南园林 · 双屏','江南园林 · 锁屏','螺钿的夜潮 · 三种陈列','东方器物 · 双屏','东方器物 · 锁屏','雪城篇 · 双屏'];
const boards={id:'boards',code:'boards',title:'七辑作品，十二张总览',sub:'合辑陈列室 · 从一面屏幕，到一组相互呼应的颜色',s:sec.muse,i:-1,group:'合辑',tags:['陈列','组画'],items:[[1940,1848],[1940,1848],[1940,1848],[1570,3970],[1940,1848],[2250,1160],[1570,3970],[1940,1848],[2250,1160],[1570,3970],[1940,1848],[2552,1338]].map(([w,h],i)=>({w,h,label:boardLabels[i]})),meta:['合辑陈列室'],body:['把这七辑摊在一张长桌上，我才看清一束光走了多远。最先在玻璃球里亮起来，那时小得只够照见一棵树。后来经过公寓，百叶窗把它裁成一条一条，斜斜搁在粉墙上。','再往江南，光穿过漏窗，碎在一尾鱼的脊背上。直到最后，有人用一小片贝壳接住它，嵌进一只黑漆盘。熄了灯，轻轻转一下盘子，它还在。']};
boards.words=[boards.title,...boardLabels].join(' ');boards.indexed=fold(boards.words);byId.boards=boards;
// A feature's catalog number is independent of its place in the current issue.
const editions=window.SPECIALS;
const editionOrder=['05-009','04-001','02-001','02-002','02-057'];
function init(){
 const groups=uniq(sec.jewels&&window.CARNET.jewels.map(a=>a.group));categories[3]=uniq([...categories[3],...groups]);
 channels.forEach(s=>{
  let entries=window.CARNET[s.key]||[];
  if(s===sec.portraits){
   entries=entries.map((item,i)=>({...item,folio:i+1})).sort((a,b)=>Number(!!editions[b.layout])-Number(!!editions[a.layout]));
  }
  s.rows=entries.map((item,i)=>{
   const a={...item,s,i,id:item.uid||s.key+'-'+(i+1)};
   a.meta=[a.group,a.museum,a.region,a.year].filter(Boolean);
   a.words=[s.name,a.title,a.sub,a.code,...a.meta,...a.tags,...a.body].join(' ').toLowerCase();
   a.indexed=fold(a.words);byId[a.id]=a;all.push(a);return a
  });
 });
 window.addEventListener('hashchange',render);history.scrollRestoration='manual';render()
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
const logo='<a href="#home" class="logo"><img src="monogram.svg" alt="">美感札记<i>Le Carnet</i></a>';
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
 return '<main class="gate"><div class="front"><div class="fronttop"><span>私人美学读本</span><span>№ 01　/　10</span></div><div class="mast"><i>Le Carnet</i><h1>美感札记</h1><p>衣 饰　·　居 所　·　远 方　·　艺 术</p></div></div><div class="intro"><div class="stepbar"><span>0'+(step+1)+'　/　03</span><span class="track"><i style="width:'+((step+1)*100/3)+'%"></i></span><button data-act="skip">'+(state.profile?'放弃修改':'跳过，直接阅读')+' ↗</button></div><h2>'+heading+'</h2><p class="hint">'+hint+'</p><form id="setup">'+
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
 const portrait=editions[a.layout],haute=a.layout==='05-009';
 return '<article class="hero '+s.key+(haute?' haute':'')+'" style="--tone:'+(portrait?portrait.ink:s.tone)+'"><div class="stage"><img src="'+(portrait?editions[a.layout].cover:s===sec.muse?smallImage(a):art(s.image))+'" alt=""><div>'+s.en+'</div>'+(portrait?'<small class="credit">'+(haute?'本刊插画':'本刊意象图')+'</small>':s!==sec.muse?'<small class="credit">栏目意象图</small>':'')+'</div><div class="lead">'+eyebrow('Nº '+s.no+'　/　'+s.name,reason||'Sélection')+'<a href="#r/'+a.id+'"><h1>'+(haute?'一九二九年，<br>晚饭以前':headline(a))+'</h1></a><p>'+(portrait?esc(portrait.sub):esc(a.body[0].slice(0,66))+(a.body[0].length>66?'…':''))+'</p><a class="readmore" href="#r/'+a.id+'">阅读全文 '+icon('arrow')+'</a><div class="switch"><span>0'+(heroIndex+1)+'　 /　 03</span><button aria-label="上一封面" data-act="hero" data-inc="-1">'+icon('back')+'</button><button aria-label="下一封面" data-act="hero" data-inc="1">'+icon('arrow')+'</button></div></div></article>'
}
function card(a,reason=''){
 const s=a.s;
 return '<a class="card" href="#r/'+a.id+'"><div class="crop"><img loading="lazy" src="'+(editions[a.layout]?editions[a.layout].cover:s.key==='muse'?smallImage(a):art(s.image))+'" alt=""><i>'+s.no+'</i></div>'+eyebrow(s.name,reason||a.group)+'<h3>'+esc(a.title)+'</h3><p>'+esc(a.sub)+'</p></a>'
}
function smallImage(a){return a===boards?art('jewels'):'data:image/webp;base64,'+window.MINIS[a.code]}
const paths=[
 ['给红色留多少地方','La couleur','couture','从一颗扣子到整件大衣，颜色的分量要用面积来称。',[['editor','给一抹红'],['screen','驼色外套'],['portraits','让红色从边缘'],['art','红衣男孩'],['screen','红唇和红毛衣']]],
 ['一枚耳坠的独白','Le bijou','atelier','顺着耳垂往下看，脸、颈项与衣领，共同决定了首饰的尺寸。',[['portraits','一只耳坠'],['jewels','耳环|耳饰|耳坠'],['screen','腮红和耳环'],['muse','一只耳环|单只耳环']]],
 ['空椅子，满房间','La chambre','salon','从一间屋子的空处入手，读懂主人希望人怎样相处。',[['editor','一把椅子'],['design','Louis Ghost'],['art','^卧室'],['journeys','旧朝仓家住宅'],['muse','等人坐的藤椅']]],
 ['花开在桌上','Les fleurs','objets','一束花从领口走到枝头，最后只剩碗里的一缕香。',[['portraits','弗里达'],['art','^鸢尾花'],['editor','花谢'],['journeys','秘密花园'],['table','桂花糖芋苗']]]
];
const pathCache={};const findPath=i=>pathCache[i]||(pathCache[i]=paths[i][4].map(([s,re])=>{let pattern=new RegExp(re,'i');return sec[s].rows.find(a=>pattern.test(a.title))}).filter(Boolean));
function features(){
 return heading('一起读','Dossiers')+'<div class="paths">'+paths.map(([title,en,img,line],i)=>'<a href="#feature/'+i+'"><img src="'+art(img)+'" loading="lazy" alt=""><div><em>'+en+'</em><h3>'+title+'</h3><p>'+line+'</p></div></a>').join('')+'</div>'
}
function feature(i){
 const [title,en,img,line]=paths[i];
 return '<section class="channel" style="--tone:#502638"><img src="'+art(img)+'" alt=""><div><a href="#home">'+icon('back')+' 本期　/　专题 0'+(i+1)+'</a><em>'+en+'</em><h1>'+title+'</h1><p>'+line+'</p></div></section>'+heading('阅读次序','Itinéraire')+findPath(i).map(row).join('')
}
function home(){return frontPage()}
function indexView(){
 return heading('栏目目录','Sommaire')+'<a href="#profile" class="foliohead">'+eyebrow('01　阅读画像','Your Edition')+'调整我的偏好 '+icon('arrow')+'</a><div class="cards index">'+channels.map(s=>'<a href="#c/'+s.key+'" class="card"><div class="crop"><img loading="lazy" src="'+art(s.image)+'" alt=""><i>'+s.no+'</i></div><h3>'+s.name+' <em>'+s.en+'</em></h3><p>'+esc(s.intro)+'</p><small>'+s.rows.length+(s.key==='muse'?' 套作品':' 篇')+'</small></a>').join('')+'</div>'
}
function mini(a){return '<a class="mini" href="#r/'+a.id+'"><img loading="lazy" alt="" src="'+smallImage(a)+'"><small>'+a.sub+'</small><b>'+esc(a.title)+'</b></a>'}
function saveBtn(a){let yes=state.saved.includes(a.id);return '<button class="bookmark" data-act="save" data-id="'+a.id+'" aria-label="'+(yes?'取消收藏':'收藏')+'" aria-pressed="'+yes+'">'+icon('save',yes)+'</button>'}
function row(a){
 const no=a===boards?'✧':a.topic?String(a.topic).padStart(3,'0'):String(a.folio||a.i+1).padStart(3,'0');
 return '<article class="row" style="--tone:'+a.s.tone+'"><a href="#r/'+a.id+'">'+(editions[a.layout]?'<img loading="lazy" width="48" height="67" src="'+editions[a.layout].cover+'" alt="">':a.s.key==='muse'?'<img src="'+smallImage(a)+'" alt="">':'<i>'+no+'</i>')+'<div><small>'+esc([editions[a.layout]?a.layout+'　图文特辑':a.s.name,...a.meta].join('　·　'))+'</small><h3>'+esc(a.title)+'</h3><p>'+esc(a.sub)+'</p></div></a>'+saveBtn(a)+'</article>'
}
const special={editor:'以下为总编拟稿。可以改写、另存和导出，未署名为本人经历。',table:'餐厅按 The 50 Best 2026 世界榜入选。名次是该榜评选结果，餐厅短评为资料编写，菜式随季节调整。食谱为两人份家庭改写。',screen:'保留原选题序号及代码。衣服、首饰、包包、化妆品四组为另编的衣橱实验。',journeys:'目的地为编辑选题。出发前请确认当地开放时间、季节与预约条件。',jewels:'以设计、制作或系列发布的年份为线索，每篇附选件资料。',design:'地区指项目所在地、品牌或设计师的关联地区。',art:'绘画、雕塑与其他馆藏分柜陈列，点击篇末来源可访问馆方资料。',muse:'点击一封来信，翻看屏幕设计与应用展示。编号 11–20 收录三个独立版本。'};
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
 '<div class="listhead">'+(s===sec.muse?'<a href="#r/boards" class="foliohead">'+eyebrow('合辑陈列室','Collection')+'查看 12 张总览 '+icon('arrow')+'</a>':'')+(special[s.key]?'<p class="hint">'+special[s.key]+'</p>':'')+'<div class="filters">'+input('在'+s.name+'中查找')+pick('group','分类',uniq(s.rows.map(a=>a.group)))+pick('museum','馆藏',uniq(s.rows.map(a=>a.museum)))+(s.key==='art'?'':pick('region','地区',regions))+(['jewels','design'].includes(s.key)?pick('decade','年代',uniq(s.rows.map(decade)).sort()):'')+'</div></div><div id="results"></div>'
}
function decade(a){let y=String(a.year).match(/(?:19|20)\d{2}/);return y?Math.floor(Number(y[0])/10)*10+' 年代':''}
function searchView(){return heading('全刊检索','Recherche')+'<div class="filters">'+input('输入人名、片名、地点、材质或菜式')+pick('col','栏目',channels.map(s=>s.name))+'</div><div class="choices suggest">'+['舒淇','莫妮卡','帕特洛','风衣','玫瑰','装饰艺术','椅','京都','柠檬','雕塑'].map(k=>'<button class="chip" data-act="find" data-v="'+k+'">'+k+'</button>').join('')+'</div><div id="results"></div>'}
function shelfView(){
 return heading('我的书房','Bibliothèque')+'<div class="choices">'+['收藏','阅读记录','笔记','改稿'].map(n=>'<button class="chip" data-act="shelf" data-v="'+n+'" aria-pressed="'+(shelf===n)+'">'+n+'</button>').join('')+'</div><div class="filters">'+input('在'+shelf+'中查找')+'</div><div id="results"></div>'
}
function listing(){
 let {key,s}=current;
 let base=key==='shelf'?(shelf==='收藏'?state.saved:shelf==='阅读记录'?state.read:Object.keys(shelf==='改稿'?state.drafts:state.notes)).map(k=>byId[k]).filter(Boolean):s?s.rows:all;
 let terms=searchTerm.trim().split(/\s+/).map(fold).filter(Boolean);
 return base.filter(a=>Object.entries(f).every(([k,v])=>!v||v===(k==='col'?a.s.name:k==='decade'?decade(a):a[k]))&&terms.every(t=>(a.indexed+(key==='shelf'?fold((state.notes[a.id]||'')+(state.drafts[a.id]||'')):'')).includes(t)))
}
function results(){
 if(!$('#results'))return;let rows=listing(),m=current.s===sec.muse;
 let out=rows.slice(0,page);
 $('#results').innerHTML='<p class="count">'+rows.length+(m?' 套作品':' 篇')+'</p>'+(out.length?
 (m?'<div class="minigrid">'+out.map(mini).join('')+'</div>':out.map(row).join(''))+(out.length<rows.length?'<button class="more" data-act="more">继续翻阅　'+out.length+' / '+rows.length+'　↓</button>':''):
 '<div class="empty">'+(current.key==='shelf'&&!searchTerm?'这里还是空的。读到喜欢的文章时，可以收藏或留下笔记。':'没有找到相符的条目。试试短一点的词，或清除筛选。')+'<br><button data-act="reset">清除筛选</button>　<a href="#index">浏览栏目</a></div>')
}
function me(){
 const p=state.profile||blank();
 return '<div class="narrow">'+heading('我的阅读画像','Mon Carnet')+'<section class="paper"><h3>'+esc([p.gender,p.age,p.area,p.job].filter(Boolean).join('　·　')||'匿名读者')+'</h3>'+[['一直喜欢',p.like],['想多看看',p.try],['阅读品类',p.cats]].map(([name,arr])=>'<p><b>'+name+'</b><br>'+esc(arr.join('　/　')||'尚未选择')+'</p>').join('')+'<a class="primary" href="#profile">修改画像 '+icon('arrow')+'</a></section>'+heading('本机资料','Archives')+
 '<p class="hint">'+(storeOK?'本机浏览器保存个人信息、偏好、进度、笔记与改稿。清除浏览器数据或更换设备可能丢失记录。':'本次浏览器无法持久保存。')+' 导出的文本只含笔记、改稿及收藏标题。此版本没有账户或跨设备同步。</p><div class="actions"><button data-act="export" class="primary">导出阅读手册</button><button data-act="erase">清除本机资料</button></div>'+heading('关于本刊','Colophon')+'<p class="hint">公开阅读版 · '+(all.length-sec.muse.rows.length)+' 篇文稿与 '+sec.muse.rows.length+' 套作品。本期长读采用原创动图与馆藏资料图，参考摄影与剧照见文末来源。其余栏目插图为样刊意象图。缪斯来信为原作品展示副本，尺寸标记为源图尺寸。餐厅与旅行栏目供行前选读，营业、预约及菜单以场所最新信息为准。文中链接会前往外部资料网站。</p></div>'
}
const layers=(a)=>'<div class="frame"><button id="big" data-act="zoom" aria-label="放大作品"><img id="sheet" src="'+smallImage(a)+'" alt="'+esc(a.title)+'">'+icon('expand')+'</button></div><div class="caption"><button data-act="slide" data-inc="-1" aria-label="上一幅">'+icon('back')+'</button><div id="label">正在展开画册…</div><button data-act="slide" data-inc="1" aria-label="下一幅">'+icon('arrow')+'</button></div><div id="strip"></div>';
function mount(a){
 plateNo=0;
 if(plates[a.code])return slide(0);
 if(window.EDITION_PLATES&&window.EDITION_PLATES[a.code]){CARNETPLATES(a.code,window.EDITION_PLATES[a.code]);return}
 const script=document.createElement('script');script.src='works/'+a.code+'.js';script.onerror=()=>{if(current.a===a)$('#label').textContent='画册加载失败，请重试或检查作品文件'};script.onload=()=>script.remove();document.head.append(script)
}
window.CARNETPLATES=(code,arr)=>{plates[code]=arr;if(current.a?.code===code)slide(0);if(Object.keys(plates).length>6)delete plates[Object.keys(plates).find(k=>k!==current.a?.code)]};
function slide(i){
 const a=current.a,g=plates[a?.code];if(!g||!$('#sheet'))return;
 plateNo=(i+g.length)%g.length;
 const t=a.items[plateNo];
 $('#sheet').src='data:image/webp;base64,'+g[plateNo];$('#label').innerHTML=esc(t.label)+' <small>'+(plateNo+1)+' / '+g.length+'　'+t.w+' × '+t.h+'</small>';
 $('#strip').innerHTML=g.map((b,j)=>'<button aria-pressed="'+(plateNo===j)+'" data-act="selectplate" data-i="'+j+'"><img alt="'+esc(a.items[j].label)+'" src="data:image/webp;base64,'+b+'"></button>').join('');
 $('#strip').scrollLeft=Math.max(0,plateNo*62-$('#strip').offsetWidth/2+30);
 if(zoom.open)$('#large').src=$('#sheet').src
}
function lightbox(){
 if(!$('#sheet'))return;
 zoom.innerHTML='<button data-act="exit" aria-label="关闭大图">'+icon('close')+'</button><img id="large" src="'+$('#sheet').src+'" alt="'+esc(current.a.title)+'"><div><button data-act="slide" data-inc="-1">'+icon('back')+' 上一张</button><button data-act="slide" data-inc="1">下一张 '+icon('arrow')+'</button></div>';zoom.showModal()
}
function reader(a){
 const {s}=a;const muse=s===sec.muse,editor=s===sec.editor;
 const previous=s.rows[a.i-1],next=s.rows[a.i+1];
 const more=paths.map((p,i)=>findPath(i).includes(a)?'<a href="#feature/'+i+'">专题继续读　·　'+p[0]+' ↗</a>':'').join('');
 const links=a.sources?.filter(q=>/^https?:\/\//.test(q.url))||[];
 const refName={art:'馆藏资料',jewels:'珠宝档案',design:'设计出处',journeys:'目的地资料',table:'餐厅档案'}[s.key];
 const edited=state.drafts[a.id];
 const photos=a.chicagoImageId&&/^[\da-f-]+$/i.test(a.chicagoImageId);
 const other=muse?s.rows.filter(q=>q.n===a.n&&q!==a):[];
 const text=edited?edited.split(/\n+/):a.body;
 const isRecipe=a.group==='料理';
 return '<div class="narrow reading" style="--tone:'+s.tone+';--fs:'+state.font+'"><div class="readerbar"><button data-act="back">'+icon('back')+' 返回</button><a href="#c/'+s.key+'">'+s.no+'　'+s.name+'</a><div><button data-act="font" aria-label="切换字号">Aa</button>'+saveBtn(a)+'</div></div><article class="article">'+eyebrow(a.topic?(a.code?'No. '+a.topic+' / '+a.code:'衣橱实验室　·　'+a.group):editor?(edited?'本机改稿':'总编拟稿'):a.group,s.en)+
 '<h1>'+headline(a)+'</h1><p class="subtitle">'+esc(a.sub)+'</p><div class="tags">'+uniq([a.museum,a.year,a.region,...a.tags]).map(x=>'<button type="button" data-act="tag" data-v="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div>'+
 (links.length&&refName?'<a class="ref" target="_blank" rel="noopener noreferrer" href="'+esc(links[0].url)+'">'+refName+' ↗</a>':'')+
 (muse?layers(a):'')+(photos?'<figure><button data-act="aic">查看芝加哥艺术博物馆开放图像 ↗</button></figure>':'')+
 '<div class="prose '+(isRecipe?'recipe':'')+'">'+text.map((p,i)=>'<p>'+(isRecipe&&i>=2?'<button class="cooked" data-act="cook" aria-label="切换第 '+(i-1)+' 步完成状态" aria-pressed="false"><b>'+('0'+(i-1)).slice(-2)+'</b></button>':'')+esc(p)+'</p>').join('')+'</div>'+ (isRecipe?'<div class="hint">点按步骤序号，勾选本次已完成的步骤。烹调时间需随炉具和食材调整。</div>':'')+
 (other.length?'<div class="actions">同一主题 '+other.map(q=>'<a href="#r/'+q.id+'">'+esc(q.group)+' ↗</a>').join('')+'</div>':'')+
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
 '<h3>从微信打开时</h3><p>先点右上角菜单，选择在系统浏览器中打开。首次打开请联网，部分插图和作品大图需加载后才能离线查看。</p>'+
 '<button class="linkcopy" data-act="appurl">复制阅读网址</button>';
 c.showModal();
}
async function copyAddress(){
 const url=new URL('./',document.baseURI).href;
 try{await navigator.clipboard.writeText(url);$('.linkcopy').textContent='已复制阅读网址'}
 catch{const t=document.createElement('input');t.readOnly=true;t.value=url;t.setAttribute('aria-label','阅读网址');$('.linkcopy').replaceWith(t);t.select()}
}
function artFigure(m){
 let animate=m.animated&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let label=m.animated?'<button type="button" data-act="play" aria-pressed="'+animate+'" data-anim="'+esc(m.src)+'" data-poster="'+esc(m.poster)+'">'+(animate?'暂停动图':'播放动图')+'</button>':'';
 return '<figure class="illustration"><img decoding="async" loading="lazy" src="'+esc(animate?m.src:m.poster||m.src)+'" alt="'+esc(m.cap)+'" width="'+Number(m.width)+'" height="'+Number(m.height)+'"><figcaption>'+label+'<span>'+esc(m.cap)+'</span><small>'+esc(m.credit)+'</small></figcaption></figure>'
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
 '<article class="article"><div class="featureHead"><em>'+esc(special.en)+'</em><h1>'+esc(special.title)+'</h1><p class="subtitle">'+esc(special.sub)+'</p></div><figure class="opening"><img src="'+special.cover+'" fetchpriority="high" alt="'+esc(special.coverCap)+'"><figcaption>'+esc(special.coverCredit)+'</figcaption></figure>'+
 '<details class="chapters"><summary>本篇目录</summary>'+set.map((c,i)=>'<button data-act="jump" data-i="'+i+'"><i>'+num(i)+'</i>'+esc(c.title||'序章')+'</button>').join('')+'</details>'+doc+
 '<div class="ending"><i>Fin.</i></div>'+
 (special.archive.length?'<section class="archive"><h3>图版与档案</h3>'+special.archive.map(t=>'<p>'+esc(t)+'</p>').join('')+'</section>':'')+
 (special.note?'<p class="hint">'+esc(special.note)+'</p>':'')+
 '<details><summary>资料与图源</summary><div class="sources">'+sources.map(z=>'<a href="'+esc(z.url)+'" target="_blank" rel="noopener noreferrer">'+esc(z.name)+' · '+esc(z.publisher||'原文')+' ↗</a>').join('')+'</div></details>'+
 '<details '+(state.notes[a.id]?'open':'')+'><summary>我的页边笔记</summary><textarea id="note" aria-label="我的页边笔记" rows="4" maxlength="10000" placeholder="记下一处令你停留的细节…">'+esc(state.notes[a.id])+'</textarea><button class="primary" data-act="note">保存笔记</button></details></article><div class="neighbors"><a href="#home">本期目录</a><a href="#r/'+next.id+'">下一篇 · '+esc(editions[next.layout].label)+'</a></div></div>'
}
function frontPage(){
 const personalPicks=personal(12),has=state.profile.cats.length+state.profile.like.length+state.profile.try.length;
 let series=editionOrder.map(l=>all.find(a=>a.layout===l));
 const chosen=has?personalPicks.slice(0,3):series.slice(0,3).map(a=>({a}));
 const item=chosen[heroIndex]||chosen[0],folders=new Set();
 const rest=[...personalPicks,...channels.map(s=>({a:s.rows[0]}))].filter(q=>q.a&&!folders.has(q.a.s)&&!q.a.layout&&folders.add(q.a.s)).slice(0,6);
 return '<div class="ticker"><a href="#profile">01　阅读画像</a>'+channels.map(s=>'<a href="#c/'+s.key+'">'+s.no+'　'+s.name+'</a>').join('')+'</div>'+cover(item.a.s,item.a,item.reason)+
 heading('本期长读','Grand format')+'<div class="longlist">'+series.map(a=>row(a)).join('')+'</div>'+
 heading(has?'为你选读':'编辑选读','À la une','index','全部栏目')+'<div class="cards">'+rest.map(y=>card(y.a,y.reason)).join('')+'</div>'+features()+
 heading('缪斯来信','Correspondances','c/muse')+'<div class="minigrid">'+sec.muse.rows.filter((_,i)=>[0,11,29,37,40,54,60,69].includes(i)).map(mini).join('')+'</div>'
}

function render(){
 if(zoom.open)zoom.close();
 let hash=location.hash.slice(1)||'home';
 const [key,id]=hash.split('/'),a=key==='r'?byId[id]:null,s=key==='c'&&sec[id]?.i?sec[id]:null;
 if(last)scrolls[last]=window.scrollY;
 if(!a&&['c','search','shelf','index','home','feature'].includes(key))returnList=hash;
 if(!a&&previousHash!==hash){page=16;searchTerm='';f={};previousHash=hash;
  if(key==='search'&&id){try{searchTerm=decodeURIComponent(id)}catch{searchTerm=''}}
 }
 current={key,a,s};last=hash;
 document.title=(a?.title||s?.name||'美感札记')+' · Le Carnet';
 if(key==='profile'){
  step=0;form=JSON.parse(JSON.stringify(state.profile||blank()));app.innerHTML=profile()
 }else{
  if(!state.profile){state.profile=blank();persist()}
  if(a){state.read=[a.id,...state.read.filter(id=>id!==a.id)].slice(0,500);persist()}
  if(editions[a?.layout]){app.innerHTML=shell(longRead(a),'index');window.scrollTo(0,0);return}
  app.innerHTML=shell(a?reader(a):key==='feature'&&Number.isInteger(+id)&&paths[+id]?feature(+id):s?channel(s):key==='index'?indexView():key==='search'?searchView():key==='shelf'?shelfView():key==='me'?me():home(),a||s?'index':key);
  results();if(a?.s===sec.muse)mount(a);
 }
 window.scrollTo(0,a||key==='profile'?0:(scrolls[hash]||0))
}
function resetFilters(){searchTerm='';f={};page=16;if($('#q'))$('#q').value='';document.querySelectorAll('[data-filter]').forEach(o=>o.value='');results()}
function downloadNotes(){
 const t=['# 美感札记 · 我的手册','## 收藏',...state.saved.map(id=>byId[id]?.title||id)];
 for(let [key,name] of [['notes','笔记'],['drafts','改稿']]){t.push('## '+name);for(let [id,v] of Object.entries(state[key]))t.push('### '+(byId[id]?.title||id),v)}
 const a=document.createElement('a');a.download='美感札记-我的手册.txt';a.href=URL.createObjectURL(new Blob(['\ufeff'+t.join('\n\n')],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6000)
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='setup')return;e.preventDefault();
 if(step===2){state.profile=form;persist();heroIndex=0;scrolls.home=0;go('home');return}
 step++;app.innerHTML=profile();window.scrollTo(0,0)
});
document.addEventListener('input',e=>{
 const o=e.target;if(o.id==='q'){searchTerm=o.value;page=16;results()}
 else if(o.name==='area'||o.name==='job')form[o.name]=o.value
});
document.addEventListener('change',e=>{
 if(e.target.dataset.filter){f[e.target.dataset.filter]=e.target.value;page=16;results()}
});
document.addEventListener('keydown',e=>{
 if(current.a?.s===sec.muse&&!e.target.matches('input,textarea,select')&&['ArrowLeft','ArrowRight'].includes(e.key))slide(plateNo+(e.key==='ArrowLeft'?-1:1))
});
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return;let {act,k,v,id,inc,i}=b.dataset;let {a}=current;
 if(k){
  if(Array.isArray(form[k]))form[k]=form[k].includes(v)?form[k].filter(q=>q!==v):[...form[k],v];
  else form[k]=form[k]===v?'':v;
  for(let x of document.querySelectorAll('[data-k="'+k+'"]'))x.setAttribute('aria-pressed',String(Array.isArray(form[k])?form[k].includes(x.dataset.v):form[k]===x.dataset.v));return
 }
 switch(act){
 case 'install':guide();break;
 case 'closeInstall':$('#pwa').close();break;
 case 'systemInstall':if(installEvent){installEvent.prompt();installEvent=null;b.hidden=true}break;
 case 'appurl':copyAddress();break;
 case 'play':{let on=b.getAttribute('aria-pressed')==='true';b.setAttribute('aria-pressed',String(!on));b.textContent=on?'播放动图':'暂停动图';b.closest('figure').querySelector('img').src=on?b.dataset.poster:b.dataset.anim;break}
 case 'jump':b.closest('details').open=false;document.getElementById('passage-'+i)?.scrollIntoView({behavior:'smooth'});break;
 case 'skip':if(state.profile)go('me');else{state.profile=blank();persist();go('home')}break;
 case 'prevstep':step--;app.innerHTML=profile();window.scrollTo(0,0);break;
 case 'cook':{let yes=b.getAttribute('aria-pressed')==='true';b.setAttribute('aria-pressed',String(!yes));break}
 case 'hero':heroIndex=(heroIndex+Number(inc)+3)%3;app.innerHTML=shell(home(),'home');break;
 case 'back':go(returnList||'c/'+a.s.key);break;
 case 'tag':go('search/'+encodeURIComponent(v));break;
 case 'find':$('#q').value=v;searchTerm=v;page=16;results();break;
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
 case 'export':downloadNotes();break;
 case 'erase':if(confirm('将清除本机画像、收藏、阅读记录、笔记及改稿。确定继续吗？')){state={profile:null,saved:[],read:[],notes:{},drafts:{},font:1};persist();go('profile')}break;
 case 'slide':slide(plateNo+Number(inc));break;
 case 'selectplate':slide(Number(i));break;
 case 'zoom':lightbox();break;
 case 'exit':zoom.close();break;
 }
});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
init();


