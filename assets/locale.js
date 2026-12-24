'use strict';
document.addEventListener('DOMContentLoaded', () => {
  const one = q => document.querySelector(q), many = q => Array.from(document.querySelectorAll(q))
  const lang = one('#lookLang'), english = document.documentElement.lang === 'en'
  if (!lang) return
  function toggleLink() {
    const route = new URL(location.href)
    if (english) route.searchParams.delete('lang')
    else route.searchParams.set('lang', 'en')
    lang.href = route.pathname + route.search + route.hash
  }
  toggleLink()
  window.addEventListener('hashchange',toggleLink)
  window.addEventListener('popstate',toggleLink)
  if (!english) return
  const data = JSON.parse(one('#lookEnglish').textContent)
  const {slug, title, look, essay, evidence, parts, when, where, scene, related} = data
  const home = '/kpp/en/', extra = home+'?group=extra#indexPane'
  const eng = s => /[ぁ-んァ-ン一-龯]/.test(s)
  const set = (node,value) => {if(node && value != null && node.textContent !== value) node.textContent = value}
  const put = (selector,value) => set(one(selector),value)
  function plain(node,value) {
    if(!node) return
    const text = [...node.childNodes].find(n=>n.nodeType===3 && n.textContent.trim())
    if(text) text.nodeValue=value
    else node.append(document.createTextNode(value))
  }
  function label(q,v){one(q)?.setAttribute('aria-label',v)}
  function sourceName(a) {
    const at = a.hostname.replace(/^www\./,'')
    const names = {'barks.jp':'BARKS','natalie.mu':'Music Natalie','youtube.com':'YouTube','youtu.be':'YouTube','kyary.asobisystem.com':'KPP Club','asobisystem.com':'ASOBISYSTEM','wmg.jp':'Warner Music Japan','rockinon.com':'rockin’on','oricon.co.jp':'ORICON','music.apple.com':'Apple Music','is1-ssl.mzstatic.com':'Apple Music','lp.p.pia.jp':'Pia','tokyofashion.com':'Tokyo Fashion','news.utamap.com':'Utamap','mantan-web.jp':'MANTANWEB','fashion-press.net':'Fashion Press','getnews.jp':'Gadget News','billboard-japan.com':'Billboard Japan','fashionsnap.com':'FASHIONSNAP','pics.tokyo':'P.I.C.S.','eplus.jp':'SPICE','spice.eplus.jp':'SPICE','fantasistautamaro.com':'Fantasista Utamaro','nexusstudios.com':'Nexus Studios'}
    return names[at] || at
  }
  function sourceLink(a) {
    const caption = a.textContent
    const kind = /メイキング/.test(caption)?'Behind the scenes':
      /衣装展|展示/.test(caption)?'Exhibition':
      /対談|インタビュー|本人.*(語|コメント)/.test(caption)?'Interview':
      /ジャケット|初回盤|通常盤|配信告知/.test(caption)?'Cover art':
      /着用|場面写真|全身|カット|写真/.test(caption)?'Photos':
      /衣装|素材|スカート/.test(caption)?'Costume notes':
      /公演|ライブ|曲順|舞台/.test(caption)?'Performance':
      /MV|映像|動画/.test(caption)?'Video':'Source'
    return kind + ' · ' + sourceName(a)
  }
  lang.lang=lang.hreflang='ja'
  lang.setAttribute('aria-label','日本語で読む')
  set(lang,'日本語')
  one('#ppp-study').lang='en'
  document.title=title+' — '+look+' | Kyary Pamyu Pamyu Costume Archive'
  one('meta[name="description"]')?.setAttribute('content',look+'. '+essay[0])
  put('.brand b','Kyary Pamyu Pamyu')
  put('.brand small','COSTUME ARCHIVE')
  label('.brand','Kyary Pamyu Pamyu Costume Archive home')
  label('.top nav','On this page')
  label('.lookNav nav','Breadcrumb')
  label('.lookNav nav:last-child','More looks')
  put('#noteLink','Notes')
  put('#citeLink','Sources')
  put('.screenTitle',title+' — '+look)
  put('.lookNav [aria-current="page"] span',title)
  label('#indexPane','Costume index')
  const top = one('#indexPane .indextop')
  if(top) {
    const search = document.createElement('a')
    search.href=home+'#indexPane'
    search.textContent='Search all looks'
    top.prepend(search)
    const strong=top.querySelector('strong')
    if (strong && !strong.querySelector('a')) set(strong,'Singles')
    set(top.querySelector('span'),'Special collection')
  }
  many('.brand,.lookNav a,#indexPane a,#links a,#sources a').forEach(a=>{
    let url=new URL(a.href,location.href)
    if(url.origin === location.origin) {
      const key=url.pathname.split('/').filter(Boolean).at(-1)
      if(a.id==='openIndex') {set(a,'Index');return}
      if(url.pathname==='/kpp/' || a.classList.contains('brand')) {
        a.href=home
        if (!a.classList.contains('brand')) set(a,'Home')
      } else if(key==='collection'){
        a.href=extra
        if(a.querySelector('img')){
          set(a.querySelector('b'),'Special collection')
          set(a.querySelector('small'),'Stage, screen and special occasions')
        }else set(a,a.closest('.lookNav ol')?'Special':a.closest('.lookNav')?'Index':'Special collection')
      }else if (related[key] && !a.getAttribute('href').startsWith('#')) {
        const [song,garment]=related[key]
        url.searchParams.set('lang','en')
        a.href=url.href
        if(a.rel==='prev'||a.rel==='next'){
          const direction=a.rel==='prev'?'Prev':'Next'
          set(a,direction)
          a.title=direction+' · '+song
          a.setAttribute('aria-label',a.title)
        }else if(a.closest('#indexPane')){
          set(a.querySelector('b'),song)
          set(a.querySelector('small'),garment)
        }else if(a.closest('#sources')){
          set(a.querySelector('span')||a,garment)
        }else{
          const hint=a.querySelector('small')
          const name=hint?.textContent
          if(hint) set(hint,/前/.test(name)?'Previous':/次/.test(name)?'Next':'Related')
          plain(a,song)
        }
      }else if(a.hash==='#movie') set(a,'Video')
      else if(a.hash==='#sources') set(a,'References')
    }else if(a.closest('.artRef'))set(a,sourceName(a))
    else set(a,sourceLink(a))
  })
  put('#links > span','Independent fan archive')
  const take=one('.take')
  if(take && eng(take.textContent)){
    const type=slug==='icenomi-mi'?'AD':slug==='kohaku-hime'?'TV':/MV|VIDEO/.test(take.textContent)?'VIDEO':/認証式|開会式|会見|授賞式/.test(take.textContent)?'EVENT':'LIVE'
    plain(take,type+' / SPECIAL')
  }
  label('.heading h2',title)
  const head=one('.heading')
  head?.closest('section')?.setAttribute('aria-label',look)
  put('.songMark .plain',title)
  const artwork=one('.songMark img')
  if(artwork)artwork.alt=title
  const credits=one('.heading .credits')
  if(credits) {
    const bold=document.createElement('b')
    bold.textContent=title
    credits.replaceChildren(bold,document.createTextNode(' · '+look))
  }
  many('[data-en]').forEach(el=>set(el,el.dataset.en))
  many('#focusGroup button span:last-child,#propRow button span:last-child,.fine label').forEach(el=>set(el,parts[el.textContent.trim()]))
  many('[data-prop],[data-focus]').forEach(b=>b.removeAttribute('aria-label'))
  label('#toggle','Toggle decorations')
  label('#propRow','Choose an accessory')
  label('#angle','Viewing angle')
  label('#colors','Background colors')
  put('#tip','Drag left or right to rotate')
  put('[data-deg="0"]','Front')
  put('[data-deg="180"]','Back')
  if (slug==='gum-gum-girl') for(const angle of [40,90,270,320]) put('[data-deg="'+angle+'"]',angle+'°')
  put('#zoomLbl','View details')
  plain(one('#propsLabel'),'Accessories')
  put('#shapes summary span','Adjust the fit')
  put('#resetFit','Reset')
  put('.measure a','View reference')
  plain(one('#swatchLbl'),'Background ')
  put('#save span','Save image')
  put('#prints .indextop b','Your image')
  put('#closePrint','Close')
  put('#saveDirect','Download PNG')
  const colors={'ソーダ':'Soda','ピーチ':'Peach','レモン':'Lemon','白':'White','黒':'Black','透明':'Transparent','いちごミルク':'Strawberry','ラベンダー':'Lavender','ミント':'Mint','桜':'Cherry blossom','紅梅':'Plum blossom','生成り':'Ivory','水色':'Sky blue','コーラル':'Coral','ゴールド':'Gold','ライラック':'Lilac','パンプキンクリーム':'Pumpkin cream','アイスブルー':'Ice blue','ローズミルク':'Rose','藤色':'Wisteria','ミルクティー':'Milk tea','グレー':'Grey','くすみピンク':'Dusty pink','淡い藤色':'Pale lilac','淡い水色':'Light blue','ミストブルー':'Mist blue','スモーキーブルー':'Smoky blue','ミントミルク':'Soft mint','パウダーブルー':'Powder blue'}
  many('#colors button').forEach(b=>{
    const name=colors[b.title]
    if(name){b.title=name;b.setAttribute('aria-label',name)}
  })
  const otherMovie={'kuru-kuru-harajuku':title,'pang-pang-pang':title,'budokan-pierrot':'Fashion Monster','kyoto-trains':'Candy Racer','coachella-stars':'Candy Racer','poppp-la':'Candy Racer'}
  const titleInFilm=otherMovie[slug] || (slug==='budokan-fairy'?'Kimi ni 100 Percent':title)
  if (one('#movie')) {
    put('#mvTitle',titleInFilm)
    const movieText=otherMovie[slug]?'This video features a different outfit. The model above shows the stage costume worn at '+where+'.':
      slug==='kimi-100'?'The red dress is from 2016. The linked footage shows a different performance at the Budokan in 2012.':
      slug==='budokan-fairy'?'Look for the lavender wings in this footage from Kyary’s first solo show at the Budokan.':scene+'.'
    put('#movie p:not(#filmState)', movieText.replace(/\.\.$/,'.'))
    put('#filmSound','Play with sound')
    if(one('#film'))one('#film').title=titleInFilm+' · Official video'
    many('#movie a').forEach(a=>{
      const text=a.textContent
      set(a,/マッシュアップ/.test(text)?'Watch the mashup':/バレンタイン/.test(text)?'Watch the Valentine version':/youtu/.test(a.hostname)?'Watch on YouTube':'Concert report')
    })
    const credit=one('#movie small')
    if(credit) set(credit,credit.textContent.replace('公式ライブ映像','official concert film').replace('公式MV','official music video'))
  }
  put('#noteTitle',look)
  put('#detailPhoto b','Select the image for a closer look.')
  label('#portraitLink','Open this detail in the viewer')
  label('#closeup','Detail of '+look)
  put('#field .byline span','By')
  const copy=one('#field .text')
  if(copy) {
    const first=copy.querySelector('.opening')
    if(first) {
      const paragraphs=essay.map((t,i)=>{
        const el=document.createElement('p')
        if(!i)el.className='opening'
        el.textContent=t
        return el
      })
      copy.querySelectorAll(':scope > p:not(.opening),.archiveDetail').forEach(n=>n.remove())
      first.replaceWith(...paragraphs)
    }
  }
  // Generated source figures describe the current look, never the template costume.
  const sourceImage=one('#sources .costume-photo img')
  if(sourceImage)sourceImage.alt='Unofficial reconstruction of Kyary Pamyu Pamyu’s '+look+' at '+title+' on a display mannequin. Not an original photograph.'
  put('#sources .costume-photo figcaption',title+' · '+look+' (reconstruction, not an original photograph)')
  put('.title-reading',title)
  many('#indexPane .pair a').forEach(a=>{
    const img=a.querySelector('img'), caption=a.querySelector('b')
    if(img && caption)img.alt=caption.textContent
  })
  put('#sources h2','What we could verify')
  const proof=many('#sources > div > p:not(.artRef)')
  if(proof.length){
    const links=proof.flatMap(p=>Array.from(p.querySelectorAll('a')))
    set(proof[0],evidence)
    proof.slice(1).forEach(p=>p.remove())
    for(const a of links) proof[0].append(' ',a)
  }
  label('.when24','Costume record')
  many('.when24 dt').forEach((el,i)=>set(el,['When','Where','Scene'][i]))
  many('.when24 dd').forEach((el,i)=>set(el,[when,where,scene][i]))
  many('.when24 p').forEach(p=>{if(eng(p.textContent)&&!p.querySelector('a'))p.remove()})
  const art=one('#sources .artRef')
  if(art){
    const refs=Array.from(art.querySelectorAll('a'))
    if(art.dataset.titleReferenceEn) art.replaceChildren(art.dataset.titleReferenceEn,' ',...refs.flatMap((a,i)=>i?[', ',a]:[a]),'.')
    else if(refs.length) art.replaceChildren('Our lettering was inspired by ',...refs.flatMap((a,i)=>i?[', ',a]:[a]),'.')
    else if(slug==='budokan-uma')set(art,'The pyramid and flying saucer on stage inspired our lettering and decorations.')
    else set(art,'The lettering is an original design for this archive.')
  }
  put('.send b','Share this look')
  label('.send','Share this look')
  put('.send [data-copy]','Copy link')
  put('.send [data-native]','Share')
  const shareURL=new URL('?lang=en',location.href).href
  many('.send a').forEach(a=>{
    const u=new URL(a.href)
    if(u.searchParams.has('url'))u.searchParams.set('url',shareURL)
    if(u.searchParams.has('text'))u.searchParams.set('text',document.title)
    a.href=u.href
    a.setAttribute('aria-label','Share on '+a.textContent)
  })
  const copyButton=one('.send [data-copy]')
  if(copyButton) copyButton.onclick=async()=>{
    const out=one('.send [role="status"]')
    try {await navigator.clipboard.writeText(shareURL);set(out,'Link copied')}
    catch {set(out,shareURL);if(out)getSelection()?.selectAllChildren(out)}
  }
  const native=one('.send [data-native]')
  if(native && navigator.share)native.onclick=()=>navigator.share({title:document.title,url:shareURL}).catch(err=>{if(err.name!=='AbortError') put('.send [role="status"]',shareURL)})
  put('#ppp-study footer b','Kyary Pamyu Pamyu Costume Archive · Unofficial')
  put('#ppp-study footer a[href="#ppp-study"]','Back to top')
  function refresh(){
    const solo=one('#solo')?.getAttribute('aria-pressed')==='true'
    const focus=one('#focusGroup button[aria-pressed="true"]')
    const prop=one('#propRow button[aria-pressed="true"]')
    const selected=solo?prop?.textContent.trim():focus?.textContent.trim()
    const caption=selected && selected!=='Full look'?selected+' · '+look:look
    const halted=one('#play')?.getAttribute('aria-pressed')!=='true'
    const on=one('#toggle')?.getAttribute('aria-pressed')==='true'
    put('#navText',one('#indexPane')?.hidden?'Looks':'Back')
    put('#toggle span',on?'Decor on':'Decor off')
    put('#play span',halted?'Rotate':'Pause')
    label('#play',halted?'Start rotating':'Pause rotation')
    put('#solo',solo?'Full look':'View alone')
    put('#propChange',caption)
    const text=one('#pieceText')
    if(text && eng(text.textContent)) {
      const focusKey=solo?prop?.dataset.prop:focus?.dataset.focus
      const shot=many('.detailLinks [data-en]').find(e=>solo?e.dataset.noteProp===focusKey:focusKey && focusKey!=='0' && e.dataset.show===focusKey)
      set(text,shot?shot.dataset.en+' · '+title:caption+' · '+scene)
    }
    const ref=one('#pieceSrc')
    if(ref && eng(ref.textContent))set(ref,ref.getAttribute('href').startsWith('#')?'See sources':sourceLink(ref))
    const bg=one('#bgName')
    if(bg)set(bg,colors[bg.textContent])
    if(eng(one('#dress')?.getAttribute('aria-label')||''))label('#dress',caption+'. Drag to rotate.')
    for(const el of many('.fine output')) {
      const next=el.textContent.replace('標準','Default').replace('上 ','Up ').replace('下 ','Down ')
      if(el.textContent!==next) {
        set(el,next)
        const input=document.getElementById(el.getAttribute('for'))
        input?.setAttribute('aria-valuetext',next)
      }
    }
    const hint=one('#saveHint')
    if(hint && eng(hint.textContent)) {
      set(hint,'1,600 × 1,600 px · '+one('#readout').textContent+' · '+bg.textContent+'. You can also hold or right-click the image to save it.')
      one('#exportImg').alt=caption
    }
    const state=one('#filmState')
    if(state && eng(state.textContent))set(state,/読み込め/.test(state.textContent)?'The video could not load. Open it on YouTube.':/再生ボタン/.test(state.textContent)?'Press play if the video does not start.':'Autoplay with sound when visible. Tap play if blocked.')
  }
  const observer=new MutationObserver(refresh)
  const init=()=>{
    many('#solo,#play,#pieceText,#pieceSrc,#toggle span,#propChange,#bgName,#navText,#saveHint,#filmState,.fine output').forEach(el=>observer.observe(el,{childList:true,subtree:true,characterData:true}))
    refresh()
    many('#colors button').forEach(b=>{const name=colors[b.title];if(name){b.title=name;b.setAttribute('aria-label',name)}})
  }
  init()
}, {once:true})
