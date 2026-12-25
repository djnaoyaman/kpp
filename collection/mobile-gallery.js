/* Collection-specific mobile exhibition rooms. The complete editorial HTML stays in the page. */
(()=>{
 'use strict';
 const root=document.body,main=document.querySelector('main'),toc=document.querySelector('.kx-collection-toc'),tabs=document.getElementById('chapters'),intro=document.querySelector('.hero .intro');
 if(!root||!main||!toc||!tabs||!intro)return;
 const sections=[...main.querySelectorAll(':scope>section[id^="scene"]')],mq=matchMedia('(max-width:760px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 if(sections.length!==4)return;
 const el=(tag,cls,txt)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
 const button=(cls,txt,label)=>{let n=el('button',cls,txt);n.type='button';if(label)n.setAttribute('aria-label',label);return n};
 function arrow(back){
   const b=button('kx-mobile-arrow','',back?'前の衣装':'次の衣装'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','2.3');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
   const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',back?'M15 5L8 12L15 19':'M9 5L16 12L9 19');svg.append(p);b.append(svg);return b;
 }
 const rooms=sections.map((section,i)=>{
  const rail=section.querySelector('.rows'),cards=[...rail.querySelectorAll(':scope>article')],tab=tabs.querySelector('a[href="#'+section.id+'"]'),label=tab.textContent.replace(/\d+\s*$/,'').trim();
  rail.id=section.id+'-rail';rail.setAttribute('role','region');rail.setAttribute('aria-label',label+'の衣装一覧');
  return{section,rail,cards,tab,label,id:section.id,scroll:0,current:0,page:1,per:cards.length<=12?cards.length:10,links:cards.map(c=>{const a=c.querySelector('a.open'),call=a?.querySelector('.call');return{a,call,href:a?.getAttribute('href'),aria:a?.getAttribute('aria-label'),callText:call?.textContent};})};
 });
 const total=rooms.reduce((n,r)=>n+r.cards.length,0),caption=el('p','kx-mobile-caption','横にめぐる、4つの展示室。');caption.hidden=true;intro.append(caption);
 const bar=el('div','kx-mobile-viewbar');bar.hidden=true;const modes=el('div','kx-mobile-views');modes.setAttribute('role','group');modes.setAttribute('aria-label','別冊の表示方法');
 const shelfBtn=button('','展示室'),detailBtn=button('','詳しい解説');modes.append(shelfBtn,detailBtn);bar.append(modes,el('span','kx-mobile-count','全'+total+'着'));toc.append(bar);
 let view='shelves',active=0,page=1,enabled=false,pcCompact=false,restoring=false,restoreTimer=0;
 const byHash=hash=>rooms.findIndex(r=>hash==='#'+r.id),byId=id=>rooms.findIndex(r=>r.id===id);
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),countPages=r=>Math.ceil(r.cards.length/r.per);
 const offset=(r,c)=>c.getBoundingClientRect().left-r.rail.getBoundingClientRect().left+r.rail.scrollLeft-r.rail.clientLeft;
 function scrollPosition(r){
  if(r.rail.clientWidth<=0)return 0;
  if(r.rail.scrollLeft+r.rail.clientWidth>=r.rail.scrollWidth-2)return r.cards.length-1;
  let idx=0,min=Infinity;for(let i=0;i<r.cards.length;i++){const x=Math.abs(offset(r,r.cards[i])-r.rail.scrollLeft);if(x<min){idx=i;min=x}}return idx;
 }
 function syncRoom(r){
  if(!enabled||view!=='shelves')return;
  r.scroll=r.rail.scrollLeft;const n=scrollPosition(r);r.current=n;
  const text=(n+1)+' / '+r.cards.length;if(r.position.textContent!==text)r.position.textContent=text;
  r.position.setAttribute('aria-label',r.label+' 全'+r.cards.length+'着中'+(n+1)+'着目');
  r.prev.disabled=n===0;r.next.disabled=n===r.cards.length-1;
 }
 function seek(r,delta){
  const i=clamp(scrollPosition(r)+delta,0,r.cards.length-1);
  r.rail.scrollTo({left:offset(r,r.cards[i]),behavior:reduce.matches?'instant':'smooth'});
 }
 function makeGridbar(r,bottom=false){
   let box=el('div','kx-mobile-gridbar');box.hidden=true;
   const back=button('kx-mobile-grid-return','棚に戻る'),prev=arrow(true),next=arrow(false),count=el('span','kx-mobile-grid-count');
   prev.setAttribute('aria-label',r.label+' 前の一覧ページ');next.setAttribute('aria-label',r.label+' 次の一覧ページ');count.setAttribute('role','status');count.setAttribute('aria-live','polite');
   back.addEventListener('click',()=>navigate('shelves',rooms.indexOf(r),1,true));
   prev.addEventListener('click',()=>navigate('grid',rooms.indexOf(r),page-1,true));
   next.addEventListener('click',()=>navigate('grid',rooms.indexOf(r),page+1,true));box.append(back,prev,count,next);
   if(bottom)r.rail.after(box);else r.rail.before(box);
   r.gridbars.push({box,prev,next,count});return box;
 }
 for(const [i,r] of rooms.entries()){
  let controls=el('div','kx-mobile-room-controls');controls.hidden=true;
  const nav=el('div','kx-mobile-nav');r.prev=arrow(true);r.next=arrow(false);r.position=el('span','kx-mobile-position','1 / '+r.cards.length);r.position.setAttribute('aria-live','polite');r.position.setAttribute('aria-atomic','true');
  r.prev.setAttribute('aria-label',r.label+' 前の衣装');r.next.setAttribute('aria-label',r.label+' 次の衣装');
  r.prev.setAttribute('aria-controls',r.rail.id);r.next.setAttribute('aria-controls',r.rail.id);
  r.prev.addEventListener('click',()=>seek(r,-1));r.next.addEventListener('click',()=>seek(r,1));nav.append(r.prev,r.position,r.next);
  const all=button('kx-mobile-all','全'+r.cards.length+'着を見る',r.label+' 全'+r.cards.length+'着の一覧を見る');all.addEventListener('click',()=>navigate('grid',i,1,true));controls.append(nav,all);r.rail.before(controls);r.controls=controls;
  r.gridbars=[];makeGridbar(r,false);makeGridbar(r,true);
  let raf=0;r.rail.addEventListener('scroll',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;syncRoom(r)})},{passive:true});
  r.rail.addEventListener('keydown',e=>{if(enabled&&view==='shelves'&&e.target===r.rail&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();seek(r,e.key==='ArrowRight'?1:-1)}});
  r.tab.addEventListener('click',e=>{
    if(!enabled||view==='detail'||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();navigate(view,i,1,true);
  });
  for(const link of r.links){link.a?.addEventListener('click',e=>{
    if(!enabled||view==='detail'||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    try{
      const url=location.pathname+location.search+location.hash;
      const entry={url,slug:new URL(link.a.href,location.href).pathname,scroll:Math.round(scrollY),view,active,page,rails:rooms.map(x=>Math.round(view==='shelves'?x.rail.scrollLeft:x.scroll))};
      sessionStorage.setItem('kpp.collection.return',JSON.stringify(entry));
    }catch{}
  })}
 }
 function stateFromURL(){
  const q=new URLSearchParams(location.search),hash=location.hash;let room=byHash(hash);
  if(/^#look\d+$/.test(hash))return{view:'detail',active:room<0?0:room,page:1,look:hash};
  let v=q.get('view');if(v!=='grid'&&v!=='detail')v='shelves';
  if(room<0)room=byId(q.get('scene'));if(room<0)room=0;
  return{view:v,active:room,page:clamp(Number.parseInt(q.get('page'),10)||1,1,countPages(rooms[room]))};
 }
 function markTabs(){
  for(let i=0;i<rooms.length;i++){if(i===active&&view!=='detail')rooms[i].tab.setAttribute('aria-current','location');else rooms[i].tab.removeAttribute('aria-current')}
 }
 function setLinks(r,mobile){
  for(const l of r.links){if(!l.a)continue;
   if(mobile){let u=new URL(l.href,location.href);u.hash='kx-exhibit';l.a.setAttribute('href',u.pathname+u.search+u.hash);if(l.aria)l.a.setAttribute('aria-label',l.aria.replace('の3D展示を見る','の衣装展示を見る'));if(l.call&&l.call.textContent!=='衣装を見る')l.call.textContent='衣装を見る'}
   else{l.a.setAttribute('href',l.href);if(l.aria)l.a.setAttribute('aria-label',l.aria);if(l.call&&l.call.textContent!==l.callText)l.call.textContent=l.callText}
  }
 }
 function render(state,restoreRails=true){
  if(!enabled)return;
  if(view==='shelves'&&!restoring){for(const r of rooms)r.scroll=r.rail.clientWidth?r.rail.scrollLeft:r.scroll}
  view=state.view;active=clamp(state.active,0,rooms.length-1);page=clamp(state.page||1,1,countPages(rooms[active]));
  root.dataset.kxMobileView=view;root.classList.toggle('kx-collection-compact',view!=='detail');
  caption.hidden=view==='detail';bar.hidden=false;shelfBtn.setAttribute('aria-pressed',String(view!=='detail'));detailBtn.setAttribute('aria-pressed',String(view==='detail'));
  markTabs();
  for(const [i,r] of rooms.entries()){
   r.section.hidden=view==='grid'&&i!==active;r.controls.hidden=view!=='shelves';
   const gridVisible=view==='grid'&&i===active;
   for(const g of r.gridbars){g.box.hidden=!gridVisible;if(gridVisible){g.prev.disabled=page===1;g.next.disabled=page===countPages(r);const first=(page-1)*r.per+1,last=Math.min(page*r.per,r.cards.length);g.count.textContent=first+'–'+last+' / '+r.cards.length;g.count.setAttribute('aria-label',r.label+' 全'+r.cards.length+'着中'+first+'着から'+last+'着');}}
   for(const [j,c] of r.cards.entries())c.hidden=gridVisible&&(j<(page-1)*r.per||j>=page*r.per);
   r.rail.tabIndex=view==='shelves'?0:-1;setLinks(r,view!=='detail');
  }
  if(view==='shelves'&&restoreRails){requestAnimationFrame(()=>{if(!enabled||view!=='shelves')return;for(const r of rooms){r.rail.scrollLeft=r.scroll;syncRoom(r)}});}
 }
 function navigate(v,idx,num,scrollRoom){
   if(!enabled)return;
   const state={view:v,active:clamp(idx,0,rooms.length-1),page:clamp(num||1,1,countPages(rooms[clamp(idx,0,rooms.length-1)]))},u=new URL(location.href);
   if(v==='shelves'){u.searchParams.delete('view');u.searchParams.delete('scene');u.searchParams.delete('page')}
   else{u.searchParams.set('view',v);if(v==='grid'){u.searchParams.set('scene',rooms[state.active].id);u.searchParams.set('page',String(state.page))}else{u.searchParams.delete('scene');u.searchParams.delete('page')}}
   u.hash=scrollRoom?'#'+rooms[state.active].id:'';
   if(u.href!==location.href)history.pushState(null,'',u.pathname+u.search+u.hash);
   render(state);requestAnimationFrame(()=>{if(scrollRoom){const h=rooms[state.active].section.querySelector('h2');rooms[state.active].section.scrollIntoView({block:'start',behavior:'instant'});if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}else window.scrollTo({top:0,behavior:'instant'})});
 }
 shelfBtn.addEventListener('click',()=>navigate('shelves',active,1,false));detailBtn.addEventListener('click',()=>navigate('detail',active,1,false));
 function fromHistory(){if(!enabled)return;const state=stateFromURL();render(state);if(state.look){requestAnimationFrame(()=>document.getElementById(state.look.slice(1))?.scrollIntoView({block:'start',behavior:'instant'}))}}
 window.addEventListener('popstate',fromHistory);window.addEventListener('hashchange',fromHistory);
 function openMobile(){
  if(enabled)return;enabled=true;pcCompact=root.classList.contains('kx-collection-compact');root.classList.add('kx-collection-mobile');render(stateFromURL());
 }
 function closeMobile(){
  if(!enabled)return;enabled=false;delete root.dataset.kxMobileView;root.classList.remove('kx-collection-mobile');root.classList.toggle('kx-collection-compact',pcCompact);bar.hidden=true;caption.hidden=true;
  for(const r of rooms){r.section.hidden=false;r.controls.hidden=true;r.rail.removeAttribute('tabindex');r.tab.removeAttribute('aria-current');for(const g of r.gridbars)g.box.hidden=true;for(const c of r.cards)c.hidden=false;setLinks(r,false)}
  const existing=document.querySelector('.kx-collection-toggle');if(existing){existing.setAttribute('aria-pressed',String(pcCompact));existing.textContent=pcCompact?'読み物表示':'コンパクト表示'}
 }
 function applyDevice(){if(mq.matches)openMobile();else closeMobile()}
 mq.addEventListener?.('change',applyDevice);applyDevice();
 function restoreReturn(event){
  if(!enabled||restoring)return;
  const navigation=performance.getEntriesByType('navigation')[0];
  const q=new URLSearchParams(location.search);
  if(!event.persisted&&navigation?.type!=='back_forward'&&q.get('return')!=='collection')return;
  try{
   const saved=JSON.parse(sessionStorage.getItem('kpp.collection.return')||'null');
   if(!saved||!Array.isArray(saved.rails)||saved.rails.length!==rooms.length||typeof saved.url!=='string')return;
   const u=new URL(saved.url,location.origin);if(u.pathname!==location.pathname||u.origin!==location.origin)return;
   const state=stateFromURL();if(state.view!==saved.view||state.active!==saved.active||state.page!==saved.page)return;
   restoring=true;for(const [i,r] of rooms.entries())r.scroll=Number.isFinite(saved.rails[i])?saved.rails[i]:0;render(state,false);
   clearTimeout(restoreTimer);restoreTimer=setTimeout(()=>{if(view==='shelves'){for(const r of rooms){r.rail.scrollLeft=r.scroll;syncRoom(r)}}if(Number.isFinite(saved.scroll))window.scrollTo({top:saved.scroll,behavior:'instant'});restoring=false},90);
  }catch{restoring=false}
 }
 window.addEventListener('pageshow',restoreReturn);
})();
