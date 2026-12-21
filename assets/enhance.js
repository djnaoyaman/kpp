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
 // Keep compounds together even when the browser splits them into single kanji.
 const compounds={着いた:'ついた',着いて:'ついて',足り:'たり',平置き:'ひらおき',一着:'いっちゃく',何着:'なんちゃく',三着:'さんちゃく',長回し:'ながまわし',原曲:'げんきょく',十日間:'とおかかん',十二時:'じゅうにじ',十時:'じゅうじ',四十五分:'よんじゅうごふん',三本:'さんぼん',太腿:'ふともも',二色:'にしょく',三色:'さんしょく',膝下:'ひざした',左腕:'ひだりうで',三人:'さんにん',三年:'さんねん',三段:'さんだん',目指:'めざ',縁取:'ふちど',黒子:'くろこ',中田:'なかた',波打:'なみう',上衣:'じょうい',何時:'なんじ',五分:'ごふん',生地:'きじ',背負:'せお',出合:'であ'};
 // Ordinal counters take め, unlike the nouns 曲目 and 着目.
 const numbers=['','いち','に','さん','よん','ご','ろく','なな','はち','きゅう','じゅう'];
 for(const [i,n] of [...'一二三四五六七八九十'].entries()){
  const sound=({一:'いっ',六:'ろっ',八:'はっ',十:'じゅっ'})[n]||numbers[i+1];
  compounds[n+'曲目']=sound+'きょくめ';
  compounds[n+'着目']=(n==='六'?'ろく':sound)+'ちゃくめ';
 }
 Object.assign(compounds,{何曲目:'なんきょくめ',何着目:'なんちゃくめ',曲目:'きょくもく',着目:'ちゃくもく'});
 const phrases=new RegExp(Object.keys(compounds).sort((a,b)=>b.length-a.length).join('|'),'gu');
 function* words(v){
  let start=0;
  for(const m of v.matchAll(phrases)){
   for(const part of segmenter.segment(v.slice(start,m.index)))yield {segment:part.segment,index:start+part.index};
   yield {segment:m[0],index:m.index};
   start=m.index+m[0].length;
  }
  for(const part of segmenter.segment(v.slice(start)))yield {segment:part.segment,index:start+part.index};
 }
 // Only apply stem readings before the corresponding okurigana.
 const stems={
 足:['た',/^り|^らな|^れば/],
  着:['き',/^[たてせよちるな]/],
  聞:['き',/^[かきくけこい]/],
  履:['は',/^[かきくけこい]/],
  止:['と',/^[まめ]/],
  作:['つく',/^[らりるれろっ]/],
  補:['おぎな',/^[わいうえっ]/],
  添:['そ',/^え/],
  長:['なが',/^[さくい]/],
  反:['そ',/^[っらりる]/],
  走:['はし',/^[っらりる]/],
  描:['えが',/^[いかきく]/],
  囲:['かこ',/^ま/],
  続:['つづ',/^[いきくけ]/],
  向:['む',/^か/],
  巻:['ま',/^[いかきく]/],
  当:['あ',/^[たて]/],
  付:['つ',/^[いかきくけ]/],
  鳴:['な',/^[っりるら]/],
  従:['したが',/^え/],
  驚:['おどろ',/^[いきく]/],
  得:['え',/^[たてる]/],
  広:['ひろ',/^[がげくいさ]/],
  引:['ひ',/^[いきく]/],
  持:['も',/^[たちつっ]/],
  拾:['ひろ',/^[いうっ]/],
  言:['い',/^[いうえわっ]/],
  動:['うご',/^[いかきく]/],
  含:['ふく',/^[まみむめ]/],
  直:['なお',/^[しすせるっ]/],
  入:['はい',/^[らりるっ]/],
  送:['おく',/^[らりるっ]/],
  返:['かえ',/^[らりるっしす]/],
  閉:['と',/^じ/],
  届:['とど',/^[いきくけ]/],
  結:['むす',/^[ばびぶん]/],
  重:['おも',/^[さくい]/],
  選:['えら',/^[べんびぶ]/],
  厚:['あつ',/^[さくい]/],
  写:['うつ',/^[っりるしす]/],
  埋:['う',/^[めも]/],
  咲:['さ',/^[いきく]/],
  収:['おさ',/^[まめ]/],
  浮:['う',/^[かいくき]/],
  傾:['かたむ',/^[いきく]/],
  思:['おも',/^[いうえわっ]/],
  湧:['わ',/^い/],
  追:['お',/^[いうわっ]/],
  膨:['ふく',/^ら/],
  揃:['そろ',/^[えいうっ]/],
  行:['い',/^っ/],
  読:['よ',/^[めんみむ]/],
  書:['か',/^[いきく]/],
  贈:['おく',/^[っらりる]/],
  飲:['の',/^[んみむ]/],
  変:['か',/^[えわ]/],
  掲:['かか',/^げ/],
  近:['ちか',/^[づくい寄]/],
  打:['う',/^[っちつ]/],
  迷:['まよ',/^[っいう]/],
  切:['き',/^[っらりるれろ]/],
  使:['つか',/^[っいうえわ]/],
  込:['こ',/^[んみむ]/],
  交:['ま',/^じ/],
  置:['お',/^[いきくか]/],
  載:['の',/^[っせりる]/],
  絞:['しぼ',/^[っりる]/],
  探:['さが',/^し/],
  並:['なら',/^[んべびぶ]/],
  慣:['な',/^れ/],
  待:['ま',/^[っちつ]/],
  経:['へ',/^て/],
  包:['つつ',/^[まみむん]/],
  寄:['よ',/^[っりるせ]/],
  終:['お',/^わ/],
  立:['た',/^[ったちつ]/],
  低:['ひく',/^[くいさ]/],
  垂:['た',/^[られ]/],
  張:['は',/^[っりる]/],
  明:['あか',/^[るか]/],
  異:['こと',/^な/],
  尖:['とが',/^[っりる]/],
  取:['と',/^[っりるれ]/],
  尋:['たず',/^ね/],
  濃:['こ',/^[くいさ]/],
  挟:['はさ',/^[まみむん]/],
  折:['お',/^[っりるれ]/],
  渡:['わた',/^[しす]/],
  困:['こま',/^[っりる]/],
  倒:['たお',/^[しす]/],
  来:['き',/^[たて]/],
  沿:['そ',/^[っいう]/],
  振:['ふ',/^[っりる]/],
  挑:['いど',/^ん/],
  強:['つよ',/^[めくいさ]/],
  通:['とお',/^[っりる]/],
  裁:['た',/^ち/],
  詰:['つ',/^[まめ]/],
  聴:['き',/^[いきく]/],
  流:['なが',/^[しすれ]/],
  残:['のこ',/^[しすっりる]/],
  測:['はか',/^り/],
  誘:['さそ',/^わ/],
  踏:['ふ',/^ま/],
  透:['す',/^け/],
  整:['ととの',/^え/],
  始:['はじ',/^[まめ]/],
  励:['はげ',/^ま/],
  頼:['たの',/^ん/],
  座:['すわ',/^[っりる]/],
  縮:['ちぢ',/^[んみむ]/],
  塗:['ぬ',/^[っりる]/],
  効:['き',/^い/],
  抜:['ぬ',/^け/],
  知:['し',/^[っりる]/],
  駆:['か',/^け/],
  教:['おそ',/^わ/],
  合:['あ',/^[っいう]/],
  離:['はな',/^[され]/],
  替:['か',/^わ/],
  速:['はや',/^[くいさ]/],
  施:['ほどこ',/^し/],
  遊:['あそ',/^[んびぶ]/],
  買:['か',/^[っいう]/],
  散:['ち',/^ら/],
  短:['みじか',/^[くいさ]/],
  託:['たく',/^さ/],
  混:['ま',/^ざ/],
  脱:['ぬ',/^ぎ/],
  集:['あつ',/^[まめ]/],
  基:['もと',/^づ/],
  率:['ひき',/^い/],
  組:['く',/^ん/],
  大:['おお',/^き/],
  話:['はな',/^し/],
  飛:['と',/^[ばびぶ]/],
  呼:['よ',/^[ばびぶん]/]
 };
 function renderText(node){
  if(!node.parentElement||node.parentElement.closest(skip)||!han.test(node.data))return;
  let v=node.data,frag=document.createDocumentFragment();
  let changed=false;
  for(const {segment:w,index} of words(v)){
   if(!han.test(w)){frag.append(w);continue}
   let r=dict[w];let left=v.slice(Math.max(0,index-6),index),right=v.slice(index+w.length,index+w.length+5);
   const stem=stems[w];
   if(compounds[w])r=compounds[w];
   if(/[0-9０-９]$/.test(left)&&/^[曲着]目$/.test(w))r=w==='曲目'?'きょくめ':'ちゃくめ';
   if(stem&&stem[1].test(right))r=stem[0];
   if(w==='着'&&/^[けかいく]/.test(right))r='つ';
   if(w==='弾'&&right.startsWith('い'))r='ひ';
   if(w==='弾'&&right.startsWith('け'))r='はじ';
   if(w==='開'&&right.startsWith('け'))r='あ';
   if(w==='開'&&right.startsWith('い'))r='ひら';
   if(w==='何'&&/^度|^周/.test(right))r='なん';
   if(w==='的')r='てき';
   if(w==='五')r='ご';
   if(w==='三')r='さん';
   if(w==='印')r='しるし';
   if(w==='演')r='えん';
   if(w==='歳')r='さい';
   if(w==='良'&&right.startsWith('すた'))r='いー';
   if(w==='着'&&/\d$/.test(left))r='ちゃく';
   if(w==='時'&&/\d$/.test(left))r='じ';
   if(w==='年'&&/\d$/.test(left))r='ねん';
   if(w==='月'&&/\d$/.test(left))r='がつ';
   if(w==='日'&&/\d$/.test(left))r='にち';
   if(!r||!/^[\p{Script=Hiragana}ー]+$/u.test(r)||r===w){frag.append(w);continue}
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


;(()=>{const s=document.createElement('script');s.src='/kpp/assets/exhibition.js?v=2';document.head.append(s)})();
