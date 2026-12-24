'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
function get(slug){const h=fs.readFileSync(path.join(root,slug,'index.html'),'utf8'),code=[...h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(s=>s.includes('function makeCostume(lite)')&&s.includes('function paint('));return vm.runInNewContext(code.split('function run(){')[0]+'return {makeCostume};})()',{}, {timeout:30000}).makeCostume}
function xyz(m,part,isRef=false){let a=[];let groups=m.groups.filter(g=>g.part===part);if(part==='hand'&&isRef){assert.equal(groups.length,24);groups=groups.filter((g,i)=>[0,2,3,4,5,6].includes(i%12))}for(const g of groups){for(let j=g.offset;j<g.last;j++)a.push(m.v[j*9],m.v[j*9+1],m.v[j*9+2])}return a}
const ref=get('ponponpon');
for(const slug of ['japan-expo-2012-paris','record-awards-2012-green-tuxedo'].filter(s=>fs.existsSync(path.join(root,s,'index.html')))){
 const f=get(slug);
 for(const lite of [false,true]){const orig=ref(lite),m=f(lite);for(const p of ['head','neck','arm','hand','leg']){const a=xyz(orig,p,true),b=xyz(m,p);assert(a.length>0);assert.equal(a.length,b.length,slug+' '+p);assert(a.every((x,i)=>x===b[i]),slug+' '+p+' XYZ mismatch')}
 assert(m.v.every(Number.isFinite)&&m.f.every(v=>v>=0&&v<m.v.length/9));console.log(slug,lite?'lite':'full','PON head/neck/arms/hands/legs XYZ exact, valid mesh');}
}
