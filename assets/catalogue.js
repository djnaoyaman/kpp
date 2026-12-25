(()=>{
  const form=document.getElementById('find'),wardrobe=document.getElementById('wardrobe');
  if(!form||!wardrobe)return;
  const list=Array.from(wardrobe.querySelectorAll('li')),buttons=Array.from(document.querySelectorAll('#indexPane [data-kind]'));
  const tally=document.getElementById('tally'),en=document.documentElement.lang==='en',empty=document.getElementById('nothing');
  const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s・〜～ー.,'"“”’！!？?「」()\-_/、。]+/g,'').replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
  const labels=list.map(el=>norm(el.dataset.name+' '+el.innerText)),index=new Map(list.map((el,i)=>[el,i]));
  let kind='all',order='default';
  const controls=document.createElement('div');controls.className='kx-index-options';
  const label=document.createElement('label');label.className='kx-sort-label';label.textContent=en?'Sort by':'並べ替え';
  const sort=document.createElement('select');sort.id='kx-sort';sort.setAttribute('aria-label',en?'Sort costumes':'衣装の並べ替え');
  const modes=[['default',en?'Collection order':'展示順'],['recent',en?'Recently added':'登録の新しい順'],['year-asc',en?'Oldest year first':'年代の古い順'],['year-desc',en?'Newest year first':'年代の新しい順']];
  modes.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;sort.append(o)});label.append(sort);
  const reset=document.createElement('button');reset.type='button';reset.className='kx-filter-reset';reset.textContent=en?'Clear filters':'絞り込みを解除';controls.append(label,reset);
  document.querySelector('#indexPane .indexHead')?.after(controls);
  function apply(){
    const query=form.value.trim(),words=query.normalize('NFKC').split(/\s+/).map(norm).filter(Boolean),joined=words.join('');
    let n=0;
    list.forEach((item,i)=>{const hit=kind==='all'||kind===item.dataset.source||kind===item.dataset.group;item.hidden=!(hit&&(labels[i].includes(joined)||words.every(w=>labels[i].includes(w))));if(!item.hidden)n++});
    const compare=(a,b)=>order==='recent'?index.get(b)-index.get(a):order==='year-asc'?(+a.dataset.year)-(+b.dataset.year)||index.get(a)-index.get(b):order==='year-desc'?(+b.dataset.year)-(+a.dataset.year)||index.get(a)-index.get(b):index.get(a)-index.get(b);
    const sorted=list.slice().sort(compare);
    if(sorted.some((el,i)=>wardrobe.children[i]!==el))wardrobe.append(...sorted);
    tally.textContent=en?n+' / '+list.length+' looks':n+' / '+list.length+'着';
    empty.hidden=n>0;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===kind)));sort.value=order;reset.disabled=!form.value&&kind==='all'&&order==='default';
  }
  function read(){
    const a=new URLSearchParams(location.search);kind=buttons.some(b=>b.dataset.kind===a.get('group'))?a.get('group'):'all';
    form.value=a.get('q')||'';order=modes.some(([v])=>v===a.get('sort'))?a.get('sort'):'default';apply();
  }
  function filter(){
    apply();const u=new URL(location.href);
    if(form.value)u.searchParams.set('q',form.value);else u.searchParams.delete('q');
    if(kind==='all')u.searchParams.delete('group');else u.searchParams.set('group',kind);
    if(order==='default')u.searchParams.delete('sort');else u.searchParams.set('sort',order);
    u.hash='indexPane';history.replaceState(history.state,'',u);
  }
  function clear(){form.value='';kind='all';order='default';filter();form.focus({preventScroll:true})}
  form.addEventListener('input',filter);sort.addEventListener('change',()=>{order=sort.value;filter()});
  buttons.forEach(b=>b.addEventListener('click',()=>{kind=b.dataset.kind;filter()}));
  reset.addEventListener('click',clear);empty.querySelector('button')?.addEventListener('click',clear);
  for(const a of document.querySelectorAll('[data-jump]'))a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const target=new URL(a.href);if(target.pathname!==location.pathname)return;
    e.preventDefault();history.pushState(null,'',a.href);read();document.getElementById('indexPane').scrollIntoView();if(a.dataset.jump==='focus')form.focus({preventScroll:true});
  });
  // A trail is local to this browser tab, not part of a shared/public search result.
  // Retain a bounded history so Back/Forward can restore earlier searches too.
  const trailKey='kpp.catalogue.trails';
  wardrobe.addEventListener('click',e=>{
   const a=e.target.closest('li>a');if(!a||e.defaultPrevented||(a.target&&a.target!=='_self')||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   const u=new URL(location.href);u.hash='indexPane';u.searchParams.delete('return');
   const dest=new URL(a.href);const slug=dest.pathname.replace(/\/index\.html$/,'/');
   const slugs=[...wardrobe.children].filter(li=>!li.hidden&&li.querySelector('a')).map(li=>new URL(li.querySelector('a').href).pathname.replace(/\/index\.html$/,'/').split('/').filter(Boolean).pop());
   try{
    const token=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
    const trails=JSON.parse(sessionStorage.getItem(trailKey)||'{}');
    trails[token]={url:u.pathname+u.search+u.hash,scroll:Math.round(scrollY),slug,matchedSlug:slug,slugs,lang:en?'en':'ja'};
    sessionStorage.setItem(trailKey,JSON.stringify(Object.fromEntries(Object.entries(trails).slice(-12))));
    dest.searchParams.set('browse',token);dest.searchParams.delete('scope');
    if(u.searchParams.get('mina_internal')==='1')dest.searchParams.set('mina_internal','1');
    e.preventDefault();location.assign(dest.pathname+dest.search+dest.hash);
   }catch{}
  });
  function restore(){
   const token=new URLSearchParams(location.search).get('return');if(!token)return;
   try{
    const trails=JSON.parse(sessionStorage.getItem(trailKey)||'{}');
    const a=trails[token];const u=new URL(location.href);
    u.searchParams.delete('return');history.replaceState(history.state,'',u);
    if(!a||!Array.isArray(a.slugs))return;
    // Restore the selected result, including after browsing another costume or changing language.
    const target=list.find(li=>new URL(li.querySelector('a').href).pathname.replace(/\/index\.html$/,'/')===a.matchedSlug);
    if(target&&!target.hidden)requestAnimationFrame(()=>target.scrollIntoView({block:'center',behavior:'instant'}));else requestAnimationFrame(()=>document.getElementById('indexPane').scrollIntoView());
   }catch{}
  }
  addEventListener('pageshow',()=>{read();restore()});addEventListener('popstate',read);read();restore();
})()
