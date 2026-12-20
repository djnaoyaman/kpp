'use strict';
(()=>{
 const frame=document.querySelector('#movie iframe');if(!frame)return;
 const status=document.querySelector('#filmState'),sound=document.querySelector('#filmSound');
 let player,ready=false,visible=false,attempted=false,blocked=false,played=false,stalled=0,failed=false;
 const en=()=>document.documentElement.lang==='en';
 const say=(ja,eng)=>{if(status)status.textContent=en()?eng:ja};
 function offer(){
  if(failed||played)return;
  blocked=true;
  if(sound){sound.hidden=false;sound.textContent=en()?'Play with sound':'音を出して再生'}
  say('音ありの自動再生が制限されています。ボタンで再生できます。','Autoplay with sound is blocked. Tap to play.');
 }
 say('画面に入ると音ありで再生します。再生できない場合はボタンを押してください。','Autoplay with sound when visible. Tap play if blocked.');
 const playerVisible=()=>{let r=frame.getBoundingClientRect();let w=Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0)),h=Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0));return !document.hidden&&r.width*r.height>0&&w*h>=r.width*r.height*.5}
 function play(gesture=false){
  if(!ready||failed||!playerVisible()&&!gesture||attempted&&!gesture)return;
  attempted=true;blocked=false;
  player.unMute();player.playVideo();
  clearTimeout(stalled);stalled=setTimeout(offer,4200);
 }
 function init(){
  player=new YT.Player(frame,{events:{
   onReady:e=>{player=e.target;ready=true;play()},
   onStateChange:e=>{if(e.data===1){clearTimeout(stalled);played=true;blocked=false;if(sound){sound.hidden=!player.isMuted();sound.textContent=en()?'Enable sound':'音を出す'}say('','')}
    else if(e.data===2||e.data===0){clearTimeout(stalled);if(played){if(sound)sound.hidden=true;say('','')}}},
   onAutoplayBlocked:offer,
   onError:()=>{failed=true;clearTimeout(stalled);if(sound)sound.hidden=true;say('動画はYouTubeの公式ページでご覧ください。','Watch on the original YouTube page.')}
  }})
 }
 if(sound){sound.hidden=false;sound.textContent=en()?'Play with sound':'音を出して再生';sound.addEventListener('click',()=>{if(ready)play(true);else {say('動画を読み込み中です。準備できたらもう一度押してください。','Loading video. Tap again when ready.')}})}
 if(window.IntersectionObserver){new IntersectionObserver(()=>play(),{threshold:[0,.5,.6,1]}).observe(frame)}else window.addEventListener('scroll',()=>play(),{passive:true});
 document.addEventListener('visibilitychange',()=>play());
 document.addEventListener('click',e=>{if(e.isTrusted&&ready&&blocked&&playerVisible()&&!played&&!e.target.closest('#filmSound'))play(true)});
 if(window.YT?.Player)init();else {window.onYouTubeIframeAPIReady=init;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{failed=true;say('YouTubeの公式ページからご覧ください。','Watch on YouTube.');if(sound)sound.hidden=true};document.head.appendChild(s)}
})()

