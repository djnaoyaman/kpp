'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'nisshinbo-dog-theater-2016/index.html'),'utf8');
const code=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(s=>s.includes('function makeCostume(lite)')&&s.includes('function paint('));
assert(code);
assert(code.includes("['peach','powder-blue','lemon','white','black','transparent'][bg]"),'PNG background filename must agree with selector order');
const {makeCostume,paint}=vm.runInNewContext(code.split('function run(){')[0]+'return {makeCostume,paint};})()',{}, {timeout:30000});
const a=JSON.parse(fs.readFileSync(path.join(root,'tools/mannequin-standard.json'))).arm;assert(code.includes('const canonicalArm='),'canonical arm profile');const len=a.slice(1).reduce((n,q,i)=>n+Math.hypot(...q.slice(0,3).map((x,j)=>x-a[i][j])),0);
assert(code.includes('for(const s of [-1,1])')&&code.includes('const canonicalArm='),'symmetric arm paths');
const stature=101.7-(-42.2+(-68.9+42.79)*.922);
assert(len/stature>=.25&&len/stature<=.30,'arm-to-height ratio '+len/stature);
assert(code.includes('const canonicalPalm=')&&code.includes('for(let j=0;j<4;j++)'),'mirrored standard five-finger hands');
for (const lite of [true,false]){
 const model=makeCostume(lite),n=model.v.length/9;assert(model.v.every(Number.isFinite));assert(model.f.every(i=>i<n));assert(model.groups.some(g=>g.layer===1),'planetary headpiece model');
 // Garment remains clear of the fixed mannequin's hands; orbit is not a hand prop.
 const grid=new Map(),v=model.v;
 for(const g of model.groups.filter(g=>g.part==='hand'))for(let i=g.offset;i<g.last;i++){const j=i*9,x=v[j],y=v[j+1],z=v[j+2],k=[Math.floor(x),Math.floor(y),Math.floor(z)].join(',');if(!grid.has(k))grid.set(k,[]);grid.get(k).push([x,y,z])}
 for(const g of model.groups.filter(g=>g.part==='skirt'))for(let i=g.offset;i<g.last;i++){let j=i*9,x=v[j],y=v[j+1],z=v[j+2];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const k=[Math.floor(x)+a,Math.floor(y)+b,Math.floor(z)+c].join(',');for(const q of grid.get(k)||[])assert(Math.hypot(x-q[0],y-q[1],z-q[2])>=.20,'skirt intersects fixed hands')}}
 console.log({lite,vertices:n,triangles:model.f.length/3,groups:model.groups.length,armRatio:len/stature});
 const specs=[...[0,32,90,180,270].map(yaw=>[yaw,0,1,false]),[0,1,1,false],[0,2,1,false],[0,3,1,false],[0,4,1,false],[0,0,1,true]];
 for(const [yaw,focus,item,only] of specs){const w=320,h=460,p=new Uint8ClampedArray(w*h*4);paint(model,p,w,h,yaw,focus,item,only);let cnt=0,minx=w,maxx=0,miny=h,maxy=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(p[(y*w+x)*4+3]){cnt++;minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y)}
 assert(cnt>1000,'empty rendition');
 if(!focus&&!only)assert(minx>0&&miny>0&&maxx<w-1&&maxy<h-1,'full view clips at '+yaw);
 if(only)assert(minx>0&&miny>0&&maxx<w-1&&maxy<h-1,'planets clip');
 }
}
console.log('NISSHINBO DOG THEATER 20 frame tests passed');
