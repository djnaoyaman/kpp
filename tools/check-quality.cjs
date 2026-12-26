'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const wornMaster=JSON.parse(read('tools/mannequin-standard.json')).wornDisplay;assert.equal(wornMaster.bodyMaster,'assets/exhibition/ponponpon/wear.webp','PONPONPON must remain the wearable body master');assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,wornMaster.bodyMaster))).digest('hex'),wornMaster.sha256,'PONPONPON wearable master changed');
const wornReviewed=JSON.parse(read('tools/collection-cutout-manifest.json')).items.filter(x=>x.wornBodyProvenance?.status==='visual-alignment-verified');for(const x of wornReviewed){const p=x.wornBodyProvenance;assert.equal(p.bodyMaster,wornMaster.bodyMaster);assert.equal(p.bodyMasterSHA256,wornMaster.sha256);for(const [field,digest] of [['garmentOnlyReference','garmentOnlySHA256'],['turnBodyMaster','turnBodyMasterSHA256']])assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,p[field]))).digest('hex'),p[digest],x.slug+' reference digest');assert.equal(p.garmentOnlyReference,'assets/exhibition/'+x.slug+'/flat.webp');assert.equal(p.turnBodyMaster,'assets/exhibition/ponponpon/turn.webp');assert(p.initialTransferTask&&p.turnTask&&p.review);if(p.turnPanelOrder){assert.deepEqual(p.turnPanelOrder,['sideA-profile-inward','back','sideB-profile-inward']);assert(p.turnReview);assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'assets/exhibition',x.slug,'turn.webp'))).digest('hex'),p.turnSHA256,x.slug+' turn visual-review digest');}}
// Three independent 3D reviews are required for each addition after the shoulder-audit rollout.
const shoulderAudit=JSON.parse(read('tools/shoulder-fit-audit.json')),legacyShoulders=new Set(shoulderAudit.legacyUnreviewedSlugs),shoulderItems=new Map(shoulderAudit.items.map(x=>[x.slug,x]));
const bodyFitAudit=JSON.parse(read('tools/whole-body-fit-audit.json')),bodyFitItems=new Map(bodyFitAudit.items.map(x=>[x.slug,x]));
const collection=JSON.parse(read('assets/exhibition/manifest.json'));
assert.equal(bodyFitItems.size+Object.keys(bodyFitAudit.legacyUnreviewedRendererSHA256).length,collection.length,'whole-body fit ledger coverage');
for(const item of collection){
 const row=shoulderItems.get(item.slug);if(!row)assert(legacyShoulders.has(item.slug),item.slug+' missing shoulder-fit audit');
 const src=[...read(item.slug+'/index.html').matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(x=>x[1]).find(x=>x.includes('function makeCostume(lite)')&&x.includes('function paint('));
 assert(src,item.slug+' missing 3D renderer');const fingerprint=require('node:crypto').createHash('sha256').update(src.split('function run(){')[0].trim()).digest('hex');const bodyFit=bodyFitItems.get(item.slug);if(bodyFit){assert.equal(fingerprint,bodyFit.rendererSHA256,item.slug+' full-body fit changed since review');assert(row&&row.rendererSHA256===fingerprint&&bodyFit.nativeComparison&&bodyFit.sameScaleComparison&&bodyFit.wearReference&&bodyFit.realSource&&bodyFit.landmarks?.length>=3&&bodyFit.shoulderHeightEvidence?.length>20&&(['crestDelta','cuffDelta','necklineDelta','nativeCrestDelta'].every(k=>bodyFit.measures?.some(t=>t.measure===k))||bodyFit.shoulderHeightException?.length>30),item.slug+' whole-body fit / visible shoulder height evidence incomplete');assert(!bodyFitAudit.legacyUnreviewedRendererSHA256[item.slug],item.slug+' duplicated fit status');}else{assert.equal(fingerprint,bodyFitAudit.legacyUnreviewedRendererSHA256[item.slug],item.slug+' whole-body fit review required for new or changed renderer');}if(!row){assert.equal(fingerprint,shoulderAudit.legacyRendererSHA256[item.slug],item.slug+' unreviewed change to legacy 3D; independent review required');continue;}assert.equal(fingerprint,row.rendererSHA256,item.slug+' unreviewed 3D change');
 assert(row.reviewers.length===3&&new Set(row.reviewers.map(x=>x.role)).size===3&&row.reviewers.every(x=>x.status==='pass'),item.slug+' must pass three independent 3D reviews');
 assert.deepEqual(row.angles,[0,32,90,180,270]);assert(row.wearComparison&&row.source&&row.visualEvidence,item.slug+' missing 3D visual review record');
 if(shoulderAudit.proofExemptRendererSHA256?.[item.slug]!==fingerprint){
  assert.equal(new Set(row.reviewers.map(x=>x.reviewOutput)).size,3,item.slug+' needs three separate review outputs');
  for(const review of row.reviewers){
   assert(/^tools\/shoulder-reviews\/[a-zA-Z0-9_-]+\.md$/.test(review.reviewOutput||''),item.slug+' missing review output');
   const report=read(review.reviewOutput);assert.equal(require('node:crypto').createHash('sha256').update(report).digest('hex'),review.reviewSHA256,item.slug+' review output hash');
   assert(report.includes(review.role)&&report.split('\n').some(l=>l.includes(item.slug)&&l.includes(fingerprint)&&l.includes('PASS')),item.slug+' review verdict not tied to renderer');
  }
 }

}
const walk=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(path.join(p,d.name)):[path.join(p,d.name)]);
const htmls=walk(root).filter(x=>x.endsWith('.html'));let looks=0,videos=0,images=0,art=0;const lookSlugs=[];
const sitemap=read('sitemap.xml'),dict=JSON.parse(read('assets/readings.js').replace(/^window.KPP_READINGS=/,'').replace(/;\s*$/,''));
assert(Object.keys(dict).length>1000,'ruby dictionary incomplete');assert(read('assets/enhance.js').includes("AudioContext"));assert(read('assets/film22.js').includes('onAutoplayBlocked'));assert(read('assets/film22.js').includes('player.unMute()'));
for(const file of htmls){const s=fs.readFileSync(file,'utf8'),name=path.relative(root,file);
 const need=(x,label)=>assert(x,name+' '+label);
 // Catalog links must not freeze an old collection count; both languages stay useful without JS.
 need(!/<a\b[^>]*href="\/kpp\/#indexPane"[^>]*>全\d+着を探す<\/a>|<a\b[^>]*href="\/kpp\/en\/#indexPane"[^>]*>All \d+ looks<\/a>/.test(s),'stale catalog navigation label');
 need(/<title>[^<]+<\/title>/.test(s),'title');need(/name="description" content="[^"]+"/.test(s),'description');
 for(const k of ['og:title','og:description','og:image','og:image:alt','og:image:width','og:image:height','twitter:card','twitter:image','twitter:image:alt'])need(new RegExp('(?:property|name)="'+k+'" content="[^"]+"').test(s),k);
 need(/rel="canonical"/.test(s),'canonical');need(/rel="apple-touch-icon"/.test(s),'touch icon');need(/rel="icon"/.test(s),'favicon');need(/assets\/readings\.js\?v=3[12345]/.test(s),'readings');need(/assets\/enhance\.js\?v=3[2345]/.test(s),'enhance');
 if(s.includes('id="lookEnglish"')){looks++;const parts=name.split(path.sep);need(parts.length===2&&parts[1]==='index.html'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(parts[0]),'costume page path');lookSlugs.push(parts[0]);need(s.includes('きゃりーぱみゅぱみゅ「'),'artist in title');need(/class="costume-photo"><img src="https:\/\/djnaoyaman.github.io\/kpp\/[^"]+" alt="きゃりーぱみゅぱみゅ/.test(s),'research image');const pic=s.match(/class="costume-photo"><img src="([^"]+)"/)[1];need(sitemap.includes('<image:loc>'+pic+'</image:loc>'),'image sitemap');images++;
  need(/class="songMark"[\s\S]*?<img[^>]+width="\d+" height="\d+"/.test(s),'title art dimensions');art++;need(s.includes('"@type":"ImageObject"'),'image schema')}
 if(/id="movie"/.test(s)&&/<iframe/.test(s)){videos++;need(/film22\.js\?v=32/.test(s),'audio player');need(/id="filmSound"/.test(s),'gesture fallback')}
}
// New costumes must pass the same gates without a manual frozen-count edit.
function checkLookCoverage(collection, lookSlugs, looks, images, art){
 const expected=collection.map(r=>r.slug);
 assert(expected.length>=95,'existing costume collection unexpectedly shrank');
 assert(expected.every(s=>typeof s==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)),'invalid manifest slug');
 assert.equal(new Set(expected).size,expected.length,'duplicate manifest slug');
 assert.equal(new Set(lookSlugs).size,lookSlugs.length,'duplicate costume page slug');
 assert.deepEqual([...lookSlugs].sort(),[...expected].sort(),'costume pages must exactly match manifest');
 for(const [label,n] of [['looks',looks],['images',images],['title art',art]])assert.equal(n,expected.length,label+' coverage');
}
checkLookCoverage(collection,lookSlugs,looks,images,art);console.log({pages:htmls.length,looks,images,art,videos,readings:Object.keys(dict).length});

