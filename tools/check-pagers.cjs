// Check the manifest used by the common detail-page pager against both public wardrobe indexes.
// A new costume must have its title, look, translated labels, thumbnail, and detail URL in the same order.
const {readFileSync,existsSync}=require('node:fs'), assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=f=>readFileSync(path.join(root,f),'utf8');
const manifest=JSON.parse(read('assets/exhibition/manifest.json'));
const decode=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
assert(manifest.length>1);
assert.equal(new Set(manifest.map(r=>r.slug)).size,manifest.length,'unique slugs');
for(const lang of ['ja','en']){
 const source=read(lang==='en'?'en/index.html':'index.html'),wd=source.split('id="wardrobe"')[1].split('</ul>')[0];
 const cards=[...wd.matchAll(/<li[^>]*>\s*<a href="\/kpp\/([a-z0-9-]+)\/([^"]*)"[^>]*>[\s\S]*?<b>([^<]*)<\/b>\s*<span class="kx-look">([^<]*)<\/span>[\s\S]*?<\/li>/g)];
 assert.equal(cards.length,manifest.length,lang+' wardrobe count');
 cards.forEach((m,i)=>{
   const r=manifest[i],title=lang==='en'?r.titleEn:r.title,look=lang==='en'?r.lookEn:r.look;
   assert.equal(m[1],r.slug,lang+' wardrobe order');assert.equal(m[2],lang==='en'?'?lang=en':'',lang+' URL');
   assert.equal(decode(m[3]),title,lang+' title '+r.slug);assert.equal(decode(m[4]),look,lang+' look '+r.slug);
   assert(existsSync(path.join(root,r.slug,'index.html')),r.slug+' detail missing');
   assert(existsSync(path.join(root,r.source.replace(/^\/kpp\//,''))),r.slug+' thumbnail missing');
   assert(read(r.slug+'/index.html').includes('/kpp/assets/enhance.js?'),r.slug+' missing enhanced display');
 });
}
console.log('Pager: all '+manifest.length+' JA/EN wardrobe entries, translated names, order, links and thumbnails match.');
