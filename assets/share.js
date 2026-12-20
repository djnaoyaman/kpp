
'use strict';
(()=>{
 const root=document.querySelector('.send')
 if(!root)return
 const url=document.querySelector('link[rel="canonical"]').href,out=root.querySelector('[role=status]'),share=root.querySelector('[data-native]')
 root.querySelector('[data-copy]').onclick=async()=>{
 try{await navigator.clipboard.writeText(url);out.textContent="URLをコピーしました"}
 catch{out.textContent=url;const sel=getSelection();sel.removeAllRanges();sel.selectAllChildren(out)}
 }
 if(navigator.share){
 share.hidden=false
 share.onclick=async()=>{try{await navigator.share({title:document.title,url})}catch(e){if(e.name!=='AbortError')out.textContent=url}}
 }
})()

