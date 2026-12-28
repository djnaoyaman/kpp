'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),digest=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const rows=JSON.parse(read('assets/exhibition/manifest.json')),audit=JSON.parse(read('tools/title-art-provenance.json'));
assert.equal(audit.policyVersion,2);const map=new Map(audit.items.map(x=>[x.slug,x]));assert.equal(map.size,audit.items.length);
const gates=['workAndEdition','text','glyphs','colorAndDecor','proportions','desktopMobile','nonOfficial'];
const selected=process.argv[2]==='--slug'?process.argv[3]:null;
function titleAsset(slug){const html=read(slug+'/index.html');const mark=html.match(/<div\s+class="songMark"[^>]*>[\s\S]*?<img\b[^>]*src="([^"]+)"/);assert(mark,slug+' title image not found');return path.posix.normalize(path.posix.join(slug,mark[1].replace(/^\/kpp\//,'../'))).replace(/^\.\//,'')}
// The user's established exhibition palette is the existing patterned .world.
 // A title's genuine colours and integral details must remain in the artwork;
 // never recolor the entire section just to make a wordmark more contrasty.
 // Two original paper sections are intentional and remain unchanged.
function checkExhibitPalette(slug){
 const html=read(slug+'/index.html'),before=html.split('class="songMark"')[0];
 const sections=[...before.matchAll(/<section\s+id="([\w-]+)"[^>]*>/g)];
 if(!sections.length)return;
 const section=sections.at(-1),id=section[1],re=new RegExp('#ppp-study\\s+#'+id+'\\s*\\{([^{}]*)\\}','gi');
 const rules=[...html.matchAll(re)].map(m=>m[1]);
 const inline=section[0].match(/\bstyle="([^"]*)"/i);
 if(inline)rules.push(inline[1]);
 for(const rule of rules)for(const m of rule.matchAll(/(?:^|;)\s*background(?:-color|-image)?\s*:\s*([^;}]+)/gi)){
  const val=m[1].trim().replace(/\s*!important$/i,'').trim().toLowerCase();
  const legacyPaper=(slug==='easta'||slug==='maybe-baby')&&val==='var(--paper)';
  assert(legacyPaper||val==='transparent'||val==='none',slug+' full-exhibition background '+val+' breaks inherited KPP tone; keep the original .world presentation and inspect the exact title separately');
 }
}
function validate(row){checkExhibitPalette(row.slug);const x=map.get(row.slug);assert(x,row.slug+' missing provenance record');assert.equal(x.asset,titleAsset(row.slug),row.slug+' title path changed');assert.equal(x.artSHA256,digest(x.asset),row.slug+' title changed without a new audit');
 if(x.status==='approved-exact'||x.status==='approved-related'){
  assert(/^https:\/\//.test(x.sourcePage)&&/^https:\/\//.test(x.sourceImage));assert(/^[a-f0-9]{64}$/.test(x.referenceSHA256));for(const k of ['sourceOwner','edition','position','observed','comparison','reviewer','reviewedAt'])assert(x[k],row.slug+' missing '+k);
  assert(gates.every(k=>x.checks?.[k]===true),row.slug+' visual gate incomplete');
  if(x.status==='approved-related'){assert(x.relatedScope,row.slug+' missing related scope');assert(x.nonOfficialNotice,row.slug+' needs related source notice')}
 }else if(x.status==='archival-label'){
  assert(x.sourcePage&&x.nonOfficialNotice&&x.reason,row.slug+' archival fallback undocumented');
 }else assert(['revision-required','reference-unverified','source-insufficient'].includes(x.status),row.slug+' invalid status');
 if(selected&&x.slug===selected){assert(['approved-exact','approved-related','archival-label'].includes(x.status),selected+' evidence/reproduction still pending; do not publish as complete');console.log(selected,x.status)}
 return x.status
}
assert(!selected||rows.some(r=>r.slug===selected),'selected slug missing');
const counts={};for(const row of rows){const v=validate(row);counts[v]=(counts[v]||0)+1}
console.log('Title provenance:',rows.length,counts);
