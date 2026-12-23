'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),standard=JSON.parse(fs.readFileSync(path.join(root,'tools/mannequin-standard.json')));
const read=slug=>fs.readFileSync(path.join(root,slug,'index.html'),'utf8');
const ref=read('ponponpon'),parts=['head','neck'].map(p=>ref.match(new RegExp("part='"+p+"';shape\\(.*?\\);"))[0]);
const slugs=['pamyu-fes-red-queen','kuru-kuru-harajuku-mv-2026','izumo-otohime-2019','midnight-sun-2023','dreamin-dreamin-apron-2025','izumo-oshaka-kawaii-2019','kabuki-bukkaeri-2019','kabuki-izumo-okuni-2019','icenomi-junihitoe-2015','full-control-tokyo-2013','seibu-kpp-train-2016','space-shower-awards-2016','crazy-party-night-birdcage-2015','aquos-kimono-ballroom-2015','coca-cola-halloween-pumpkin-2015','au-christmas-red-dress-2013','coca-cola-halloween-reporter-2015','nisshinbo-dog-theater-2016'];
for(const slug of slugs){
 const h=read(slug);for(const p of parts)assert(h.includes(p),slug+' head/neck changed');
 assert(h.includes(JSON.stringify(standard.arm)),slug+' canonical arm cross-sections missing');
 if(!['pamyu-fes-red-queen','kuru-kuru-harajuku-mv-2026','icenomi-junihitoe-2015'].includes(slug))assert(h.includes(JSON.stringify(standard.leg)),slug+' canonical leg cross-sections missing');
 if(['dreamin-dreamin-apron-2025','icenomi-junihitoe-2015'].includes(slug)){
  assert(h.includes("window.kxLoadTexturedModel('../assets/exhibition/"+slug+"/garment.json')"));
  assert(h.includes(slug==='icenomi-junihitoe-2015'?"['head','neck','wig','tails','arm','hand','leg','shoe','hat'].includes(g.part)":"['head','neck','wig','tails','arm','hand','leg','shoe'].includes(g.part)"));
  const base=path.join(root,'assets/exhibition',slug),manifest=JSON.parse(fs.readFileSync(path.join(base,'garment.json')));
  assert.equal(manifest.kind,'garment-only');assert.deepEqual(manifest.parts,slug==='icenomi-junihitoe-2015'?['bodice','skirt','ruff']:['bodice','skirt','hat']);assert.deepEqual(manifest.layers,slug==='icenomi-junihitoe-2015'?[0,0,0]:[0,0,1]);
  const raw=require('node:zlib').gunzipSync(Buffer.concat(manifest.files.map(f=>fs.readFileSync(path.join(base,f)))));
  assert.equal(raw.toString('ascii',0,4),'KX3D');const n=raw.readUInt32LE(4),total=[8,12,16].map(x=>raw.readUInt32LE(x)).reduce((a,b)=>a+b,0);
  assert.equal(n,manifest.vertices);assert.equal(total,manifest.triangles*3);assert.equal(raw.length,20+16*n+4*total);for(let i=20+16*n;i<raw.length;i+=4)assert(raw.readUInt32LE(i)<n);
 }else assert(!h.includes('window.kxLoadTexturedModel('),slug+' nonstandard primary mannequin');
 const code=[...h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(x=>x[1]).find(x=>x.includes('function makeCostume(lite)')&&x.includes('function paint('));
 const m=vm.runInNewContext(code.split('function run(){')[0]+'return {makeCostume};})()',{}, {timeout:30000}).makeCostume(true);const v=m.v;assert(v.every(Number.isFinite));assert(m.f.every(x=>x<v.length/9));
 const head=[];for(const g of m.groups)if(g.part==='head')for(let i=g.offset;i<g.last;i++)head.push(i);
 const dims=[0,1,2].map(k=>Math.max(...head.map(i=>v[i*9+k]))-Math.min(...head.map(i=>v[i*9+k])));assert(Math.abs(dims[0]-standard.head.width)<.5&&Math.abs(dims[1]-standard.head.height)<.5,slug+' head geometry deviation '+dims);
 console.log(slug,'PONPONPON head, arms, legs and shared renderer',dims.map(x=>x.toFixed(2)).join('/'));
}
console.log('canonical mannequin style checks',slugs.length);
