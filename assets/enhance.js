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
 Object.assign(compounds,{"日清紡":"にっしんぼう","角張った":"かどばった","空色":"そらいろ","淡紫":"うすむらさき","桃紫":"ももむらさき","毛先":"けさき","混ざる":"まざる","光り":"ひかり","企業":"きぎょう","髪色":"かみいろ","同一性":"どういつせい","固定方法":"こていほうほう"});
 Object.assign(compounds,{"真面目":"まじめ","服装":"ふくそう","同色":"どうしょく","足首飾り":"あしくびかざり","裾丈":"すそたけ","織り模様":"おりもよう","飾り眼鏡":"かざりめがね","変身前":"へんしんまえ"});
 Object.assign(compounds,{"花弁状":"かべんじょう","花弁":"かべん","赤布":"あかぬの","赤茶色":"あかちゃいろ","折り返された":"おりかえされた","毛皮":"けがわ","季節":"きせつ","表して":"あらわして","基に":"もとに","放送開始":"ほうそうかいし"});
 Object.assign(compounds,{"赤黒":"あかくろ","変身後":"へんしんご","撮影写真":"さつえいしゃしん","花飾り":"はなかざり","歯":"は","留め具":"とめぐ","表情":"ひょうじょう","怖さ":"こわさ","楽しむ":"たのしむ","子供":"こども","笑って":"わらって","放映":"ほうえい","放映開始":"ほうえいかいし","潜入":"せんにゅう","飲み物":"のみもの","縞模様":"しまもよう","立体感":"りったいかん"});
 Object.assign(compounds,{'金襴':'きんらん','虹色':'にじいろ','舞踏会':'ぶとうかい','和洋折衷':'わようせっちゅう','同一':'どういつ','立ち襟':'たちえり','着物地':'きものじ','珊瑚色':'さんごいろ','長手袋':'ながてぶくろ','両日':'りょうじつ','指揮棒':'しきぼう','指揮者':'しきしゃ','完全形態':'かんぜんけいたい','記者発表会':'きしゃはっぴょうかい','発表会':'はっぴょうかい','東京体育館':'とうきょうたいいくかん','細密':'さいみつ','軽快':'けいかい','今風':'いまふう','二着':'にちゃく','織り':'おり','手まり':'てまり','基本形':'きほんけい','小鳥':'ことり','灯り':'あかり','柔らかな':'やわらかな','頭飾り':'あたまかざり','主催者':'しゅさいしゃ','化粧品':'けしょうひん','香水瓶':'こうすいびん','羽根飾り':'はねかざり','受賞':'じゅしょう','国際フォーラム':'こくさいふぉーらむ','立体飾り':'りったいかざり','車掌':'しゃしょう','初運行':'はつうんこう','池袋駅':'いけぶくろえき','所沢駅':'ところざわえき','斜め縞':'ななめじま','左右非対称':'さゆうひたいしょう','前身頃':'まえみごろ','手裏剣':'しゅりけん','脚半':'きゃはん','手甲':'てっこう','増上寺':'ぞうじょうじ','反射素材':'はんしゃそざい','銀灰色':'ぎんかいしょく','赤橙色':'せきとうしょく','足袋':'たび','電飾':'でんしょく',何曲目:'なんきょくめ',何着目:'なんちゃくめ',曲目:'きょくもく',着目:'ちゃくもく'});
 // A title can contain punctuation or kana; keep it as one reading unit.
 Object.assign(compounds,{'最&高':'さいあんどこう','最＆高':'さいあんどこう',最高峰:'さいこうほう',最高:'さいこう',高精細:'こうせいさい',簡易:'かんい',未取得:'みしゅとく',十二単風:'じゅうにひとえふう',十二単:'じゅうにひとえ',花文様:'はなもんよう',古典装束:'こてんしょうぞく',最前列:'さいぜんれつ',最上段:'さいじょうだん',
  良すた:'いいすた',月姫:'つきひめ',音ノ国:'おとのくに',生配信:'なまはいしん',生成り:'きなり',会議卓:'かいぎたく',結い髪:'ゆいがみ',結い上げ:'ゆいあげ',額当て:'ひたいあて',
  長ズボン:'ながずぼん',立位:'りつい',額縁:'がくぶち',作字:'さくじ',宣材:'せんざい',衣装展:'いしょうてん',静止画:'せいしが',被写界深度:'ひしゃかいしんど',
  着用時:'ちゃくようじ',撮影時:'さつえいじ',公演時:'こうえんじ',何本:'なんぼん',何段:'なんだん',何枚:'なんまい',何センチ:'なんせんち',何回:'なんかい',
  一本:'いっぽん',二本:'にほん',三本:'さんぼん',四本:'よんほん',五本:'ごほん',六本:'ろっぽん',七本:'ななほん',八本:'はっぽん',九本:'きゅうほん',十本:'じゅっぽん',
  一人:'ひとり',二人:'ふたり',二人組:'ふたりぐみ',一回:'いっかい',一週間:'いっしゅうかん',一日間:'いちにちかん',二日間:'ふつかかん',三日間:'みっかかん',
  一粒:'ひとつぶ',二粒:'ふたつぶ',一房:'ひとふさ',二房:'ふたふさ',一枚:'いちまい',二枚:'にまい'});

 Object.assign(compounds,{'紙飾り':'かみかざり','鞠':'まり','代々木':'よよぎ','国立代々木競技場':'こくりつよよぎきょうぎじょう','代々木競技場':'よよぎきょうぎじょう','紐靴':'ひもぐつ','牛若丸':'うしわかまる','五条大橋':'ごじょうおおはし','飾り紐':'かざりひも','黄緑色':'きみどりいろ','黄緑':'きみどり','赤紫':'あかむらさき','蜂の巣':'はちのす','飴玉':'あめだま','早替わり':'はやがわり','最終公演':'さいしゅうこうえん','かぶり布':'かぶりぬの'});
 Object.assign(compounds,{'第一体育館':'だいいちたいいくかん','体育館':'たいいくかん','巻き髪':'まきがみ','金髪':'きんぱつ','青緑':'あおみどり','波状':'はじょう','縁取り':'ふちどり'});
 Object.assign(compounds,{'衣装展示':'いしょうてんじ','着用展示':'ちゃくようてんじ','平置き展示':'ひらおきてんじ'});
 Object.assign(compounds,{"内藤":"ないとう","郊外":"こうがい","開幕":"かいまく","多色":"たしょく","半袖":"はんそで","腰帯":"こしおび","淡黄色":"たんこうしょく","淡紫":"うすむらさき","縦縞":"たてじま","編み上げ":"あみあげ","編み髪":"あみがみ","上向き":"うわむき","靴底":"くつぞこ","三段":"さんだん","現地":"げんち","撮影":"さつえい","告知":"こくち","髪型":"かみがた"});
 Object.assign(compounds,{"銀髪":"ぎんぱつ","宇宙人":"うちゅうじん","頭頂":"とうちょう","発表会":"はっぴょうかい","首輪":"くびわ","恵比寿":"えびす","重ね着":"かさねぎ","紺白":"こんしろ","日常":"にちじょう","金色系":"きんいろけい","尖らせ":"とがらせ","尖った":"とがった","耳飾り":"みみかざり","金色":"きんいろ"});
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
   // Resolve readings that depend on the following kana or numeric counter.
   // Brand name: only the last kanji in アイスの実 takes み, not じつ.
   if(w==='実'&&left.endsWith('アイスの'))r='み';
   if(w==='額')r=/^に入った認証証/.test(v.slice(index+w.length))?'がく':'ひたい';
   if(w==='卓')r='たく';
   if(w==='外'&&/^[しすせ]/.test(right))r='はず';
   if(w==='空'&&/^(?:い[たて]|け|かない|かず|き[まそ]|く(?:[、。！？\s]|$))/.test(right))r='あ';
   if(w==='空'&&/^にし/.test(right)&&/手$/.test(left))r='から';
   if(w==='回'&&/^[っらりるれろ]/.test(right))r='まわ';
   if(w==='分'&&/^[か]/.test(right)&&!/\d$/.test(left))r='わ';
   if(w==='分'&&/\d$/.test(left))r=/[013468]$/.test(left)?'ぷん':'ふん';
   if(w==='結'&&/^[いっ]/.test(right))r='ゆ';
   if(w==='終'&&/^[え]/.test(right))r='お';
   if(w==='頼'&&/^[まみむめも]/.test(right))r='たの';
   if(w==='保'&&/^[ったちつてと]/.test(right))r='たも';
   if(w==='歩'&&/^[いかきくけこ]/.test(right))r='ある';
   if(w==='決'&&/^[まみむめも]/.test(right))r='き';
   if(w==='長'&&/^かっ/.test(right))r='なが';
   if(w==='上'&&/^っ/.test(right))r='のぼ';
   if(w==='下'&&/^っ/.test(right))r='くだ';
   if(w==='編'&&/^[まみむめもん]/.test(right))r='あ';
   if(w==='本'&&/\d$/.test(left))r=/[0168]$/.test(left)?'ぽん':/[3]$/.test(left)?'ぼん':'ほん';
   if(w==='人'&&/\d$/.test(left))r='にん';
   if(w==='時'&&/(着用|撮影|公演|再生|保存|表示|操作)$/.test(left))r='じ';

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


;(()=>{const s=document.createElement('script');s.src='/kpp/assets/exhibition.js?v=8';document.head.append(s)})();
