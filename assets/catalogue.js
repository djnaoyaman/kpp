(()=>{
  const form = document.getElementById('find')
  const list = Array.from(document.querySelectorAll('#wardrobe li'))
  const buttons = Array.from(document.querySelectorAll('#indexPane [data-kind]'))
  const tally = document.getElementById('tally')
  const en = document.documentElement.lang === 'en'
  const empty = document.getElementById('nothing')
  const norm = s => s.normalize('NFKC').toLowerCase().replace(/[\s・〜～ー.,'"“”’！!？?「」()\-_/、。]+/g,'').replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
  const labels = list.map(el=>norm(el.dataset.name+' '+el.innerText))
  const args = new URLSearchParams(location.search)
  let kind = 'all'
  function apply(){
    const query=form.value.trim()
    const words=query.normalize('NFKC').split(/\s+/).map(norm).filter(Boolean)
    const joined=words.join('')
    let n=0
    list.forEach((item,i)=>{
      const hit=kind==='all'||kind===item.dataset.source||kind===item.dataset.group
      item.hidden=!(hit&&(labels[i].includes(joined)||words.every(w=>labels[i].includes(w))))
      if(!item.hidden)n++
    })
    tally.textContent=en?n+' '+(n===1?'look':'looks'):(n===list.length?'全':'')+n+'着'
    empty.hidden=n>0
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===kind)))
  }
  function read(){
    const a=new URLSearchParams(location.search)
    kind=buttons.some(b=>b.dataset.kind===a.get('group'))?a.get('group'):'all'
    form.value=a.get('q')||''
    apply()
  }
  function filter(){
    apply()
    const u=new URL(location.href)
    if(form.value)u.searchParams.set('q',form.value);else u.searchParams.delete('q')
    if(kind==='all')u.searchParams.delete('group');else u.searchParams.set('group',kind)
    u.hash='indexPane'
    history.replaceState(null,'',u)
  }
  form.addEventListener('input',filter)
  buttons.forEach(b=>b.addEventListener('click',()=>{kind=b.dataset.kind;filter()}))
  empty.querySelector('button').addEventListener('click',()=>{form.value='';kind='all';filter();form.focus()})
  for(const a of document.querySelectorAll('[data-jump]'))a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
    e.preventDefault()
    history.pushState(null,'',a.href)
    read()
    document.getElementById('indexPane').scrollIntoView()
    if(a.dataset.jump==='focus')form.focus({preventScroll:true})
  })
  addEventListener('pageshow',read)
  addEventListener('popstate',read)
  read()
})()

