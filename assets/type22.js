
// Fit the widest fallback typefaces within the woven border without spacing kana individually.
(()=>{
 const line=document.querySelector('.letterpress')
 if(!line)return
 function fit(){
  if(!line.offsetWidth)return
  const factor=Math.min(1,.862*line.parentElement.clientWidth/line.offsetWidth)
  line.style.setProperty('--compress',String(factor))
 }
 if('ResizeObserver'in window){
  const resize=new ResizeObserver(fit)
  resize.observe(line.parentElement)
  resize.observe(line)
 }
 window.addEventListener('resize',fit)
 document.fonts?.ready.then(fit)
 fit()
})()

