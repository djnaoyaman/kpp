'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),rows=JSON.parse(read('assets/exhibition/manifest.json')),record=JSON.parse(read('tools/thumbnail-standard.json')).items;
const source=read('assets/exhibition.js'),style=read('assets/exhibition.css'),enhance=read('assets/enhance.js');
new vm.Script(source);new vm.Script(enhance);
assert(source.includes('navigator.canShare({files:[file]})')&&source.includes('navigator.share({files:[file]})'));
assert(source.includes('navigator.userActivation.isActive')&&source.includes("ev.target!==direct||ev.isTrusted||!isTouchDevice()"));
assert(source.includes("new File([bytes],name,{type:'image/png'})"));
assert(source.includes("record.method")||source.includes("x.method==='reviewed-alpha'"));
// Verify cache-versioned asset loading without pinning unrelated save checks to old releases.
assert(/exhibition\.js\?v=[1-9]\d*['"]/.test(enhance));assert(/exhibition\.css\?v=[1-9]\d*['"]/.test(source));
assert(style.includes('kx-photo-preview:not([hidden])')&&style.includes('max-width:360px'));
for(const row of rows){
 const html=read(row.slug+'/index.html');
 for(const id of ['dress','save','prints','saveDirect','exportImg'])assert(html.includes('id="'+id+'"'),row.slug+' missing '+id);
 assert(html.includes('try{a.click()}catch(_){}'),row.slug+' no automatic PNG-link hook');
 assert(html.includes('assets/enhance.js'),row.slug+' missing shared save controls');
 for(const mode of ['wear','flat','turn'])assert(fs.existsSync(path.join(root,'assets/exhibition',row.slug,mode+'.webp')),row.slug+' missing '+mode);
 const ref=record.find(r=>r.slug===row.slug);assert(ref);
 if(ref.method==='reviewed-alpha'){assert(/^assets\/(collection-cutouts-hq|thumbnail-cutouts)\/[a-z0-9-]+\.webp$/.test(ref.sourceAlpha));assert(fs.existsSync(path.join(root,ref.sourceAlpha)))}
 else assert.equal(ref.qualityReview,'pending-prop');
}
console.log('Photo save: shared UI and native PNG-file share on all '+rows.length+' costumes; '+record.filter(x=>x.method==='reviewed-alpha').length+' verified front alpha sources; preserved originals otherwise.');
