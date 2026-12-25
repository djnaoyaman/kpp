'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),rows=JSON.parse(read('assets/exhibition/manifest.json'));
for(const [name,en] of [['index.html',false],['en/index.html',true]]){
 const html=read(name),nav=html.match(/<nav class="kx-home-nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1];assert(nav,name+' home navigation');
 assert.equal((nav.match(/<a\b/g)||[]).length,5);assert(nav.includes('#roulette'));assert(nav.includes('#indexPane'));assert(html.includes('id="roulette"'));
 assert(/assets\/catalogue\.js\?v=\d+/.test(html));assert(/assets\/museum\.css\?v=\d+/.test(html));
 const wardrobe=html.split('id="wardrobe"')[1].split('</ul>')[0];assert.equal((wardrobe.match(/<li\b/g)||[]).length,rows.length);
}
const collection=read('collection/index.html');
const extras=(read('index.html').split('id="wardrobe"')[1].split('</ul>')[0].match(/data-group="extra"/g)||[]).length;assert.equal((collection.match(/<article id="look\d+"/g)||[]).length,extras);
const counts=[...collection.matchAll(/<div class="edition">([\s\S]*?)<\/div>/g)][0][1].match(/<strong>\d+<\/strong>/g).map(s=>+s.match(/\d+/)[0]);assert(counts.every(n=>n===extras),'static collection counts');
const categories=[...collection.matchAll(/<div class="kick">[^<]*?([0-9]+)場面<\/div>/g)].map(m=>+m[1]);assert.equal(categories.reduce((a,b)=>a+b,0),extras);
for(const file of fs.readdirSync(path.join(root,'features'),{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>'features/'+x.name+'/index.html').concat(['features/index.html'])){
 const s=read(file);
 // The catalogue count is dynamic. Verify both localized entry points and their actual
 // labels; a count embedded in either language must still match the current manifest.
 const links=[...s.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
   .map(m=>({href:m[1],label:m[2].replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()}));
 assert(links.some(a=>a.href==='/kpp/#indexPane'&&/^(衣装一覧(?:を開く)?|全\d+着を探す)$/.test(a.label)),file+' missing Japanese catalogue entry');
 assert(links.some(a=>a.href==='/kpp/en/#indexPane'&&/^(Browse all looks|All looks|All \d+ looks|All costumes)$/.test(a.label)),file+' missing English catalogue entry');
 const counts=[...s.matchAll(/全(\d+)着を探す|All (\d+) looks/g)].map(m=>+(m[1]||m[2]));
 assert(counts.every(n=>n===rows.length),file+' stale count');
}
for(const file of ['index.html','en/index.html',...rows.map(r=>r.slug+'/index.html'),...fs.readdirSync(path.join(root,'features'),{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>'features/'+x.name+'/index.html')]){assert(!/[↗→↖↘↙➡⬅⬆⬇][\uFE0F]?/.test(read(file)),file+' decorative arrow glyph');}
for(const file of ['assets/catalogue.js','assets/exhibition.js','assets/enhance.js'])new vm.Script(read(file),{filename:file});
assert(read('assets/exhibition.js').includes('function installRoulette'));
console.log('UX static checks:',rows.length,'costumes; ',extras,'extras; JA/EN nav + 7 feature menus + script syntax.');
