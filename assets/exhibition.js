(()=>{'use strict';
const root='/kpp/assets/exhibition/', lang=new URLSearchParams(location.search).get('lang')==='en'||document.documentElement.lang==='en';
const t=(ja,en)=>lang?en:ja;
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
function lineIcon(direction,cls=''){
 const paths={left:'M15 5L8 12L15 19',right:'M9 5L16 12L9 19',up:'M12 20V4M5 11L12 4L19 11',spin:'M20 7a9 9 0 1 0 1 9M20 3v5h-5'};
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','kx-line-icon '+cls);svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','2.2');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[direction]);svg.append(path);return svg;
}
const pick=(key)=>{try{return sessionStorage.getItem(key)||'wear'}catch{return 'wear'}};
const save=(key,val)=>{try{sessionStorage.setItem(key,val)}catch{}};
function controls(options,fn){const group=el('div','kx-ex-controls plain');group.setAttribute('role','group');const buttons=options.map(([value,label])=>{const b=el('button','',label);b.type='button';b.onclick=()=>fn(value);group.append(b);return [value,b]});return {group,set:v=>buttons.forEach(([value,b])=>b.setAttribute('aria-pressed',String(v===value)))}}
const modeOptions=[['wear',t('着用展示','Worn display')],['flat',t('平置き展示','Flat lay')]];
const modeKey='kpp.exhibition.mode';

// An image file (not a link) is handed to the OS. On iOS choose "Save Image"
// in the sheet; the preview's long-press and PNG download remain available.
const isTouchDevice=()=>matchMedia('(pointer: coarse)').matches||/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const pngFile=(url,name)=>{
 const raw=atob(url.slice(url.indexOf(',')+1)),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 return new File([bytes],name,{type:'image/png'});
};
function shareFile(file,status){
 try{
  if(typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[file]})){
   if(navigator.userActivation && !navigator.userActivation.isActive){status.textContent=t('「写真に保存・共有」を押して、共有メニューで画像を保存してください。','Tap Save to Photos / share, then choose Save Image.');return false;}
   // Call synchronously from the click; awaiting image decoding first loses activation in Safari.
   navigator.share({files:[file]}).then(()=>{status.textContent=t('写真の共有メニューを閉じました。','Share sheet closed.')}).catch(err=>{
    if(err.name!=='AbortError')status.textContent=t('画像を長押しして写真に保存するか、PNGをダウンロードしてください。','Hold the image to save it, or download the PNG.');
   });return true;
  }
 }catch{}
 status.textContent=t('画像を長押しして写真に保存するか、PNGをダウンロードしてください。','Hold the image to save it, or download the PNG.');
 return false;
}
function photoIcon(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
 for(const d of ['M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9','M12 15V3M8 7l4-4 4 4']){const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',d);svg.append(path)}return svg;
}
// Reuse all existing 3D exporters (including legacy, textured and 360 models).
// Their synchronous PNG preview already includes the selected position/background.
// Prevent only the automatic synthetic download on phones, never the manual link.
function install3DPhotoSave(){
 const prints=document.getElementById('prints'),direct=document.getElementById('saveDirect'),preview=document.getElementById('exportImg');
 if(!prints||!direct||!preview||document.getElementById('kx-3d-photo-share'))return;
 const btn=el('button','kx-photo-share',t('写真に保存・共有','Save to Photos / share'));btn.id='kx-3d-photo-share';btn.type='button';btn.prepend(photoIcon());
 const status=el('p','kx-photo-status',t('共有メニューで「画像を保存」を選択。表示されないときは画像を長押し。','Choose Save Image in the share sheet, or touch and hold the image.'));status.setAttribute('role','status');
 direct.before(btn);direct.after(status);
 if(isTouchDevice()){const label=document.querySelector('#save span');if(label)label.textContent=t('写真に保存','Save to Photos');}
 const offer=()=>{try{if(!preview.src.startsWith('data:image/png'))throw Error('PNG not ready');return shareFile(pngFile(preview.src,direct.download||'costume-3d.png'),status)}catch{status.textContent=t('画像を長押しして保存してください。','Touch and hold the image to save it.');return false}};
 btn.addEventListener('click',offer);
 document.addEventListener('click',ev=>{
  if(ev.target!==direct||ev.isTrusted||!isTouchDevice())return;
  ev.preventDefault();offer();
 },true);
}
install3DPhotoSave();


// All costume pages share the wardrobe's order, including the single/extra boundary.
// Build both controls from the same manifest so future displays are included automatically.
function installPager(rows,slug){
 const navBar=document.querySelector('#ppp-study .lookNav'),main=document.querySelector('#ppp-study main');
 const all=rows.filter(r=>r&&/^[a-z0-9][a-z0-9-]*$/.test(r.slug));
 const params=new URLSearchParams(location.search),token=params.get('browse'),trailKey='kpp.catalogue.trails';
 let trail=null,results=[],trailFiltered=false;
 try{
  const trails=JSON.parse(sessionStorage.getItem(trailKey)||'{}'),saved=token&&trails[token];
  if(saved&&Array.isArray(saved.slugs)){
   const u=new URL(saved.url,location.origin);
   if(u.origin===location.origin&&['/kpp/','/kpp/en/'].includes(u.pathname)&&u.hash==='#indexPane'){
    trail=saved;trailFiltered=['q','group','source','sort'].some(k=>u.searchParams.has(k));const bySlug=new Map(all.map(r=>[r.slug,r]));
    results=[...new Set(saved.slugs)].map(s=>bySlug.get(s)).filter(Boolean);
    trail.slug=location.pathname.replace(/\/index\.html$/,'/');
    if(results.some(r=>r.slug===slug))trail.matchedSlug=trail.slug;
    sessionStorage.setItem(trailKey,JSON.stringify(trails));
   }
  }
 }catch{}
 const inResults=results.some(r=>r.slug===slug),resultScope=!!trail&&trailFiltered&&inResults&&params.get('scope')!=='all';
 const items=resultScope?results:all;
 const i=items.findIndex(r=>r.slug===slug),n=items.length;
 if(i<0||n<1||!navBar||!main||document.querySelector('.kx-look-pager'))return;
 const label=r=>lang?(r.titleEn||r.title):r.title;
 const look=r=>lang?(r.lookEn||r.look):r.look;
 const link=(r,exhibit=false)=>{
   const u=new URL('/kpp/'+r.slug+'/',location.origin);
   if(lang)u.searchParams.set('lang','en');
   if(params.get('mina_internal')==='1')u.searchParams.set('mina_internal','1');
   if(trail){u.searchParams.set('browse',token);if(!resultScope)u.searchParams.set('scope','all');}
   return u.pathname+u.search+(exhibit?'#kx-exhibit':'');
 };
 const prev=items[(i+n-1)%n],next=items[(i+1)%n];
 function position(){
   const s=el('span','kx-pager-count',String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0'));
   s.setAttribute('aria-label',resultScope?t('検索結果'+n+'着のうち'+(i+1)+'着目','Result '+(i+1)+' of '+n):t('全'+n+'着のうち'+(i+1)+'着目','Costume '+(i+1)+' of '+n));
   return s;
 }
 function scopeSwitch(){
   if(!trail||!trailFiltered||!results.length)return null;
   const row=el('div','kx-pager-scope plain');
   row.setAttribute('role','group');row.setAttribute('aria-label',t('衣装の前後の順序','Browse order'));
   const selected=resultScope?'results':'all';
   for(const [value,labelText] of [['results',t('検索結果の順','Search results')+' ('+results.length+')'],['all',t('全衣装の順','All costumes')+' ('+all.length+')']]){
    const r=value==='results'&&!inResults?results.find(x=>'/kpp/'+x.slug+'/'===trail.matchedSlug)||results[0]:null;
    const a=el('a','',labelText),u=new URL(location.href);
    if(r)u.pathname='/kpp/'+r.slug+'/';
    if(value==='results')u.searchParams.delete('scope');else u.searchParams.set('scope','all');
    a.href=u.pathname+u.search+u.hash;
    if(value===selected)a.setAttribute('aria-current','true');
    row.append(a);
   }
   return row;
 }
 function placeScope(nav){const row=scopeSwitch();if(row)nav.append(row);}
 function direction(r,back,expanded,exhibit=false){
   const labelText=back?t('前の衣装','Previous costume'):t('次の衣装','Next costume');
   const a=el('a','kx-pager-card '+(back?'kx-pager-prev':'kx-pager-next'));
   if(n>1){a.href=link(r,exhibit);a.rel=back?'prev':'next';}else{a.setAttribute('aria-disabled','true');a.tabIndex=-1;}
   a.setAttribute('aria-label',labelText+' · '+label(r)+' · '+look(r));
   const arrow=el('span','kx-pager-arrow');arrow.setAttribute('aria-hidden','true');arrow.append(lineIcon(back?'left':'right'));
   const words=el('span','kx-pager-words');
   words.append(el('span','kx-pager-direction',labelText),el('b','kx-pager-name',label(r)));
   if(expanded&&!exhibit)words.append(el('span','kx-pager-look',look(r)));
   if(back)a.append(arrow);
   if(expanded){const im=el('img','kx-pager-image');im.src=r.source;im.alt='';im.loading='lazy';im.decoding='async';im.width=480;im.height=480;a.append(im)}
   a.append(words);
   if(!back)a.append(arrow);
   return a;
 }
 // Remove only the old 32-look prev/next row. Keep the breadcrumbs, Index and same-song link.
 const old=[...navBar.querySelectorAll('nav')].find(x=>x.querySelector('a[rel="prev"]')||x.querySelector('a[rel="next"]'));
 if(old)old.remove();
 const top=el('nav','kx-look-pager kx-pager-top');
 top.setAttribute('aria-label',t('衣装を順に見る','Browse costumes'));
 top.append(direction(prev,true,false),position(),direction(next,false,false));placeScope(top);
 navBar.after(top);
 const bottom=el('nav','kx-look-pager kx-pager-bottom');
 bottom.setAttribute('aria-label',t('前後の衣装','Previous and next costumes'));
 const head=el('div','kx-pager-bottom-head');
 const title=el('strong','',t('次の衣装へ','Continue exploring'));
 const index=el('a','kx-pager-index',t('全衣装一覧','All costumes'));
 index.href=(lang?'/kpp/en/':'/kpp/')+'#indexPane';
 if(trail){const u=new URL(trail.url,location.origin);u.pathname=lang?'/kpp/en/':'/kpp/';u.searchParams.set('return',token);if(params.get('mina_internal')==='1')u.searchParams.set('mina_internal','1');index.href=u.pathname+u.search+u.hash;index.textContent=t('一覧に戻る','Back to results');}
 const shortcuts=el('div','kx-pager-shortcuts');const random=el('a','kx-pager-index kx-pager-random',t('ルーレット','Roulette'));random.href=(lang?'/kpp/en/':'/kpp/')+'#roulette';shortcuts.append(index,random);head.append(title,position(),shortcuts);
 const grid=el('div','kx-pager-bottom-grid');
 grid.append(direction(prev,true,true),direction(next,false,true));
 bottom.append(head);placeScope(bottom);bottom.append(grid);main.after(bottom);
 // The old 32-look inline arrows disagree with the shared/current search order.
 // Keep references, the special collection TOC, and related single looks intact.
 for(const a of document.querySelectorAll('#links > a.other')){const small=a.querySelector('small');if(!small)continue;const label=small.cloneNode(true);label.querySelectorAll('rt,rp').forEach(x=>x.remove());if(/^(?:前の衣装|次の衣装|Previous|Next)$/.test(label.textContent.trim()))a.remove();}
 return ()=>{
   const nav=el('nav','kx-look-pager kx-pager-exhibit');
   nav.setAttribute('aria-label',t('展示から前後の衣装を見る','Browse nearby costume displays'));
   nav.append(direction(prev,true,true,true),position(),direction(next,false,true,true));placeScope(nav);
   return nav;
 };
}

// One playful discovery station for the complete collection, independent of the 32-look runway.
// It uses only the approved exhibition images and never opens a page automatically.
function installRoulette(rows,onMode){
 const board=document.querySelector('#news.kx-board'),list=document.querySelector('#wardrobe'),mount=document.getElementById('roulette');
 if(!board||!list||mount?.classList.contains('kx-discovery'))return null;
 const pool=rows.filter(r=>r.ready&&r.source&&/^[a-z0-9][a-z0-9-]*$/.test(r.slug));
 if(pool.length<2)return null;
 const section=el('section','kx-discovery');section.id='roulette';section.setAttribute('aria-label',t('衣装ルーレット','Costume roulette'));
 const intro=el('div','kx-discovery-intro');
 const badge=el('span','kx-discovery-kicker','COSTUME ROULETTE');
 const title=el('h2','',t('次は、どの衣装？','What will you discover?'));
 const note=el('p','kx-discovery-note',t('全'+pool.length+'着から、まだ知らない一着へ。着用と平置きを切り替えて、回してみよう。','Discover a look from all '+pool.length+' costumes. Switch the display and give it a spin.'));
 intro.append(badge,title,note);
 let mode=pick(modeKey),at=Math.floor(Math.random()*pool.length),spinning=false,deck=[];
 function refill(){deck=pool.map((_,i)=>i).filter(i=>i!==at);for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}}refill();
 const buttons=controls(modeOptions,m=>{if(!spinning)onMode(m)});buttons.group.classList.add('kx-discovery-modes');buttons.group.setAttribute('aria-label',t('ルーレットの展示方法','Roulette display mode'));intro.append(buttons.group);
 const spin=el('button','kx-spin');
 spin.type='button';spin.append(lineIcon('spin','kx-spin-mark'),el('span','kx-spin-label',t('ルーレットを回す','Spin the roulette')));intro.append(spin);
 const hint=el('p','kx-discovery-hint',t('止まった衣装をタップすると展示へ。','Tap the selected costume to open its exhibition.'));intro.append(hint);
 const view=el('div','kx-discovery-view');
 const reel=el('div','kx-reel');reel.setAttribute('aria-hidden','true');
 const makeTile=(cls)=>{const tile=el('div','kx-reel-tile '+cls),img=el('img','');img.width=480;img.height=480;img.alt='';img.decoding='async';if(cls==='kx-reel-side')img.loading='lazy';tile.append(img);reel.append(tile);return {tile,img}};
 const previous=makeTile('kx-reel-side'),center=makeTile('kx-reel-center'),next=makeTile('kx-reel-side');view.append(reel);
 const result=el('div','kx-discovery-result');result.setAttribute('aria-live','polite');result.setAttribute('aria-atomic','true');
 const resultText=el('div','kx-discovery-description'),current=el('strong','kx-discovery-title'),look=el('span','kx-discovery-look');resultText.append(current,look);
 const open=el('a','kx-discovery-open',t('この衣装を見る','View this costume'));result.append(resultText,open);view.append(result);
 section.append(intro,view);if(mount)mount.replaceWith(section);else board.before(section);
 const src=(r,m)=>m==='flat'?root+r.slug+'/flat.webp':r.source;
 const label=r=>lang?(r.titleEn||r.title):r.title,details=r=>lang?(r.lookEn||r.look):r.look;
 function href(r){return '/kpp/'+r.slug+'/'+(lang?'?lang=en':'')+'#kx-exhibit'}
 function setResult(i){at=i;const r=pool[i],before=pool[(i+pool.length-1)%pool.length],after=pool[(i+1)%pool.length];previous.img.src=src(before,mode);center.img.src=src(r,mode);next.img.src=src(after,mode);current.textContent=label(r);look.textContent=details(r);open.href=href(r);open.setAttribute('aria-label',t('衣装を見る','View costume')+' · '+label(r)+' · '+details(r));buttons.set(mode);reel.classList.toggle('kx-reel-flat',mode==='flat')}
 function setMode(m){mode=m==='flat'?'flat':'wear';setResult(at)}
 function wait(ms){return new Promise(r=>setTimeout(r,ms))}
 async function roll(){
  if(spinning)return;spinning=true;spin.disabled=true;section.setAttribute('aria-busy','true');open.setAttribute('aria-disabled','true');buttons.group.querySelectorAll('button').forEach(b=>b.disabled=true);section.classList.add('kx-spinning');
  const choose=()=>{let n=Math.floor(Math.random()*(pool.length-1));return n>=at?n+1:n;};
  if(!deck.length)refill();const chosen=deck.pop();
  const animation=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(animation){
   const sequence=[choose(),choose(),choose(),chosen];
   const images=sequence.map(i=>{const im=new Image();im.src=src(pool[i],mode);return im.decode().catch(()=>{})});
   await Promise.race([Promise.all(images),wait(650)]);
   for(let i=0;i<sequence.length;i++){center.img.src=src(pool[sequence[i]],mode);await wait([85,130,200,290][i])}
  }
  setResult(chosen);spinning=false;spin.disabled=false;section.removeAttribute('aria-busy');open.removeAttribute('aria-disabled');buttons.group.querySelectorAll('button').forEach(b=>b.disabled=false);section.classList.remove('kx-spinning');
 }
 spin.addEventListener('click',roll);open.addEventListener('click',e=>{if(spinning)e.preventDefault()});
 // Only the selected centre tile is clickable; it's a pointer shortcut to the same accessible link.
 center.tile.addEventListener('click',()=>{if(!spinning)open.click()});center.tile.classList.add('kx-reel-clickable');
 setResult(at);
 if(location.hash==='#roulette')requestAnimationFrame(()=>section.scrollIntoView({block:'start'}));
 return setMode;
}

// A compact scrollable new-arrivals shelf: retain every article, with an explicit expand option.
function installRecent(){
 const box=document.querySelector('.kx-updates'),rail=box?.querySelector('.kx-recent'),head=box?.querySelector(':scope > div');
 if(!rail||!head||rail.children.length<2||box.querySelector('.kx-recent-actions'))return;
 const total=rail.children.length;head.classList.add('kx-recent-head');
 const actions=el('div','kx-recent-actions'),prev=el('button','kx-recent-arrow'),next=el('button','kx-recent-arrow'),expand=el('button','kx-recent-expand',t('全'+total+'着','All '+total));
 prev.append(lineIcon('left'));next.append(lineIcon('right'));prev.type=next.type=expand.type='button';prev.setAttribute('aria-label',t('前の新着衣装','Previous new costumes'));next.setAttribute('aria-label',t('次の新着衣装','Next new costumes'));expand.setAttribute('aria-expanded','false');
 rail.id='recent-shelf';[prev,next,expand].forEach(b=>b.setAttribute('aria-controls',rail.id));
 rail.tabIndex=0;actions.append(prev,next,expand);head.append(actions);
 function sync(){let expanded=box.classList.contains('kx-recent-expanded');prev.disabled=expanded||rail.scrollLeft<=1;next.disabled=expanded||rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1}
 function move(d){rail.scrollBy({left:d*Math.max(140,rail.clientWidth*.82),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 prev.onclick=()=>move(-1);next.onclick=()=>move(1);expand.onclick=()=>{const v=box.classList.toggle('kx-recent-expanded');expand.setAttribute('aria-expanded',String(v));expand.textContent=v?t('閉じる','Collapse'):t('全'+total+'着','All '+total);sync()};
 rail.addEventListener('scroll',sync,{passive:true});new ResizeObserver(sync).observe(rail);sync();
}


function improveCollection(){
 const tabs=document.querySelector('nav#chapters'),edition=document.querySelector('.edition');if(!tabs||!edition)return;
 const sections=[...document.querySelectorAll('main section[id^="scene"]')];
 const sum=sections.reduce((n,s)=>n+s.querySelectorAll('article[id^="look"]').length,0);
 edition.querySelectorAll('strong').forEach(el=>el.textContent=String(sum));
 for(const section of sections){
  const n=section.querySelectorAll('article[id^="look"]').length,tab=tabs.querySelector('a[href="#'+section.id+'"]');
  if(tab?.querySelector('i'))tab.querySelector('i').textContent=String(n).padStart(2,'0');
  const back=el('a','kx-collection-back',t('目次へ戻る','Contents'));back.append(lineIcon('up'));back.href='#chapters';section.querySelector('.band')?.append(back);
 }
 const compact=el('button','kx-collection-toggle',t('コンパクト表示','Compact view'));compact.type='button';compact.setAttribute('aria-pressed','false');
 const bar=el('div','kx-collection-mode');bar.append(compact,el('span','',t('衣装だけを一覧する／読み物を開く','Browse the costumes or read the studies')));
 tabs.after(bar);compact.onclick=()=>{const active=document.body.classList.toggle('kx-collection-compact');compact.setAttribute('aria-pressed',String(active));compact.textContent=active?t('読み物表示','Detailed view'):t('コンパクト表示','Compact view')};
}

async function run(){const res=await fetch(root+'manifest.json',{cache:'no-cache'});if(!res.ok)return;const rows=await res.json();const map=new Map(rows.map(r=>[r.slug,r]));for(const a of document.querySelectorAll('.kx-menu a,.kx-header nav a,.kx-tools a')){const copy=a.cloneNode(true);copy.querySelectorAll('rt,rp').forEach(x=>x.remove());const val=copy.textContent.trim();if(/^全\d+着を探す$/.test(val))a.textContent='全'+rows.length+'着を探す';else if(/^All \d+ looks$/.test(val))a.textContent='All '+rows.length+' looks';}const css=document.createElement('link');css.rel='stylesheet';css.href='/kpp/assets/exhibition.css?v=7';document.head.append(css);improveCollection();
const list=document.querySelector('#wardrobe');if(list){const cards=[...list.querySelectorAll('li>a')].map(a=>{const img=a.querySelector('img'),slug=new URL(a.href).pathname.split('/').filter(Boolean).pop();if(!img)return null;return {a,img,r:map.get(slug),src:img.getAttribute('src'),alt:img.alt}}).filter(Boolean);
let syncRoulette=null;const toolbar=el('div','kx-ex-toolbar'),status=el('span','kx-ex-status');const ctrl=controls(modeOptions,set);toolbar.append(ctrl.group,status);list.before(toolbar);
function set(mode){ctrl.set(mode);save(modeKey,mode);for(const {a,img,r,src,alt} of cards){const ready=r?.ready;const unavailable=mode==='flat'&&!ready;a.classList.toggle('kx-ex-pending',unavailable);a.classList.toggle('kx-ex-ready',!!ready);img.style.visibility=unavailable?'hidden':'';img.src=ready?(mode==='wear'?r.source:root+r.slug+'/flat.webp'):src;img.alt=ready?(lang&&r.titleEn?r.titleEn:r.title)+' '+(lang&&r.lookEn?r.lookEn:r.look)+' '+(mode==='flat'?t('平置き展示','flat lay'):t('着用展示','worn display')):alt;let label=a.querySelector('.kx-ex-label');if(unavailable&&!label){label=el('small','kx-ex-label',t('平置き展示 準備中','Flat lay in preparation'));a.querySelector('div')?.append(label)}if(label)label.hidden=!unavailable;}
status.textContent=t('全'+rows.filter(r=>r.ready).length+'着を切替表示','Switch all '+rows.filter(r=>r.ready).length+' displays');if(syncRoulette)syncRoulette(mode);}
syncRoulette=installRoulette(rows,set);installRecent();set(pick(modeKey));if(location.hash==='#roulette'&&!css.sheet)css.addEventListener('load',()=>requestAnimationFrame(()=>document.getElementById('roulette')?.scrollIntoView({block:'start'})),{once:true});return}
const slug=location.pathname.replace(/\/index\.html$/,'/').split('/').filter(Boolean).pop(),row=map.get(slug),canvas=document.getElementById('dress');const exhibitPager=installPager(rows,slug);if(!row?.ready||!canvas)return;
const room=canvas.closest('.room')||canvas.closest('section');if(!room)return;
const panel=el('section','kx-ex-panel plain');panel.id='kx-exhibit';panel.setAttribute('aria-label',t('衣装の再現展示','Costume reconstruction display'));const heading=el('h2','kx-ex-title',t('衣装展示','Costume display'));heading.append(el('span','kx-ex-current',lang?(row.titleEn||row.title):row.title));
const visual=el('div','kx-ex-visual'),figure=el('div','kx-ex-figure'),img=el('img','kx-ex-img');img.decoding='async';figure.append(img);visual.append(figure);const zoom=el('div','kx-ex-zoom');const zin=el('button','','＋'),zout=el('button','','−');zin.type=zout.type='button';zin.setAttribute('aria-label',t('拡大','Zoom in'));zout.setAttribute('aria-label',t('縮小','Zoom out'));zoom.append(zout,zin);visual.append(zoom);
let mode=pick(modeKey),angle=0,scale=1;

let background='original',alphaPath='',exportURL='',fileForShare=null,selectionIdentity='';
const colors=[['original',t('元の背景','Original'),''],['soda',t('ソーダ','Soda'),'#98e9fb'],['peach',t('ピーチ','Peach'),'#ffb8d8'],['lemon',t('レモン','Lemon'),'#fff08d'],['white',t('白','White'),'#ffffff'],['black',t('黒','Black'),'#201e29'],['clear',t('透明','Transparent'),null]];
const palette=el('div','kx-photo-palette'),paletteTitle=el('div','kx-photo-palette-title',t('背景','Background')),swatches=el('div','kx-photo-swatches');swatches.setAttribute('role','group');swatches.setAttribute('aria-label',t('衣装展示の背景を選ぶ','Costume display background'));
const paletteNote=el('p','kx-photo-status');paletteNote.setAttribute('aria-live','polite');palette.append(paletteTitle,swatches,paletteNote);
const exportBtn=el('button','kx-photo-save',isTouchDevice()?t('写真に保存','Save to Photos'):t('画像を保存','Save image'));exportBtn.type='button';exportBtn.prepend(photoIcon());exportBtn.setAttribute('aria-label',t('衣装展示の画像を保存','Save costume display image'));
const photoBox=el('section','kx-photo-preview');photoBox.hidden=true;photoBox.setAttribute('aria-label',t('保存用の衣装画像','Costume image for saving'));
const photoHeader=el('div','kx-photo-header'),photoTitle=el('strong','',t('保存用の画像','Image to save')),close=el('button','kx-photo-close',t('閉じる','Close'));close.type='button';photoHeader.append(photoTitle,close);
const photoStatus=el('p','kx-photo-status',t('共有メニューで「画像を保存」を選択。画像を長押ししても保存できます。','Choose Save Image in the share sheet, or touch and hold the image.'));photoStatus.setAttribute('role','status');
const photoImg=el('img','kx-photo-output');photoImg.alt=t('保存用の衣装画像','Costume image to save');const photoShare=el('button','kx-photo-share',t('写真に保存・共有','Save to Photos / share'));photoShare.type='button';photoShare.prepend(photoIcon());const photoDownload=el('a','kx-photo-download',t('PNGをダウンロード','Download PNG'));photoBox.append(photoHeader,photoStatus,photoShare,photoDownload,photoImg);
// Never leave a prior angle/background's PNG available after a selection change or failed export.
function clearPreview(){
 fileForShare=null;if(exportURL)URL.revokeObjectURL(exportURL);exportURL='';
 photoImg.removeAttribute('src');photoDownload.removeAttribute('href');photoDownload.removeAttribute('download');
 for(const e of [photoShare,photoDownload,photoImg])e.style.display='none';
}
close.onclick=()=>{photoBox.hidden=true;clearPreview();exportBtn.focus({preventScroll:true})};
photoShare.onclick=()=>{if(fileForShare)shareFile(fileForShare,photoStatus)};
const canReplace=()=>mode==='wear'&&angle===0&&!!alphaPath;
function chosen(){return colors.find(c=>c[0]===background)||colors[0]}
function updatePalette(){
 if(!canReplace()&&background==='clear')background='original';
 const color=chosen();const replace=canReplace()&&background!=='original';
 visual.style.background=background==='clear'?'repeating-conic-gradient(#ddd 0% 25%,#fff 0% 50%) 50% / 18px 18px':color[2]||'#f7dde5';
 figure.classList.toggle('kx-photo-mat',background!=='original'&&!replace);
 for(const [key,btn]of buttons){btn.setAttribute('aria-pressed',String(key===background));btn.disabled=key==='clear'&&!canReplace()}
 paletteTitle.textContent=t('背景','Background')+' · '+color[1];
 paletteNote.textContent=canReplace()?t('衣装だけの背景を選べます。','Choose a background behind the costume.'):t('この角度・平置きは元画像を残し、台紙の色を変更します。','The original image is preserved; colors change the surrounding mat.');
}
const buttons=colors.map(([key,label,fill])=>{
 const b=el('button','kx-photo-swatch');b.type='button';b.title=label;b.setAttribute('aria-label',label);const icon=el('span','kx-photo-color');if(key==='original')icon.classList.add('kx-photo-original');else if(key==='clear')icon.classList.add('kx-photo-clear');else icon.style.background=fill;
 b.append(icon,el('small','',key==='clear'?t('透明','Clear'):label));b.onclick=()=>{background=key;render()};swatches.append(b);return[key,b]
});
// The source-alpha register is produced by the existing thumbnail verification.
// Never assume an opaque image is a cutout, and never regenerate it just to change the mat.
fetch('/kpp/tools/thumbnail-standard.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(spec=>{
 const record=spec?.items?.find(x=>x.slug===slug&&x.method==='reviewed-alpha');
 if(record?.sourceAlpha&&/^assets\/(collection-cutouts-hq|thumbnail-cutouts)\/[a-z0-9-]+\.webp$/.test(record.sourceAlpha)){
  alphaPath='/kpp/'+record.sourceAlpha;updatePalette();if(background!=='original')render()
 }
}).catch(()=>{});
function exportDisplay(){
 if(!img.complete||!img.naturalWidth||img.currentSrc!==img.src){photoStatus.textContent=t('画像を読み込んでいます。もう一度お試しください。','Image loading. Please try again.');photoBox.hidden=false;return}
 const color=chosen(),turning=mode==='wear'&&angle>0;
 const sw=turning?img.naturalWidth/3:img.naturalWidth,sh=img.naturalHeight,sx=turning?sw*(angle-1):0;
 const edge=Math.min(2560,Math.max(1600,Math.round(Math.max(sw,sh)))),pic=document.createElement('canvas');pic.width=pic.height=edge;
 const ctx=pic.getContext('2d');const mat=background!=='original'&&!canReplace(),margin=mat?.075:0;
 if(background!=='clear'){ctx.fillStyle=color[2]||'#f7dde5';ctx.fillRect(0,0,edge,edge)}
 const scale=Math.min(edge*(1-2*margin)/sw,edge*(1-2*margin)/sh),dw=sw*scale,dh=sh*scale;
 ctx.drawImage(img,sx,0,sw,sh,(edge-dw)/2,(edge-dh)/2,dw,dh);
 const url=pic.toDataURL('image/png'),name=slug+'-'+(mode==='flat'?'flat':['front','side-a','back','side-b'][angle])+'-'+background+'.png';
 fileForShare=pngFile(url,name);exportURL=URL.createObjectURL(fileForShare);photoImg.src=url;photoDownload.href=exportURL;photoDownload.download=name;for(const e of [photoShare,photoDownload,photoImg])e.style.removeProperty('display');photoBox.hidden=false;photoStatus.textContent=t(edge+' × '+edge+' px　共有メニューで「画像を保存」を選ぶか、画像を長押ししてください。',edge+' × '+edge+' px · Choose Save Image in the share sheet, or hold the image.');
 if(isTouchDevice())shareFile(fileForShare,photoStatus);else photoDownload.click();
 photoBox.scrollIntoView({block:'nearest',behavior:'instant'});
}
exportBtn.onclick=()=>{clearPreview();try{exportDisplay()}catch{clearPreview();photoBox.hidden=false;photoStatus.textContent=t('画像を準備できませんでした。再読み込みしてお試しください。','Could not prepare the image. Reload and try again.')}};

const ctrl=controls(modeOptions,m=>{mode=m;save(modeKey,m);angle=0;scale=1;render()});
const angleCtrl=controls([[0,t('正面','Front')],[1,t('横 A','Side A')],[2,t('背面','Back')],[3,row.mirroredSide?t('横 B（推定）','Side B (estimated)'):t('横 B','Side B')]],a=>{angle=a;scale=1;render()});
ctrl.group.setAttribute('aria-label',t('展示方法','Display mode'));
angleCtrl.group.setAttribute('aria-label',t('見る方向','Viewing angle'));
angleCtrl.group.classList.add('kx-ex-angles');
const note=el('p','kx-ex-note',t('非公式の再現展示です。資料で確認できない背面や素材、寸法などは推定を含みます。','Unofficial reconstruction based on reference material. Unconfirmed textures, backs and dimensions include estimates.'));
if(row.mirroredSide)note.textContent+=' '+t('横 B は左右対称の意匠から横 A を反転した推定表示です。','Side B is an estimated mirror of Side A based on the symmetric design.');
const jump=el('a','kx-ex-jump');
const orbit=el('span','kx-ex-orbit','360°');
orbit.setAttribute('aria-hidden','true');
jump.append(orbit,el('span','',t('3Dで自由に回す','Rotate in 3D')));
jump.setAttribute('aria-label',t('3Dモデルを360度自由に回す','Rotate the 3D model 360 degrees'));
if(!room.id)room.id='kx-ex-3d';jump.href='#'+room.id;room.classList.add('kx-ex-target');
const upper=document.querySelector('.kx-pager-top');
if(upper){const toc=el('nav','kx-detail-toc');toc.setAttribute('aria-label',t('この衣装の展示メニュー','Explore this costume'));
 for(const [id,ja,en] of [['kx-exhibit','衣装展示','Display'],[room.id,'360° 3D','360° 3D'],['field','衣装メモ','Costume notes'],['sources','資料','Sources']]){
  if(id!=='kx-exhibit'&&!document.getElementById(id))continue;const a=el('a','',t(ja,en));a.href='#'+id;toc.append(a);
 }upper.after(toc);}

// The turn strip is three panels wide; anchor each zoom inside its selected panel.
function zoomOrigin(x=.5,y=.5){const turning=mode==='wear'&&angle>0;img.style.transformOrigin=(turning?(angle-1+x)/3:x)*100+'% '+y*100+'%'}
function render(){ctrl.set(mode);angleCtrl.set(angle);angleCtrl.group.hidden=mode==='flat';const turning=mode==='wear'&&angle>0;figure.classList.toggle('kx-ex-turn',turning);figure.style.setProperty('--kx-angle',angle-1);figure.style.setProperty('--kx-ratio',row.turnRatio||2/3);updatePalette();const source=canReplace()&&background!=='original'?alphaPath:root+slug+'/'+(turning?'turn':mode)+'.webp';const identity=JSON.stringify([mode,angle,background,source]);if(selectionIdentity!==identity){selectionIdentity=identity;photoBox.hidden=true;clearPreview()}if(img.getAttribute('src')!==source)img.src=source;img.alt=(lang&&row.titleEn?row.titleEn:row.title)+' '+(lang&&row.lookEn?row.lookEn:row.look)+' '+(mode==='flat'?t('平置き展示','Flat lay'):t('着用展示','Worn display'));if(scale===1)zoomOrigin();img.style.transform='scale('+scale+')';zout.disabled=scale<=1;zin.disabled=scale>=3;}
zin.onclick=()=>{scale=Math.min(3,scale+.5);render()};zout.onclick=()=>{scale=Math.max(1,scale-.5);render()};figure.addEventListener('pointermove',e=>{if(scale<=1)return;const b=figure.getBoundingClientRect();zoomOrigin(Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),Math.max(0,Math.min(1,(e.clientY-b.top)/b.height)))});
let touch=null;figure.addEventListener('pointerdown',e=>{touch=e.clientX});figure.addEventListener('pointerup',e=>{if(mode==='wear'&&scale===1&&touch!==null&&Math.abs(e.clientX-touch)>35){angle=(angle+(e.clientX>touch?3:1))%4;render()}touch=null});
const tools=el('div','kx-ex-tools');tools.append(heading,ctrl.group,angleCtrl.group,palette,exportBtn,jump,note);panel.append(tools,visual,photoBox);if(exhibitPager)panel.append(exhibitPager());room.before(panel);render();
// These fragment targets do not exist (or move) until the async display is installed.
const initialFragment=location.hash;
const fragmentTarget=initialFragment==='#kx-exhibit'?panel:initialFragment==='#'+room.id?room:initialFragment==='#studio'?document.getElementById('studio'):null;
if(fragmentTarget){
 const showFragment=()=>requestAnimationFrame(()=>{if(location.hash===initialFragment)fragmentTarget.scrollIntoView({block:'start',behavior:'instant'})});
 showFragment();
 if(!css.sheet)css.addEventListener('load',showFragment,{once:true});
}
}
run().catch(e=>console.warn('Exhibition unavailable',e));
})();
