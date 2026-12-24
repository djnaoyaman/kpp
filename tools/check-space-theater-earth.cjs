const fs=require('fs'),vm=require('vm'),path=require('path');const root=path.resolve(__dirname,'..');
function load(slug){let h=fs.readFileSync(path.join(root,slug,'index.html'),'utf8');let src=[...h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(x=>x.includes('function makeCostume(lite)')&&x.includes('function paint('));return vm.runInNewContext(src.split('function run(){')[0]+'return {makeCostume};})()',{}, {timeout:30000}).makeCostume;}
const M=load('space-theater-earth-2013'), P=load('ponponpon');
function positions(m,part,ref){
 let gs=m.groups.filter(g=>g.part===part);
 if(ref&&part==='hand')gs=gs.filter(g=>g.material===0xfffbfd&&[.13,.12,.09].includes(g.shine));
 return gs.flatMap(g=>Array.from({length:g.last-g.offset},(_,i)=>Array.from(m.v.slice((g.offset+i)*9,(g.offset+i)*9+3))));
}
function compare(a,b,part){
 if(a.length!==b.length)throw Error(part+' count '+a.length+' != '+b.length);
 let max=0;
 for(let i=0;i<a.length;i++){
 let v=a[i],w=b[i];
 if(part==='arm'||part==='hand'){
   let s=w[0]<0?-1:1,th=34*Math.PI/180,x=v[0]-s*17.153,y=v[1]+24.827;
   v=[s*17.153+x*Math.cos(th)-s*y*Math.sin(th),-24.827+y*Math.cos(th)+s*x*Math.sin(th),v[2]];
 }
 max=Math.max(max,...v.map((z,k)=>Math.abs(z-w[k])));
 }
 if(max>1e-5)throw Error(part+' delta '+max);
 return {count:a.length,max};
}
for(const lite of [false,true]){
 const a=M(lite),b=P(lite),measure={};
 for(const part of ['head','neck','arm','hand','leg'])measure[part]=compare(positions(a,part,false),positions(b,part,true),part);
 const finite=a.v.every(Number.isFinite),faceValid=a.f.every(i=>i<a.v.length/9);
 if(!finite||!faceValid)throw Error('invalid mesh');
 console.log(JSON.stringify({mode:lite?'lite':'full',measure,finite,faceValid,vertices:a.v.length/9,triangles:a.f.length/3}));
}
