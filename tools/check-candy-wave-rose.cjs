'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
function load(slug){const html=fs.readFileSync(path.join(root,slug,'index.html'),'utf8');const code=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(s=>s.includes('function makeCostume(lite)')&&s.includes('function paint('));assert(code);return vm.runInNewContext(code.split('function run(){')[0]+'return {makeCostume,paint};})()',{}, {timeout:30000})}
const ref=load('ponponpon'),rose=load('candy-wave-rose-2022');
for(const lite of [true,false]){
const base=ref.makeCostume(lite),model=rose.makeCostume(lite);
assert(model.v.every(Number.isFinite)&&model.f.every(i=>i<model.v.length/9));
for(const part of ['head','neck','arm','leg']){
 const vertices=o=>o.groups.filter(g=>g.part===part&&g.material===0xfff3df).slice(0,part==='head'?1:Infinity).flatMap(g=>Array.from({length:g.last-g.offset},(_,i)=>Array.from(o.v.slice(9*(i+g.offset),9*(i+g.offset)+3))).flat());
 const a=vertices(base),b0=vertices(model),b=part==='head'?b0.slice(0,a.length):b0;assert.equal(a.length,b.length,part+' count mismatch');let diff=0;for(let i=0;i<a.length;i++)diff=Math.max(diff,Math.abs(a[i]-b[i]));assert.equal(diff,0,part+' must be exact PONPONPON coordinates');console.log(lite?'lite':'full',part,a.length,'coordinates max delta',diff);
}
assert.equal(model.groups.filter(g=>g.layer===1).length>0,true);
const specs=[...[0,32,90,180,270].map(yaw=>[yaw,0,1,false]),[0,1,1,false],[0,2,1,false],[0,3,1,false],[0,4,1,false],[0,0,1,true]];
for(const [yaw,focus,item,only] of specs){const w=320,h=460,p=new Uint8ClampedArray(w*h*4);rose.paint(model,p,w,h,yaw,focus,item,only);let cnt=0,minx=w,maxx=0,miny=h,maxy=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(p[(y*w+x)*4+3]){cnt++;minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y)}assert(cnt>1000,'empty rendition');
if((!focus&&!only)||only)assert(minx>0&&miny>0&&maxx<w-1&&maxy<h-1,'full or accessory clips at '+yaw);}
}
console.log('CANDY WAVE exact body and 20 render tests passed')
