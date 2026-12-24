'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),sha=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex'),m=JSON.parse(read('tools/collection-cutout-manifest.json')),html=read('collection/index.html');
const articles=[...html.matchAll(/<article id="look\d+"[^>]*><a class="open" href="\.\.\/([^/]+)\/"[^>]*>[\s\S]*?<img class="kx-collection-cutout-(hq|pending)" data-cutout-quality="(alpha|pending)" src="([^"]+)"/g)];
assert.equal(articles.length,m.items.length);assert.equal(new Set(m.items.map(x=>x.slug)).size,m.items.length);
let alpha=0,reviewed=0;
for(const x of m.items){const card=articles.find(a=>a[1]===x.slug);assert(card,x.slug);assert.equal(sha(x.source),x.sourceSHA256,x.slug+' original changed');
 if(x.status==='high-precision-alpha'){alpha++;if(x.qualityReview==='2k-reviewed'){reviewed++;assert(Math.max(...x.dimensions)>=2048,x.slug+' review resolution');assert(x.alphaTask,x.slug+' alpha task missing')}assert.equal(card[2],'hq');assert.equal(card[3],'alpha');assert.equal(card[4],'../'+x.transparent);assert.equal(sha(x.alphaSource),x.alphaSourceSHA256);assert.equal(sha(x.transparent),x.transparentSHA256);assert(fs.readFileSync(path.join(root,x.transparent)).subarray(8,12).toString()==='WEBP')}
 else{assert.equal(card[2],'pending');assert.equal(card[3],'pending');assert.equal(card[4],'../'+x.source);}
}
assert(!html.includes('style="--kx-cutout:'),'rejected masks must not be active');
console.log('Collection: '+reviewed+' reviewed 2K alpha; '+(alpha-reviewed)+' provisional alpha; '+(m.items.length-alpha)+' intact original pending; source hashes unchanged');
