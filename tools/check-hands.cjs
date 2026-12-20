'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..');
const slugs=["kimi-no-mikata","kimi-ga-iine-kuretara","kuru-kuru-harajuku","genjitsu-tohi","genten-kaihi","maybe-baby","pang-pang-pang","tsukihime","easta","oedoedo","focus-focus","dreamin-dreamin","ninjari-steve-aoki-remix","gum-gum-girl","mondai-girl","isshindoutai"];
let renders=0;
for(const slug of slugs){
 const html=fs.readFileSync(path.join(root,slug,'index.html'),'utf8');
 const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(m=>!/application\/(?:json|ld\+json)/.test(m[1])).map(m=>m[2]);for(let script of scripts)new vm.Script(script);
 const source=scripts.sort((a,b)=>b.length-a.length)[0];
 if(!source.includes('KPP HAND STANDARD v3'))throw Error(slug+' hand standard missing');
 // Check the real hand generator in isolation: the palm and four fingers plus thumb,
 // not just whether the page can render.
 const start=source.indexOf('function kppRelaxedHand('), stop=source.indexOf('\n }',start)+3;
 const parts=[];const hand=vm.runInNewContext('('+source.slice(start,stop)+')',{shape:(rows,col,spec,n,k,transform)=>parts.push(rows.map(([y,x,z,rx,rz])=>({p:transform(x,y,z),a:transform(x-rx,y,z),b:transform(x+rx,y,z)}))),oval:()=>{}});
 hand((x,y,z)=>[x,y,z],0,{});
 const middle=parts[2].at(-1).p[1],palmWidth=parts[0][4].b[0]-parts[0][4].a[0];
 if(parts.length!==6||middle<18||middle>20||palmWidth<6||palmWidth>7)throw Error(slug+' hand anatomy regression');
 const {makeCostume,paint,t}=vm.runInNewContext(source.split('function run(){')[0]+'return {makeCostume,paint,t:typeof eyePrint==="function"?eyePrint():null};})()',{}, {timeout:15000});
 for(const lite of [true,false]){
  const model=makeCostume(lite);
  if(model.v.some(x=>!Number.isFinite(x))||model.f.some(i=>i*9>=model.v.length))throw Error(slug+' invalid mesh');
  const render=t?paint.bind(null,model,t):paint.bind(null,model);
  for(const yaw of [0,32,90,180,270]){
   const px=new Uint8ClampedArray(220*220*4);
   render(px,220,220,yaw,0,+(source.match(/let item=(\d)/)?.[1]||0),false);
   if(!px.some((v,i)=>i%4===3&&v>0))throw Error(slug+' empty render '+yaw);
   renders++;
  }
 }
 console.log(slug+' OK');
}
console.log({looks:slugs.length,renders});
