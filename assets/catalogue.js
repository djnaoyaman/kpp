(()=>{
  const form=document.getElementById('find'),wardrobe=document.getElementById('wardrobe');
  if(!form||!wardrobe)return;
  const list=Array.from(wardrobe.querySelectorAll('li')),buttons=Array.from(document.querySelectorAll('#indexPane [data-kind]'));
  const tally=document.getElementById('tally'),en=document.documentElement.lang==='en',empty=document.getElementById('nothing');
  const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s・〜～ー.,'"“”’！!？?「」()\-_/、。]+/g,'').replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
  const labels=list.map(el=>norm(el.dataset.name+' '+el.innerText)),index=new Map(list.map((el,i)=>[el,i]));
  let volume='all',source='all',order='default';
  const controls=document.createElement('div');controls.className='kx-index-options kx-index-refined';
  // The two axes are independent: edition × source type. Legacy group=mv/live/etc remains valid.
  const makeFilter=(id,title,options)=>{
    const wrap=document.createElement('label');wrap.className='kx-axis-label';
    const caption=document.createElement('span');caption.textContent=title;
    const select=document.createElement('select');select.id=id;select.setAttribute('aria-label',title);
    options.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;select.append(o)});
    wrap.append(caption,select);controls.append(wrap);return select;
  };
  const volumeSelect=makeFilter('kx-volume',en?'Collection':'編・別冊',[['all',en?'All collections':'すべて'],['single',en?'Singles':'シングル'],['extra',en?'Special':'別冊']]);
  const sourceSelect=makeFilter('kx-source',en?'Type':'種類',[['all',en?'All types':'すべて'],['mv','MV'],['live',en?'Live':'ライブ'],['event',en?'Events':'式典等'],['media',en?'TV & ads':'TV・広告']]);
  const oldButtonGroup=buttons[0]?.parentElement;if(oldButtonGroup)oldButtonGroup.hidden=true;
  document.getElementById('indexPane').classList.add('kx-catalogue-enhanced');
  const label=document.createElement('label');label.className='kx-sort-label';const sortCaption=document.createElement('span');sortCaption.textContent=en?'Sort':'順序';label.append(sortCaption);
  const sort=document.createElement('select');sort.id='kx-sort';sort.setAttribute('aria-label',en?'Sort costumes':'衣装の並べ替え');
  const modes=[['default',en?'Collection':'展示順'],['recent',en?'Added':'登録順'],['year-asc',en?'Oldest':'古い年代'],['year-desc',en?'Newest':'新しい年代']];
  modes.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;sort.append(o)});label.append(sort);
  const reset=document.createElement('button');reset.type='button';reset.className='kx-filter-reset';reset.textContent=en?'Clear filters':'絞り込みを解除';controls.append(label,reset);
  document.querySelector('#indexPane .indexHead')?.after(controls);
  function apply(){
    const query=form.value.trim(),words=query.normalize('NFKC').split(/\s+/).map(norm).filter(Boolean),joined=words.join('');
    let n=0;
    list.forEach((item,i)=>{const hit=(volume==='all'||volume===item.dataset.group)&&(source==='all'||source===item.dataset.source);item.hidden=!(hit&&(labels[i].includes(joined)||words.every(w=>labels[i].includes(w))));if(!item.hidden)n++});
    const compare=(a,b)=>order==='recent'?index.get(b)-index.get(a):order==='year-asc'?(+a.dataset.year)-(+b.dataset.year)||index.get(a)-index.get(b):order==='year-desc'?(+b.dataset.year)-(+a.dataset.year)||index.get(a)-index.get(b):index.get(a)-index.get(b);
    const sorted=list.slice().sort(compare);
    if(sorted.some((el,i)=>wardrobe.children[i]!==el))wardrobe.append(...sorted);
    tally.textContent=en?n+' / '+list.length+' looks':n+' / '+list.length+'着';
    empty.hidden=n>0;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===volume||b.dataset.kind===source)));volumeSelect.value=volume;sourceSelect.value=source;sort.value=order;reset.disabled=!form.value&&volume==='all'&&source==='all'&&order==='default';reset.hidden=reset.disabled;
  }
  function read(){
    const a=new URLSearchParams(location.search),g=a.get('group'),src=a.get('source');volume=['single','extra'].includes(g)?g:'all';source=['mv','live','event','media'].includes(src)?src:!src&&['mv','live','event','media'].includes(g)?g:'all';
    form.value=a.get('q')||'';order=modes.some(([v])=>v===a.get('sort'))?a.get('sort'):'default';apply();
  }
  function filter(){
    apply();const u=new URL(location.href);
    if(form.value)u.searchParams.set('q',form.value);else u.searchParams.delete('q');
    u.searchParams.delete('group');u.searchParams.delete('source');if(volume!=='all')u.searchParams.set('group',volume);if(source!=='all'){if(volume==='all')u.searchParams.set('group',source);else u.searchParams.set('source',source);}
    if(order==='default')u.searchParams.delete('sort');else u.searchParams.set('sort',order);
    u.hash='indexPane';history.replaceState(history.state,'',u);
  }
  function clear(){form.value='';volume='all';source='all';order='default';filter();form.focus({preventScroll:true})}
  form.addEventListener('input',filter);sort.addEventListener('change',()=>{order=sort.value;filter()});
  volumeSelect.addEventListener('change',()=>{volume=volumeSelect.value;filter()});sourceSelect.addEventListener('change',()=>{source=sourceSelect.value;filter()});
  buttons.forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.kind;if(k==='all'){volume=source='all'}else if(['single','extra'].includes(k)){volume=k}else source=k;filter()}));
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
