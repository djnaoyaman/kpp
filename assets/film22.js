
'use strict';
(() => {
 const frame=document.querySelector('#movie iframe');
 if(!frame || !('IntersectionObserver' in window))return;
 const status=document.querySelector('#filmState'), sound=document.querySelector('#filmSound');
 let player=null,attempted=false,started=false,inSight=false,ready=false,aborted=false,stall;
 function message(s){status.textContent=s}
 function manual(){if(!started&&!aborted)message('自動で始まらないときは、動画の再生ボタンを押してください。')}
 function visible(){
  const r=frame.getBoundingClientRect(),w=Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0)),h=Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))
  return !document.hidden&&inSight&&w*h>r.width*r.height*.5
 }
 function check(){
  if(!ready||aborted)return;
  if(attempted||!visible())return
  if([1,2,3,0].includes(player.getPlayerState())){attempted=true;return}
  attempted=true
  player.mute()
  player.playVideo()
  clearTimeout(stall);stall=setTimeout(manual,6500)
 }
 const observe=new IntersectionObserver(([entry])=>{
  inSight=entry.isIntersecting&&entry.intersectionRatio>.5
  check()
 },{threshold:[0,.501,.55,1]})
 observe.observe(frame)
 document.addEventListener('visibilitychange',check)
 window.addEventListener('pageshow',check)
 function init(){
  player=new YT.Player(frame,{events:{
   onReady:e=>{player=e.target;ready=true;check()},
   onStateChange:e=>{
    if(e.data===1){
     clearTimeout(stall);attempted=true;started=true;observe.disconnect()
     sound.hidden=!e.target.isMuted()
     message('')
    }else if(e.data===0||e.data===2){
     attempted=true;sound.hidden=true;clearTimeout(stall);message('')
    }
   },
   onAutoplayBlocked:manual,
   onError:()=>{aborted=true;sound.hidden=true;message('動画を読み込めませんでした。YouTubeの公式ページからもご覧いただけます。')}
  }})
 }
 sound.addEventListener('click',()=>{
  if(!player||!ready)return;
  player.unMute();sound.hidden=true;message('')
 })
 if(window.YT?.Player)init()
 else{
  window.onYouTubeIframeAPIReady=init
  const script=document.createElement('script')
  script.src='https://www.youtube.com/iframe_api'
  script.onerror=manual;stall=setTimeout(()=>{if(!ready)manual()},12000)
  document.head.appendChild(script)
 }
})()

