(()=>{'use strict';
const root='/kpp/assets/exhibition/', lang=new URLSearchParams(location.search).get('lang')==='en'||document.documentElement.lang==='en';
const t=(ja,en)=>lang?en:ja;
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const pick=(key)=>{try{return sessionStorage.getItem(key)||'wear'}catch{return 'wear'}};
const save=(key,val)=>{try{sessionStorage.setItem(key,val)}catch{}};
function controls(options,fn){const group=el('div','kx-ex-controls plain');group.setAttribute('role','group');const buttons=options.map(([value,label])=>{const b=el('button','',label);b.type='button';b.onclick=()=>fn(value);group.append(b);return [value,b]});return {group,set:v=>buttons.forEach(([value,b])=>b.setAttribute('aria-pressed',String(v===value)))}}
const modeOptions=[['wear',t('着用展示','Worn display')],['flat',t('平置き展示','Flat lay')]];
const modeKey='kpp.exhibition.mode';

// All costume pages share the wardrobe's order, including the single/extra boundary.
// Build both controls from the same manifest so future displays are included automatically.
function installPager(rows,slug){
 const navBar=document.querySelector('#ppp-study .lookNav'),main=document.querySelector('#ppp-study main');
 const items=rows.filter(r=>r&&/^[a-z0-9][a-z0-9-]*$/.test(r.slug));
 const i=items.findIndex(r=>r.slug===slug),n=items.length;
 if(i<0||n<2||!navBar||!main||document.querySelector('.kx-look-pager'))return;
 const label=r=>lang?(r.titleEn||r.title):r.title;
 const look=r=>lang?(r.lookEn||r.look):r.look;
 const link=(r,exhibit=false)=>{
   const u=new URL('/kpp/'+r.slug+'/',location.origin);
   if(lang)u.searchParams.set('lang','en');
   if(new URLSearchParams(location.search).get('mina_internal')==='1')u.searchParams.set('mina_internal','1');
   return u.pathname+u.search+(exhibit?'#kx-exhibit':'');
 };
 const prev=items[(i+n-1)%n],next=items[(i+1)%n];
 function position(){
   const s=el('span','kx-pager-count',String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0'));
   s.setAttribute('aria-label',t('全'+n+'着のうち'+(i+1)+'着目','Costume '+(i+1)+' of '+n));
   return s;
 }
 function direction(r,back,expanded,exhibit=false){
   const labelText=back?t('前の衣装','Previous costume'):t('次の衣装','Next costume');
   const a=el('a','kx-pager-card '+(back?'kx-pager-prev':'kx-pager-next'));
   a.href=link(r,exhibit);a.rel=back?'prev':'next';
   a.setAttribute('aria-label',labelText+' · '+label(r)+' · '+look(r));
   const arrow=el('span','kx-pager-arrow',back?'‹':'›');arrow.setAttribute('aria-hidden','true');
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
 top.append(direction(prev,true,false),position(),direction(next,false,false));
 navBar.after(top);
 const bottom=el('nav','kx-look-pager kx-pager-bottom');
 bottom.setAttribute('aria-label',t('前後の衣装','Previous and next costumes'));
 const head=el('div','kx-pager-bottom-head');
 const title=el('strong','',t('次の衣装へ','Continue exploring'));
 const index=el('a','kx-pager-index',t('全衣装一覧','All costumes'));
 index.href=(lang?'/kpp/en/':'/kpp/')+'#indexPane';
 head.append(title,position(),index);
 const grid=el('div','kx-pager-bottom-grid');
 grid.append(direction(prev,true,true),direction(next,false,true));
 bottom.append(head,grid);main.after(bottom);
 return ()=>{
   const nav=el('nav','kx-look-pager kx-pager-exhibit');
   nav.setAttribute('aria-label',t('展示から前後の衣装を見る','Browse nearby costume displays'));
   nav.append(direction(prev,true,true,true),position(),direction(next,false,true,true));
   return nav;
 };
}

async function run(){const res=await fetch(root+'manifest.json',{cache:'no-cache'});if(!res.ok)return;const rows=await res.json();const map=new Map(rows.map(r=>[r.slug,r]));for(const a of document.querySelectorAll('.kx-menu a')){const copy=a.cloneNode(true);copy.querySelectorAll('rt,rp').forEach(x=>x.remove());const val=copy.textContent.trim();if(/^全\d+着を探す$/.test(val))a.textContent='全'+rows.length+'着を探す';else if(/^All \d+ looks$/.test(val))a.textContent='All '+rows.length+' looks';}const css=document.createElement('link');css.rel='stylesheet';css.href='/kpp/assets/exhibition.css?v=4';document.head.append(css);
const list=document.querySelector('#wardrobe');if(list){const cards=[...list.querySelectorAll('li>a')].map(a=>{const img=a.querySelector('img'),slug=new URL(a.href).pathname.split('/').filter(Boolean).pop();if(!img)return null;return {a,img,r:map.get(slug),src:img.getAttribute('src'),alt:img.alt}}).filter(Boolean);
const toolbar=el('div','kx-ex-toolbar'),status=el('span','kx-ex-status');const ctrl=controls(modeOptions,set);toolbar.append(ctrl.group,status);list.before(toolbar);
function set(mode){ctrl.set(mode);save(modeKey,mode);for(const {a,img,r,src,alt} of cards){const ready=r?.ready;const unavailable=mode==='flat'&&!ready;a.classList.toggle('kx-ex-pending',unavailable);a.classList.toggle('kx-ex-ready',!!ready);img.style.visibility=unavailable?'hidden':'';img.src=ready?(mode==='wear'?r.source:root+r.slug+'/flat.webp'):src;img.alt=ready?(lang&&r.titleEn?r.titleEn:r.title)+' '+(lang&&r.lookEn?r.lookEn:r.look)+' '+(mode==='flat'?t('平置き展示','flat lay'):t('着用展示','worn display')):alt;let label=a.querySelector('.kx-ex-label');if(unavailable&&!label){label=el('small','kx-ex-label',t('平置き展示 準備中','Flat lay in preparation'));a.querySelector('div')?.append(label)}if(label)label.hidden=!unavailable;}
status.textContent=t('新しい展示 '+rows.filter(r=>r.ready).length+' / '+rows.length+'着','New displays '+rows.filter(r=>r.ready).length+' / '+rows.length);}
set(pick(modeKey));return}
const slug=location.pathname.replace(/\/index\.html$/,'/').split('/').filter(Boolean).pop(),row=map.get(slug),canvas=document.getElementById('dress');const exhibitPager=installPager(rows,slug);if(!row?.ready||!canvas)return;
const room=canvas.closest('.room')||canvas.closest('section');if(!room)return;
const panel=el('section','kx-ex-panel plain');panel.id='kx-exhibit';panel.setAttribute('aria-label',t('衣装の再現展示','Costume reconstruction display'));const heading=el('h2','kx-ex-title',t('衣装展示','Costume display'));heading.append(el('span','kx-ex-current',lang?(row.titleEn||row.title):row.title));
const visual=el('div','kx-ex-visual'),figure=el('div','kx-ex-figure'),img=el('img','kx-ex-img');img.decoding='async';figure.append(img);visual.append(figure);const zoom=el('div','kx-ex-zoom');const zin=el('button','','＋'),zout=el('button','','−');zin.type=zout.type='button';zin.setAttribute('aria-label',t('拡大','Zoom in'));zout.setAttribute('aria-label',t('縮小','Zoom out'));zoom.append(zout,zin);visual.append(zoom);
let mode=pick(modeKey),angle=0,scale=1;
const ctrl=controls(modeOptions,m=>{mode=m;save(modeKey,m);angle=0;scale=1;render()});
const angleCtrl=controls([[0,t('正面','Front')],[1,t('横 A','Side A')],[2,t('背面','Back')],[3,t('横 B','Side B')]],a=>{angle=a;scale=1;render()});
ctrl.group.setAttribute('aria-label',t('展示方法','Display mode'));
angleCtrl.group.setAttribute('aria-label',t('見る方向','Viewing angle'));
angleCtrl.group.classList.add('kx-ex-angles');
const note=el('p','kx-ex-note',t('非公式の再現展示です。資料で確認できない背面や素材、寸法などは推定を含みます。','Unofficial reconstruction based on reference material. Unconfirmed textures, backs and dimensions include estimates.'));
const jump=el('a','kx-ex-jump');
const orbit=el('span','kx-ex-orbit','360°');
orbit.setAttribute('aria-hidden','true');
jump.append(orbit,el('span','',t('3Dで自由に回す','Rotate in 3D')));
jump.setAttribute('aria-label',t('3Dモデルを360度自由に回す','Rotate the 3D model 360 degrees'));
if(!room.id)room.id='kx-ex-3d';jump.href='#'+room.id;room.classList.add('kx-ex-target');
function render(){ctrl.set(mode);angleCtrl.set(angle);angleCtrl.group.hidden=mode==='flat';const turning=mode==='wear'&&angle>0;figure.classList.toggle('kx-ex-turn',turning);figure.style.setProperty('--kx-angle',angle-1);figure.style.setProperty('--kx-ratio',row.turnRatio||2/3);img.src=root+slug+'/'+(turning?'turn':mode)+'.webp';img.alt=(lang&&row.titleEn?row.titleEn:row.title)+' '+(lang&&row.lookEn?row.lookEn:row.look)+' '+(mode==='flat'?t('平置き展示','Flat lay'):t('着用展示','Worn display'));img.style.transform='scale('+scale+')';zout.disabled=scale<=1;zin.disabled=scale>=3;}
zin.onclick=()=>{scale=Math.min(3,scale+.5);render()};zout.onclick=()=>{scale=Math.max(1,scale-.5);render()};figure.addEventListener('pointermove',e=>{if(scale<=1)return;const b=figure.getBoundingClientRect();img.style.transformOrigin=((e.clientX-b.left)/b.width*100)+'% '+((e.clientY-b.top)/b.height*100)+'%'});
let touch=null;figure.addEventListener('pointerdown',e=>{touch=e.clientX});figure.addEventListener('pointerup',e=>{if(mode==='wear'&&scale===1&&touch!==null&&Math.abs(e.clientX-touch)>35){angle=(angle+(e.clientX>touch?3:1))%4;render()}touch=null});
const tools=el('div','kx-ex-tools');tools.append(heading,ctrl.group,angleCtrl.group,jump,note);panel.append(tools,visual);if(exhibitPager)panel.append(exhibitPager());room.before(panel);render();
if(location.hash==='#kx-exhibit'){
 const showExhibit=()=>requestAnimationFrame(()=>panel.scrollIntoView({block:'start',behavior:'instant'}));
 showExhibit();
 if(!css.sheet)css.addEventListener('load',showExhibit,{once:true});
}
}
run().catch(e=>console.warn('Exhibition unavailable',e));
})();
