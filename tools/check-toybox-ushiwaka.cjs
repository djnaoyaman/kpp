'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
function mesh(slug,lite){let h=fs.readFileSync(path.join(root,slug,'index.html'),'utf8');let code=[...h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(s=>s.includes('function makeCostume(lite)')&&s.includes('function paint('));return vm.runInNewContext(code.split('function run(){')[0]+'return {makeCostume};})()',{}, {timeout:30000}).makeCostume(lite)}
function positions(m,part,ref){let gs=m.groups.filter(g=>g.part===part);if(ref&&part==='hand')gs=gs.filter(g=>g.material===0xfffbfd&&[.13,.12,.09].includes(g.shine));return gs.flatMap(g=>Array.from({length:g.last-g.offset},(_,i)=>Array.from(m.v.slice((g.offset+i)*9,(g.offset+i)*9+3))))}
for(const slug of ['toybox-honeycomb-2014','aquos-ushiwakamaru-2016','toybox-strawberry-2014','pamyu-revo-pompon-2012','heavens-door-angel-2014'].filter(s=>fs.existsSync(path.join(root,s,'index.html')))){
 for(const lite of [false,true]){
  const a=mesh(slug,lite), b=mesh('ponponpon',lite);
  for(const part of ['head','neck','arm','hand','leg']){
   const aa=positions(a,part,false),bb=positions(b,part,true);assert.equal(aa.length,bb.length);let delta=0;
   for(let i=0;i<aa.length;i++){let v=aa[i],w=bb[i];if((slug.startsWith('toybox')||slug==='pamyu-revo-pompon-2012'||slug==='heavens-door-angel-2014')&&(part==='arm'||part==='hand')){let s=w[0]<0?-1:1,th=(slug==='toybox-strawberry-2014'?15:slug==='heavens-door-angel-2014'?15:slug==='pamyu-revo-pompon-2012'?20:28)*Math.PI/180,x=v[0]-s*17.153,y=v[1]+24.827;v=[s*17.153+x*Math.cos(th)-s*y*Math.sin(th),-24.827+y*Math.cos(th)+s*x*Math.sin(th),v[2]]}
    delta=Math.max(delta,...v.map((x,k)=>Math.abs(x-w[k])))}assert(delta<1e-5,slug+' '+part+' '+delta);
   console.log(slug,lite?'lite':'full',part,aa.length,delta)
  }
  assert(a.v.every(Number.isFinite)&&a.f.every(i=>i<a.v.length/9)); 
 }
}
