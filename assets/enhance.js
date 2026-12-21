'use strict';
(()=>{
 const en=()=>document.documentElement.lang==='en';
 const SOUNDS='kpp.sound.enabled',ROOT=document.documentElement;
 let enabled=true;try{enabled=localStorage.getItem(SOUNDS)!=='0'}catch{}
 let ctx=null;
 function ping(){
  if(!enabled)return;
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   ctx ||= new Audio();if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   let now=ctx.currentTime;
   const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(740,now);o.frequency.exponentialRampToValueAtTime(490,now+.073);
   g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(.045,now+.009);g.gain.exponentialRampToValueAtTime(.001,now+.09);o.connect(g);g.connect(ctx.destination);o.start(now);o.stop(now+.105);
  }catch{}
 }
 const box=document.createElement('div');box.className='accessPrefs';
 const toggle=document.createElement('button');toggle.type='button';toggle.id='siteSound';
 const rubyToggle=document.createElement('button');rubyToggle.type='button';rubyToggle.id='siteRuby';
 let rubyOn=true;try{rubyOn=localStorage.getItem('kpp.ruby.enabled')!=='0'}catch{}
 const sync=()=>{
  toggle.textContent=en()?(enabled?'Sounds on':'Sounds off'):(enabled?'操作音 ON':'操作音 OFF');toggle.setAttribute('aria-pressed',String(enabled));
  rubyToggle.textContent=en()?'Reading aid':(rubyOn?'ふりがな ON':'ふりがな OFF');rubyToggle.setAttribute('aria-pressed',String(rubyOn));rubyToggle.hidden=en();ROOT.classList.toggle('kpp-ruby-off',!rubyOn);
 };
 toggle.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem(SOUNDS,enabled?'1':'0')}catch{}sync();if(enabled)ping()});
 rubyToggle.addEventListener('click',()=>{rubyOn=!rubyOn;try{localStorage.setItem('kpp.ruby.enabled',rubyOn?'1':'0')}catch{}sync()});
 box.append(toggle,rubyToggle);
 const header=document.querySelector('header.top')||document.querySelector('header');if(header)header.after(box);else document.body.prepend(box);sync();
 document.addEventListener('click',e=>{if(!e.isTrusted||!enabled)return;const el=e.target.closest('button, input[type=checkbox], summary, a[href]');if(el&&!el.disabled&&el!==toggle)ping()}, {capture:true});
 let dict=window.KPP_READINGS||{};
 if(en())return;
 const segmenter=new Intl.Segmenter('ja',{granularity:'word'}),han=/[\p{Script=Han}々〆]/u,skip='script,style,svg,canvas,iframe,noscript,input,textarea,select,rt,rp,ruby,[lang=en],.plain,.cutout,.sr,.screenTitle,.letterpress';
 // Readings of ambiguous garment words and names are checked before publication.
 function renderText(node){
  if(!node.parentElement||node.parentElement.closest(skip)||!han.test(node.data))return;
  let v=node.data,frag=document.createDocumentFragment();
  let changed=false;
  for(const {segment:w,index} of segmenter.segment(v)){
   if(!han.test(w)){frag.append(w);continue}
   let r=dict[w];let left=v.slice(Math.max(0,index-6),index),right=v.slice(index+w.length,index+w.length+5);
   if(w==='良'&&right.startsWith('すた'))r='いー';
   if(w==='着'&&/\d$/.test(left))r='ちゃく';
   if(w==='年'&&/\d$/.test(left))r='ねん';
   if(w==='月'&&/\d$/.test(left))r='がつ';
   if(w==='日'&&/\d$/.test(left))r='にち';
   if(!r||han.test(r)||r===w){frag.append(w);continue}
   // Leave written okurigana outside the ruby.
   let tail=w.match(/[\p{Script=Hiragana}]+$/u)?.[0]||'';
   let base=w;if(tail&&r.endsWith(tail)&&w.length>tail.length){r=r.slice(0,-tail.length);base=w.slice(0,-tail.length)}else tail='';
   if(!r){frag.append(w);continue}
   const ruby=document.createElement('ruby'),rt=document.createElement('rt');ruby.append(base);rt.textContent=r;ruby.append(rt);frag.append(ruby,tail);changed=true;
  }
  if(changed)node.replaceWith(frag)
 }
 function walk(el){if(!el||el.nodeType!==1||el.closest(skip))return;const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let nodes=[],current;while(current=walker.nextNode())nodes.push(current);nodes.forEach(renderText)}
 function annotate(){walk(document.body)}
 // Run after existing viewer, search and language initialization.
 annotate();if(document.readyState!=='complete')window.addEventListener('DOMContentLoaded',annotate,{once:true});
 // Repeated updates from the 3D viewer are annotated only in visible status labels, not the canvas.
 let pending=new Set(),task=0;
 new MutationObserver(records=>{for(const r of records){let el=r.target.nodeType===1?r.target:r.target.parentElement;if(!el||el.closest(skip))continue;if(el.matches('rt,ruby'))continue;
 if(r.type==='characterData'||Array.from(r.addedNodes).some(n=>n.nodeType===3||n.nodeType===1&&!n.matches('ruby,rt,rp')))pending.add(el);}
 if(pending.size&&!task)task=setTimeout(()=>{task=0;let els=[...pending];pending.clear();els.forEach(walk)},160)
 }).observe(document.body,{subtree:true,childList:true,characterData:true});
})()


;(()=>{const s=document.createElement('script');s.src='/kpp/assets/exhibition.js?v=1';document.head.append(s)})();
