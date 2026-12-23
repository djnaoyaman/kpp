'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),spec=JSON.parse(fs.readFileSync(path.join(__dirname,'mannequin-standard.json'))).displayFrame;
const [cmd,slug]=process.argv.slice(2);
assert(['--plan','--check'].includes(cmd)&&slug&&/^[a-z0-9-]+$/.test(slug),'Usage: node tools/check-framing.cjs --plan|--check <slug>');
const h=fs.readFileSync(path.join(root,slug,'index.html'),'utf8'),code=[...h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(x=>x[1]).find(x=>x.includes('function makeCostume(lite)')&&x.includes('function paint('));
assert(code,'No procedural model');
const {makeCostume,framing}=vm.runInNewContext(code.split('function run(){')[0]+'return {makeCostume,framing};})()',{}, {timeout:30000}),m=makeCostume(cmd==='--check'),b=[Infinity,-Infinity,0],cp=Math.cos(.079),sp=Math.sin(.079),[W,H]=spec.mobileCanvas,[DW,DH]=spec.desktopCanvas,margin=spec.minCanvasMarginPx;
const frame=framing(W,H,0,1,false,0);
for(const g of m.groups){const shift=frame.shifts[g.layer];if(!shift)continue;for(let i=g.offset;i<g.last;i++){const x=m.v[i*9]+shift[0],y=m.v[i*9+1]+shift[1],z=m.v[i*9+2]+shift[2],r=Math.hypot(x,z);b[0]=Math.min(b[0],y*cp-r*sp);b[1]=Math.max(b[1],y*cp+r*sp);b[2]=Math.max(b[2],r);}}
// Hybrid pages must fit both the procedural fallback and the loaded garment-only mesh.
if(h.includes('window.kxLoadTexturedModel(')){
 const base=path.join(root,'assets','exhibition',slug),g=JSON.parse(fs.readFileSync(path.join(base,'garment.json'))),raw=require('zlib').gunzipSync(Buffer.concat(g.files.map(f=>fs.readFileSync(path.join(base,f)))));
 const n=raw.readUInt32LE(4);assert(raw.toString('ascii',0,4)==='KX3D'&&n===g.vertices);
 for(let i=0;i<n;i++){const x=raw.readInt16LE(20+i*16)/256,y=raw.readInt16LE(22+i*16)/256,z=raw.readInt16LE(24+i*16)/256,r=Math.hypot(x,z);b[0]=Math.min(b[0],y*cp-r*sp);b[1]=Math.max(b[1],y*cp+r*sp);b[2]=Math.max(b[2],r);}
}
const hh=Math.ceil(Math.max(spec.bodyHeightUnits,(b[1]-b[0])*H/(H-2*margin))),ww=Math.ceil(Math.max(spec.widthUnits,b[2]*2*W/(W-2*margin),b[2]*2*DW/(DW-2*margin))),S=Math.min(H/hh,W/ww),minDY=-(H/2-margin)/S-b[0],maxDY=(H/2-margin)/S-b[1],dy=Math.round(Math.min(maxDY,Math.max(minDY,spec.verticalOffset))*10)/10;
console.log(slug,'recommended full frame',[dy,hh,ww],'current scale',frame.scale.toFixed(3),'recommended',S.toFixed(3));
if(cmd==='--check'){
 for(const [w,h] of [spec.mobileCanvas,spec.desktopCanvas]){const f=framing(w,h,0,1,false,0);assert(f.scale<=h/spec.bodyHeightUnits+.015,'Body bigger than first reference');const top=h/2+f.scale*(b[0]+f.dy),bottom=h/2+f.scale*(b[1]+f.dy),left=w/2-f.scale*b[2],right=w/2+f.scale*b[2];assert(top>=3&&bottom<=h-3&&left>=3&&right<=w-3,slug+' clipped projection');}
 assert(frame.scale>=S*.985,'Full view unnecessarily reduced; use --plan and compare first work');
 if(h.includes('window.kxLoadTexturedModel('))console.log('External garment mesh: inspect actual loaded browser at all angles.');
}
