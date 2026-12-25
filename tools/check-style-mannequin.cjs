'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),standard=JSON.parse(fs.readFileSync(path.join(root,'tools/mannequin-standard.json')));
const read=slug=>fs.readFileSync(path.join(root,slug,'index.html'),'utf8');
function mesh(slug,lite){const h=read(slug),code=[...h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(x=>x[1]).find(x=>x.includes('function makeCostume(lite)')&&x.includes('function paint('));return vm.runInNewContext(code.split('function run(){')[0]+'return {makeCostume};})()',{}, {timeout:30000}).makeCostume(lite)}
const reference=[mesh('ponponpon',true),mesh('ponponpon',false)];
const shoulderAudit=JSON.parse(fs.readFileSync(path.join(root,'tools/shoulder-fit-audit.json'))),poses=new Map(shoulderAudit.items.filter(x=>x.poseDegrees).map(x=>[x.slug,x]));
function xyz(model,part,slug,lite){
 const size=part==='head'?(lite?432:2419):part==='neck'?(lite?140:784):part==='arm'?(lite?255:1190):(lite?323:1849);
 let g=model.groups.filter(g=>g.part===part&&(g.material===0xfff3df||(part==='leg'&&slug==='kuru-kuru-harajuku-mv-2026'))&&(part==='head'||g.last-g.offset===size));
 if(part==='head')g=g.slice(0,1);
 return g.flatMap(g=>Array.from({length:Math.min(size,g.last-g.offset)},(_,i)=>Array.from(model.v.slice(9*(i+g.offset),9*(i+g.offset)+3))).flat());
}
const slugs=['countdown-japan-2223-gingham','countdown-japan-2122-red','rock-in-japan-2025-cream','countdown-japan-2526-pink','luckyfes-orange-2026','lec-solar-flare-2024','gu-fashion-invader-2013','pamyu-fes-red-queen','kuru-kuru-harajuku-mv-2026','izumo-otohime-2019','midnight-sun-2023','dreamin-dreamin-apron-2025','izumo-oshaka-kawaii-2019','kabuki-bukkaeri-2019','kabuki-izumo-okuni-2019','icenomi-junihitoe-2015','full-control-tokyo-2013','seibu-kpp-train-2016','space-shower-awards-2016','crazy-party-night-birdcage-2015','aquos-kimono-ballroom-2015','coca-cola-halloween-pumpkin-2015','au-christmas-red-dress-2013','coca-cola-halloween-reporter-2015','nisshinbo-dog-theater-2016'];
for(const slug of slugs){
 const h=read(slug),covered=['pamyu-fes-red-queen','icenomi-junihitoe-2015'].includes(slug);
 for(const [i,lite] of [true,false].entries()){
  const m=mesh(slug,lite);assert(m.v.every(Number.isFinite)&&m.f.every(x=>x<m.v.length/9));
  for(const part of ['head','neck','arm','leg']){
   const a=xyz(reference[i],part,'ponponpon',lite),b=xyz(m,part,slug,lite);
   if(part==='leg'&&covered){assert.equal(b.length,0,slug+' covered legs must not be asserted as measured');continue;}
   assert.equal(a.length,b.length,slug+' '+part+' sample count');
   const approved=poses.get(slug);if(part==='arm'&&approved){const q=approved.poseDegrees*Math.PI/180;assert(approved.poseReason&&approved.reviewers.length===3&&approved.reviewers.every(x=>x.status==='pass')&&approved.poseDegrees<=34);for(let j=0;j<a.length;j+=3){const x=a[j],y=a[j+1],z=a[j+2],sign=Math.sign(x),dx=x-sign*17.153,dy=y+24.827;const expected=[sign*17.153+dx*Math.cos(q)+sign*dy*Math.sin(q),-24.827+dy*Math.cos(q)-sign*dx*Math.sin(q),z];for(let k=0;k<3;k++)assert(Math.abs(b[j+k]-expected[k])<=1e-5,slug+' rigid canonical arm');}}else for(let j=0;j<a.length;j++)assert.equal(b[j],a[j],slug+' '+part+' XYZ at '+j+' '+(lite?'lite':'full'));
  }
 }
 if(['dreamin-dreamin-apron-2025','icenomi-junihitoe-2015'].includes(slug)){
  assert(h.includes("window.kxLoadTexturedModel('../assets/exhibition/"+slug+"/garment.json')"));
  assert(h.includes(slug==='icenomi-junihitoe-2015'?"['head','neck','wig','tails','arm','hand','leg','shoe','hat'].includes(g.part)":"['head','neck','wig','tails','arm','hand','leg','shoe'].includes(g.part)"));
  const base=path.join(root,'assets/exhibition',slug),manifest=JSON.parse(fs.readFileSync(path.join(base,'garment.json')));
  assert.equal(manifest.kind,'garment-only');assert.deepEqual(manifest.parts,slug==='icenomi-junihitoe-2015'?['bodice','skirt','ruff']:['bodice','skirt','hat']);assert.deepEqual(manifest.layers,slug==='icenomi-junihitoe-2015'?[0,0,0]:[0,0,1]);
  const raw=require('node:zlib').gunzipSync(Buffer.concat(manifest.files.map(f=>fs.readFileSync(path.join(base,f)))));
  assert.equal(raw.toString('ascii',0,4),'KX3D');const n=raw.readUInt32LE(4),total=[8,12,16].map(x=>raw.readUInt32LE(x)).reduce((a,b)=>a+b,0);
  assert.equal(n,manifest.vertices);assert.equal(total,manifest.triangles*3);assert.equal(raw.length,20+16*n+4*total);for(let i=20+16*n;i<raw.length;i+=4)assert(raw.readUInt32LE(i)<n);
 }else assert(!h.includes('window.kxLoadTexturedModel('),slug+' nonstandard primary mannequin');
 console.log(slug,'exact PONPONPON head, neck, arms'+(covered?' (legs fully covered; no leg mesh)':' and legs')+'; lite/full '+(poses.has(slug)?'documented rigid pose match':'coordinate equality'));
}
console.log('canonical mannequin style checks',slugs.length);
