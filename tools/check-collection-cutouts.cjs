'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),sha=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex'),m=JSON.parse(read('tools/collection-cutout-manifest.json')),html=read('collection/index.html');
const articles=[...html.matchAll(/<article id="look\d+"[^>]*><a class="open" href="\.\.\/([^/]+)\/"[^>]*>[\s\S]*?<img class="kx-collection-cutout" style="--kx-cutout:url\(\/kpp\/assets\/collection-cutouts\/([^/]+)\.svg\)"[^>]*>/g)];
assert.equal(articles.length,m.items.length);assert.equal(new Set(m.items.map(x=>x.slug)).size,m.items.length);
for(const x of m.items){assert(articles.some(a=>a[1]===x.slug&&a[2]===x.slug));assert.equal(sha(x.source),x.sourceSHA256,x.slug+' source changed');assert.equal(sha(x.mask),x.maskSHA256);const s=read(x.mask);assert(s.includes('viewBox="0 0 480 480"')&&s.includes('<path')&&!s.includes('<image'))}
console.log('Collection masks:',m.items.length,'verified source hashes, aligned SVG masks, original artwork unchanged');
