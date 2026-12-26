'use strict';
(()=>{
const ROOT='/kpp/',KEY='kpp.gallery.v1',MAX_HISTORY=12,MAX_RESULTS=12,slugPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const unique=(a,n)=>Array.isArray(a)?[...new Set(a.filter(s=>typeof s==='string'&&slugPattern.test(s)))].slice(0,n):[];
const normalise=raw=>({favorites:unique(raw?.favorites,250),compare:unique(raw?.compare,2),history:unique(raw?.history,MAX_HISTORY)});
const safeParse=s=>{try{return normalise(JSON.parse(s))}catch{return normalise(null)}};
function reduce(raw,action,slug){
 const s=normalise(raw);
 if(action==='reset-all')return normalise(null);
 if(action==='clear-history')s.history=[];
 if(action==='clear-favorites')s.favorites=[];
 if(action==='clear-compare')s.compare=[];
 if(typeof slug==='string'&&slugPattern.test(slug)){
  if(action==='view')s.history=[slug,...s.history.filter(x=>x!==slug)].slice(0,MAX_HISTORY);
  if(action==='favorite')s.favorites=s.favorites.includes(slug)?s.favorites.filter(x=>x!==slug):[slug,...s.favorites].slice(0,250);
  if(action==='compare')s.compare=s.compare.includes(slug)?s.compare.filter(x=>x!==slug):s.compare.length<2?[...s.compare,slug]:s.compare;
  if(action==='remove-history')s.history=s.history.filter(x=>x!==slug);
 }
 return s;
}
const isEN=()=>document.documentElement.lang==='en'||new URLSearchParams(location.search).get('lang')==='en'||(location.hash==='#english'&&!!document.querySelector('.kf-en'));
const t=(ja,en)=>isEN()?en:ja;
const el=(tag,cls,...kids)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(kids.length)e.append(...kids);return e};
const button=(label,action,slug)=>{let b=el('button','kga-button',label);b.type='button';b.dataset.action=action;if(slug)b.dataset.slug=slug;return b};
let manifest=[],map=new Map(),state=normalise(null),storageOK=true,tab='favorites',query='',limit=MAX_RESULTS,lastTrigger=null,confirmPending=null,current='',loadError=false,dialog;
let triggers=[],quickBars=[],status='',extraLabels=new Map();
const css=el('link');css.rel='stylesheet';css.href=ROOT+'assets/gallery-tools.css?v=1';document.head.append(css);
function load(){try{state=safeParse(localStorage.getItem(KEY));storageOK=true}catch{storageOK=false}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true}catch{storageOK=false}}
function prune(){state=normalise({favorites:state.favorites.filter(s=>map.has(s)),compare:state.compare.filter(s=>map.has(s)),history:state.history.filter(s=>map.has(s))})}
function title(r){return isEN()?r.titleEn||r.title:r.title}
function look(r){return isEN()?r.lookEn||r.look:r.look}
function url(r){const u=new URL(ROOT+r.slug+'/',location.origin),q=new URLSearchParams(location.search);if(isEN())u.searchParams.set('lang','en');if(q.get('mina_internal')==='1')u.searchParams.set('mina_internal','1');return u.pathname+u.search+'#kx-exhibit'}
function thumb(r){const i=el('img','kga-thumb');i.width=480;i.height=480;i.loading='lazy';i.decoding='async';i.src=r.source;i.alt=title(r)+' — '+look(r)+' '+t('着用展示','worn display');return i}
function favoriteButton(slug){const yes=state.favorites.includes(slug),b=button(yes?t('お気に入り解除','Remove favorite'):t('お気に入りに登録','Save favorite'),'favorite',slug);b.setAttribute('aria-pressed',String(yes));return b}
function compareButton(slug){const yes=state.compare.includes(slug),b=button(yes?t('比較から外す','Remove from comparison'):t('比較に追加','Add to comparison'),'compare',slug);b.setAttribute('aria-pressed',String(yes));b.disabled=!yes&&state.compare.length>=2;if(b.disabled)b.title=t('比較は2着まで。比較タブから解除してください。','Choose up to two. Remove one from the Compare tab.');return b}
function showStatus(s){status=s;if(dialog?.open){const e=dialog.querySelector('.kga-status');if(e)e.textContent=status}}
function doAction(action,slug){
 if(slug&&!map.has(slug))return;
 if(action==='compare'&&state.compare.length===2&&!state.compare.includes(slug)){showStatus(t('比較は2着までです。','Choose up to two costumes.'));return}
 state=reduce(state,action,slug);save();
 if(action==='favorite')status=state.favorites.includes(slug)?t('お気に入りに登録しました。','Saved to favorites.'):t('お気に入りから外しました。','Removed from favorites.');
 else if(action==='compare')status=state.compare.includes(slug)?t('比較に追加しました（'+state.compare.length+'/2）。','Added to comparison ('+state.compare.length+'/2).'):t('比較から外しました。','Removed from comparison.');
 else if(action==='remove-history')status=t('履歴から外しました。','Removed from recent history.');
 else if(action.startsWith('clear-')||action==='reset-all')status=t('この端末の記録を消去しました。','Saved data cleared on this device.');
 if(!storageOK)status+=' '+t('この端末には保存できません。','Local storage is unavailable.');
 repaint();
}
function statusText(){return t('登録・比較・履歴はこの端末にだけ保存されます。','Favorites, comparisons and history stay on this device.')+(storageOK?'':' '+t('保存不可：操作はこのページ内のみ有効です。','Storage unavailable: changes last only on this page.'))}
function card(r,which){const row=el('article','kga-card'),a=el('a','kga-card-link',thumb(r),el('div','kga-card-name',el('strong','',title(r)),el('span','',look(r))));a.href=url(r);const buttons=el('div','kga-card-actions',favoriteButton(r.slug),compareButton(r.slug));if(which==='history')buttons.append(button(t('履歴から外す','Remove from history'),'remove-history',r.slug));row.append(a,buttons);return row}
const tabLabel={favorites:()=>t('お気に入り','Favorites'),compare:()=>t('比較','Compare'),history:()=>t('最近見た衣装','Recent'),search:()=>t('衣装を探す','Find costumes')};
const clearLabel={favorites:()=>t('お気に入りを全解除','Clear favorites'),compare:()=>t('比較をクリア','Clear comparison'),history:()=>t('履歴を消去','Clear history')};
function empty(what){const p=el('div','kga-empty',el('p','',what),button(t('衣装を探す','Find costumes'),'tab-search'));return p}
function comparison(){
 const section=el('div','kga-compare-grid');
 for(let i=0;i<2;i++){const slug=state.compare[i],r=map.get(slug||'');
  if(!r){const b=el('div','kga-compare-slot kga-compare-empty',el('span','',String(i+1).padStart(2,'0')),el('p','',t('比較する衣装を選ぶ','Choose a costume')),button(t('衣装を探す','Find costumes'),'tab-search'));section.append(b);continue}
  const a=el('a','kga-compare-image',thumb(r));a.href=url(r);const b=el('div','kga-compare-slot',a,el('strong','',title(r)),el('p','',look(r)),compareButton(r.slug));section.append(b);
 }
 return section
}
const clean=s=>String(s||'').normalize('NFKC').toLocaleLowerCase('ja').replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[・〜～ー.,'“”’！!？?「」()\-_/、。]+/g,'').replace(/\s+/g,' ').trim();
function matches(r,needle){const hay=clean([r.slug,r.title,r.look,r.titleEn,r.lookEn,extraLabels.get(r.slug)].join(' '));return clean(needle).split(' ').every(w=>!w||hay.includes(w))}
function paintSearchResults(list){const hits=manifest.filter(r=>matches(r,query));list.replaceChildren(el('p','kga-count',t(hits.length+'着',''+hits.length+' costumes')));
 if(!hits.length){list.append(el('p','kga-empty',t('該当する衣装がありません。別の言葉で探してください。','No costumes match. Try a different search.')));return}
 const rows=el('div','kga-results');for(const r of hits.slice(0,limit))rows.append(card(r,'search'));list.append(rows);
 if(hits.length>limit)list.append(button(t('もっと見る（'+limit+'/'+hits.length+'）','Show more ('+limit+'/'+hits.length+')'),'more'));
}
function render(){
 if(!dialog)return;
 const focused=document.activeElement?.dataset?.action,focusedSlug=document.activeElement?.dataset?.slug;
 const oldScroll=dialog.querySelector('.kga-body')?.scrollTop||0;
 const focusInput=document.activeElement?.classList?.contains('kga-search'),cursor=focusInput?document.activeElement.selectionStart:0;
 dialog.replaceChildren();dialog.lang=isEN()?'en':'ja';
 const heading=el('h2','kga-title',t('マイ衣装棚','My costume gallery'));heading.id='kga-title';
 const close=button(t('閉じる','Close'),'close');close.classList.add('kga-close');
 dialog.append(el('div','kga-heading',heading,close));
 if(current&&map.has(current)){const row=map.get(current),cur=el('div','kga-current',el('span','',t('この衣装','This costume')+'：'+title(row)),favoriteButton(current),compareButton(current));dialog.append(cur)}
 const tabs=el('nav','kga-tabs');tabs.setAttribute('aria-label',t('衣装棚','My gallery'));
 for(const key of Object.keys(tabLabel)){const n=key==='search'?'':key==='compare'?' '+state[key].length+'/2':' '+state[key].length,b=button(tabLabel[key]()+n,'tab-'+key);b.setAttribute('aria-pressed',String(tab===key));tabs.append(b)}
 dialog.append(tabs);
 const stat=el('p','kga-status',status||statusText());stat.setAttribute('role','status');stat.setAttribute('aria-live','polite');dialog.append(stat);
 const body=el('div','kga-body');
 if(loadError){body.append(el('p','kga-empty',t('衣装データを読み込めませんでした。ページを再読み込みしてください。','Unable to load costumes. Please reload the page.')));}
 else if(tab==='compare'){body.append(el('p','kga-note',t('同じ大きさの着用展示で、2着を並べて見られます。','Compare two worn-display images at the same size.')),comparison());if(state.compare.length)body.append(button(clearLabel.compare(),'ask-clear-compare'));}
 else if(tab==='search'){const label=el('label','kga-search-label',t('曲名・衣装名で探す','Search titles or looks')),input=el('input','kga-search');input.type='search';input.placeholder=t('例：ファミリーパーティー','e.g. Family Party');input.maxLength=100;input.value=query;label.append(input);const list=el('div','kga-search-results');input.addEventListener('input',()=>{query=input.value;limit=MAX_RESULTS;paintSearchResults(list)});body.append(label,list);paintSearchResults(list);}
 else {const slugs=state[tab].filter(s=>map.has(s));if(!slugs.length)body.append(empty(tab==='favorites'?t('まだお気に入りがありません。','No favorites yet.'):t('まだ閲覧履歴がありません。','No recent costumes yet.')));else{const results=el('div','kga-results');for(const s of slugs)results.append(card(map.get(s),tab));body.append(results,button(clearLabel[tab](),'ask-clear-'+tab));}}
 dialog.append(body);
 const footer=el('div','kga-footer',el('p','',statusText()),button(t('この端末の衣装棚を初期化','Reset this device’s gallery'),'ask-reset-all'));dialog.append(footer);
 if(confirmPending){const box=el('div','kga-confirm',el('p','',t('この端末の記録を消します。よろしいですか？','Clear the selected saved data from this device?')),button(t('消去する','Clear data'),'confirm-clear'),button(t('キャンセル','Cancel'),'cancel-clear'));box.setAttribute('role','alert');body.prepend(box);}
 body.scrollTop=oldScroll;
 if(dialog.open){
 if(focusInput){const q=dialog.querySelector('.kga-search');q?.focus({preventScroll:true});try{q?.setSelectionRange(cursor,cursor)}catch{}}
 else if(focused){const f=[...dialog.querySelectorAll('button')].find(b=>b.dataset.action===focused&&b.dataset.slug===focusedSlug&&!b.disabled);f?.focus({preventScroll:true})}
 }
}
function open(which='favorites',initial){if(!dialog)return;lastTrigger=document.activeElement;tab=which;status='';confirmPending=null;if(initial!==undefined){query=initial;limit=MAX_RESULTS}render();if(!dialog.open)dialog.showModal();dialog.querySelector('.kga-close')?.focus()}
function repaint(){for(const b of triggers){b.lang=isEN()?'en':'ja';b.textContent=t('衣装棚','My gallery')+(state.favorites.length?' '+state.favorites.length:'');b.setAttribute('aria-label',t('マイ衣装棚を開く','Open my costume gallery'))}
 for(const d of quickBars){const focused=d.contains(document.activeElement)?document.activeElement.dataset.action:'';d.replaceChildren(favoriteButton(current),compareButton(current),button(t('衣装棚を見る','Open gallery'),'open-compare'));const s=el('span','kga-quick-status',status);s.setAttribute('role','status');d.append(s);if(focused)d.querySelector('[data-action="'+focused+'"]')?.focus({preventScroll:true})}
 if(dialog?.open)render()
}
function handle(e){
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const action=b.dataset.action,slug=b.dataset.slug;
 if(action==='close'){dialog.close();return}
 if(action.startsWith('tab-')){const next=action.slice(4);if(!Object.hasOwn(tabLabel,next))return;tab=next;confirmPending=null;status='';render();dialog.querySelector('[data-action="'+action+'"]')?.focus({preventScroll:true});return}
 if(action.startsWith('ask-')){confirmPending=action.slice(4);render();dialog.querySelector('[data-action=confirm-clear]')?.focus({preventScroll:true});return}
 if(action==='cancel-clear'){confirmPending=null;render();return}
 if(action==='confirm-clear'){const a=confirmPending;confirmPending=null;if(a)doAction(a);return}
 if(action==='more'){const list=dialog.querySelector('.kga-search-results'),before=list.querySelectorAll('.kga-card-link').length;limit+=MAX_RESULTS;paintSearchResults(list);const firstNew=list.querySelectorAll('.kga-card-link')[before];firstNew?.focus();return}
 if(action==='open-compare'){open('compare');return}
 if(['favorite','compare','remove-history'].includes(action)){doAction(action,slug);return}
}
function initTriggers(){
 const prefs=document.querySelector('.accessPrefs');
 if(prefs){const b=button('','open-gallery');b.classList.add('kga-trigger');b.addEventListener('click',()=>open());prefs.append(b);triggers.push(b)}
 const index=document.querySelector('#indexPane');if(index&&document.querySelector('#wardrobe')){const target=index.querySelector('.indexHead > div:first-child');const b=button(t('衣装棚','My gallery'),'open-search');b.classList.add('kga-index-trigger');b.setAttribute('aria-label',t('衣装棚で保存・比較','Save and compare in gallery'));b.addEventListener('click',()=>open('search',document.querySelector('#find')?.value||''));if(target){target.classList.add('kga-index-heading');target.append(b)}else index.querySelector('#wardrobe').after(b)}
 if(current&&map.has(current)){
  const main=document.querySelector('#ppp-study main')||document.querySelector('main');
  if(main){const d=el('div','kga-quick');d.setAttribute('aria-label',t('この衣装を保存・比較','Save or compare this costume'));d.addEventListener('click',handle);if(location.hash)main.append(d);else main.prepend(d);quickBars.push(d)}
 }
}
async function init(){
 load();try{const res=await fetch(ROOT+'assets/exhibition/manifest.json');if(!res.ok)throw Error('manifest');const rows=await res.json();manifest=rows.filter(r=>r?.ready&&slugPattern.test(r.slug)&&typeof r.source==='string'&&r.source.startsWith(ROOT)&&typeof r.title==='string'&&typeof r.look==='string');map=new Map(manifest.map(r=>[r.slug,r]));if(!manifest.length)throw Error('manifest empty');prune();for(const li of document.querySelectorAll('#wardrobe li[data-name]')){const a=li.querySelector('a[href]');if(a){const ps=new URL(a.href).pathname.split('/').filter(Boolean);const s=ps[ps.length-1];if(map.has(s))extraLabels.set(s,li.dataset.name)}}const parts=location.pathname.slice(ROOT.length).split('/').filter(Boolean).filter(s=>s!=='index.html');if(parts.length===1&&map.has(parts[0])){current=parts[0];state=reduce(state,'view',current);save()}}catch{loadError=true}
 dialog=el('dialog','kga-dialog');dialog.setAttribute('aria-labelledby','kga-title');dialog.addEventListener('click',handle);dialog.addEventListener('close',()=>{if(lastTrigger?.isConnected)lastTrigger.focus({preventScroll:true})});document.body.append(dialog);
 initTriggers();repaint();
 addEventListener('storage',ev=>{if((ev.key===KEY||ev.key===null)&&!loadError){load();prune();repaint()}});
 addEventListener('hashchange',()=>{for(const b of document.querySelectorAll('.kga-index-trigger'))b.textContent=t('衣装棚','My gallery');repaint()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})()
