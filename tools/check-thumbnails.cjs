'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),json=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8')),hash=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const manifest=json('assets/exhibition/manifest.json'),spec=json('tools/thumbnail-standard.json'),records=new Map(spec.items.map(r=>[r.slug,r]));
assert.deepEqual(spec.canvas,[480,480]);assert.equal(spec.fullSubjectHeight,440);assert.equal(spec.maxSubjectWidth,444);assert.equal(spec.source,'approved worn display only');assert.equal(records.size,manifest.length);
function dim(p){const b=fs.readFileSync(path.join(root,p));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');let i=12;
while(i+8<b.length){const id=b.toString('ascii',i,i+4),len=b.readUInt32LE(i+4),o=i+8;
if(id==='VP8X')return [1+b.readUIntLE(o+4,3),1+b.readUIntLE(o+7,3)];
if(id==='VP8 ')return [b.readUInt16LE(o+6)&16383,b.readUInt16LE(o+8)&16383];
if(id==='VP8L'){let n=b.readUInt32LE(o+1);return [(n&0x3fff)+1,((n>>14)&0x3fff)+1]}
i=o+len+(len%2)}throw Error('no image size '+p)}
for(const row of manifest){
 const q=records.get(row.slug);assert(q,row.slug+' missing thumb record');
 assert.equal(q.path,row.source.replace(/^\/kpp\//,''));assert.equal(q.wear,'assets/exhibition/'+row.slug+'/wear.webp');
 assert.deepEqual(dim(q.path),spec.canvas);assert.equal(hash(q.wear),q.wearSHA256,row.slug+' source wear changed: rebuild from worn display');
 assert.equal(hash(q.path),q.thumbnailSHA256,row.slug+' thumbnail differs; do not overwrite with a 3D render');
 assert(q.subject[0]<=444&&q.subject[1]<=440&&q.subject[0]>50&&q.subject[1]>100,row.slug+' body framing invalid');
}
for(const f of ['index.html','en/index.html','collection/index.html']){const s=fs.readFileSync(path.join(root,f),'utf8');for(const row of manifest){if(f==='collection/index.html'&&!s.includes('href="../'+row.slug+'/'))continue;
 const esc=row.source.replace(/^\/kpp\//,'').replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,'\\$&');assert(new RegExp('src="(?:/kpp/|\\.\\./)?'+esc+'"').test(s),f+' listing source missing '+row.slug);}}
assert(fs.readFileSync(path.join(root,'assets/exhibition.js'),'utf8').includes("mode==='wear'?r.source:root+r.slug+'/flat.webp'"),'dynamic worn listing must use standardized thumbnail');
console.log('PASS',records.size,'square thumbnails derived exclusively from approved worn displays');
