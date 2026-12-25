/* Keep static wardrobe and catalogue responsive: prepare a model only when the user visits its 3D view. */
(()=>{
 'use strict';
 window.kxWatch3D=function({root,studio,closeup,begin,isStarted}){
  const room=studio?.closest('.room')||studio;
  if(!room||typeof begin!=='function')return;
  let ended=false,button=null,scrollTimer=0,lastIntent=0;
  const tip=studio.querySelector?.('#tip'),tipVisibility=tip?.style.visibility||'';
  const dress=studio.querySelector?.('#dress');let preview=null;
  const is3DHash=h=>h==='#studio'||h==='#kx-ex-3d'||(room.id&&h==='#'+room.id);
  function stop(){
   if(ended)return;
   ended=true;clearTimeout(scrollTimer);
   if(dress?.dataset.kx3dState==='failed'){if(button){button.disabled=true;button.textContent=document.documentElement.lang==='en'?'3D unavailable':'3Dを表示できません';}}
   else{button?.remove();preview?.finish();if(tip)tip.style.visibility=tipVisibility;}
   window.removeEventListener('hashchange',hash);
   window.removeEventListener('scroll',scrolled);
   window.removeEventListener('wheel',intent);
   window.removeEventListener('touchmove',intent);
   window.removeEventListener('pointerdown',intent);
   window.removeEventListener('keydown',keys);
   root.removeEventListener('click',link);
   root.removeEventListener('kx:3d-started',stop);
  }
  function start(reason){
   if(ended)return;
   if(isStarted()){stop();return;}
   begin(reason);
   if(isStarted())stop();
  }
  function hash(){if(is3DHash(location.hash))start('fragment');}
  function link(e){
   const a=e.target?.closest?.('a[href^="#"]');
   // Same-fragment clicks do not dispatch hashchange; the existing anchor still handles scroll.
   if(a&&is3DHash(a.getAttribute('href'))&&a.getAttribute('href')===location.hash)start('fragment');
  }
  function intent(e){if(e.isTrusted!==false)lastIntent=Date.now();}
  function keys(e){
   if(['PageDown','PageUp','ArrowDown','ArrowUp','Home','End',' '].includes(e.key)&&!e.target?.closest?.('input,textarea,select,button'))intent(e);
  }
  function visible(){
   if(!studio.isConnected||!studio.getClientRects().length||!room.getClientRects().length)return false;
   const b=studio.getBoundingClientRect(),height=window.innerHeight;
   if(!b.width||!b.height)return false;
   const overlap=Math.max(0,Math.min(b.bottom,height)-Math.max(b.top,0));
   return overlap>=Math.min(height,b.height)*.64;
  }
  function scrolled(){
   clearTimeout(scrollTimer);
   // Initial layout, asynchronous manifest insertion, anchor jumps and browser history do not count as intent.
   // Only a genuine input-led scroll which settles over the actual studio can start an automatic preview.
   if(ended||!lastIntent||Date.now()-lastIntent>950||is3DHash(location.hash))return;
   scrollTimer=setTimeout(()=>{if(!ended&&visible())start('viewed');},380);
  }
  function preparePreview(){
   if(!dress||dress.dataset.kx3dState!=='waiting')return;
   const mat=dress.dataset.kxPreviewMat,alpha=dress.dataset.kxPreviewAlpha;
   if(!/^#[0-9a-f]{6}$/.test(mat||''))return;
   const oldBackground=studio.style.background;
   const oldFrame={paddingBottom:dress.style.paddingBottom||'',boxSizing:dress.style.boxSizing||'',backgroundOrigin:dress.style.backgroundOrigin||'',backgroundClip:dress.style.backgroundClip||''};
   // Reserve the existing bottom hint/button area without covering the costume's shoes.
   dress.style.boxSizing='border-box';dress.style.paddingBottom='30px';dress.style.backgroundOrigin='content-box';dress.style.backgroundClip='content-box';
   const ornaments=[...studio.querySelectorAll('#paper,.shadow,#toggle')].map(el=>({el,value:el.style.visibility}));
   const tag=studio.querySelector('.viewTag'),tagZ=tag?.style.zIndex||'';
   let matte=true;
   // The approved square thumbnail has a measured uniform border. Match its matte and suppress the
   // unrelated decorative stage until the reviewed transparent image is decoded.
   studio.style.background=mat;for(const x of ornaments)x.el.style.visibility='hidden';
   if(tag)tag.style.zIndex='2';dress.dataset.kxPreviewMode='matched-thumbnail';
   function restoreStage(){
    if(!matte)return;matte=false;studio.style.background=oldBackground;
    for(const x of ornaments)x.el.style.visibility=x.value;
   }
   preview={finish(){restoreStage();for(const [key,value] of Object.entries(oldFrame))dress.style[key]=value;if(tag)tag.style.zIndex=tagZ;delete dress.dataset.kxPreviewMode}};
   if(!/^\/kpp\/assets\/(?:collection-cutouts-hq|thumbnail-cutouts)\/[a-z0-9-]+\.webp$/.test(alpha||''))return;
   const im=new Image();
   const showAlpha=()=>{
    // Never repaint the preview over a live render. The main draw clears the backdrop itself.
    if(ended||dress.dataset.kx3dState!=='waiting')return;
    dress.style.backgroundImage='url("'+alpha+'")';
    dress.style.backgroundPosition='center';dress.style.backgroundRepeat='no-repeat';dress.style.backgroundSize='contain';
    restoreStage();dress.dataset.kxPreviewMode='approved-alpha';
   };
   im.onload=()=>{if(typeof im.decode==='function')im.decode().then(showAlpha).catch(()=>{});else showAlpha()};
   im.src=alpha;
  }
  root.addEventListener('kx:3d-started',stop,{once:true});
  window.addEventListener('hashchange',hash);
  root.addEventListener('click',link);
  if(is3DHash(location.hash)){start('fragment');if(ended)return;}
  preparePreview();
  // This studio may be visible above the static display on some layouts. A neutral preview stays visible
  // and the accessible loading button differentiates it from the interactive WebGL model.
  button=document.createElement('button');button.type='button';button.className='kx-3d-start';
  const english=new URLSearchParams(location.search).get('lang')==='en'||document.documentElement.lang==='en';
  button.textContent=english?'Start 360° view':'360°で見る';
  button.setAttribute('aria-label',english?'Load the interactive 360 degree costume view':'衣装の360度回転展示を開始する');
  button.style.cssText='position:absolute;z-index:10;left:50%;bottom:1.4%;transform:translateX(-50%);display:block;min-height:44px;max-width:92%;padding:7px 15px;border:2px solid #351a32;border-radius:999px;background:#fff9e9;color:#351a32;font-weight:800;font-size:14px;line-height:1.4;font-family:inherit;white-space:nowrap;box-shadow:2px 3px #351a32;cursor:pointer';
  button.addEventListener('click',()=>start('button'),{once:true});if(tip)tip.style.visibility='hidden';studio.append(button);
  window.addEventListener('scroll',scrolled,{passive:true});
  window.addEventListener('wheel',intent,{passive:true});
  window.addEventListener('touchmove',intent,{passive:true});
  window.addEventListener('pointerdown',intent,{passive:true});
  window.addEventListener('keydown',keys);
 };
})();
