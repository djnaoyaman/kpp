
'use strict';
const $=s=>document.querySelector(s),rail=$('#rail'),range=$('.console input'),shown=$('#shown'),looks=[...rail.querySelectorAll('a')],N=looks.length
let stride=1,n=5,at=0
function update(){
 at=Math.max(0,Math.min(N-n,Math.round(rail.scrollLeft/stride)))
 const pad=i=>String(i).padStart(2,'0')
 let label=pad(at+1)+'–'+pad(at+n)
 if(shown.textContent!==label)shown.textContent=label
 range.value=at+1
 range.style.setProperty('--fill',(100*at/(N-n))+'%')
 range.setAttribute('aria-valuetext',`${at+1}着目から${at+n}着目`)
}
function move(i,smooth=true){
 const t=Math.max(0,Math.min(N-n,i))
 rail.scrollTo({left:stride*t,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'})
}
function size(){
 stride=looks[0].getBoundingClientRect().width
 n=Math.round(rail.clientWidth/stride)
 range.max=N-n+1
 update()
}
size();new ResizeObserver(size).observe(rail)
rail.addEventListener('scroll',update,{passive:true})
range.addEventListener('input',()=>move(+range.value-1,false))
$('.forward').onclick=()=>move(at===N-n?0:at+1)
$('.back').onclick=()=>move(at===0?N-n:at-1)
rail.addEventListener('keydown',e=>{
 const here=looks.indexOf(document.activeElement),start=here<0?at:here
 const k={ArrowRight:start+1,ArrowLeft:start-1,Home:0,End:N-1}[e.key]
 if(k==null)return
 e.preventDefault()
 const i=Math.max(0,Math.min(N-1,k));looks[i].focus({preventScroll:true})
 if(i<at||i>=at+n)move(i<at?i:i-n+1)
})
let mouse=null,block=false
rail.addEventListener('dragstart',e=>e.preventDefault())
rail.addEventListener('pointerdown',e=>{block=false;if(e.pointerType==='mouse'&&e.button===0)mouse={x:e.clientX,left:rail.scrollLeft}})
rail.addEventListener('pointermove',e=>{
 if(!mouse)return
 const dx=e.clientX-mouse.x
 if(!block&&Math.abs(dx)>6){block=true;rail.setPointerCapture(e.pointerId);rail.style.scrollSnapType='none'}
 if(block)rail.scrollLeft=mouse.left-dx
})
function end(){
 if(mouse&&block){const idx=Math.round(rail.scrollLeft/stride);rail.style.scrollSnapType='';move(idx)}
 mouse=null
}
window.addEventListener('pointerup',end);rail.addEventListener('pointercancel',end)
rail.addEventListener('click',e=>{if(block&&e.detail){e.preventDefault();block=false}},true)
let kind='all'
const opts=document.querySelectorAll('[data-kind]'),cards=document.querySelectorAll('#wardrobe li'),find=$('#find')
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s・〜～ー]+/g,'').replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
function search(){
 let num=0,q=norm(find.value)
 for(const item of cards){
 item.hidden=(kind!=='all'&&kind!==item.dataset.source)||!norm(item.dataset.name).includes(q)
 if(!item.hidden)num++
 }
 $('#tally').textContent=(num===N?'全':'')+num+'着'
 $('#nothing').hidden=!!num
 opts.forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind))
}
opts.forEach(b=>b.onclick=()=>{kind=b.dataset.kind;search()})
find.addEventListener('input',search)
$('#nothing button').onclick=()=>{kind='all';find.value='';search();find.focus()}
search()

