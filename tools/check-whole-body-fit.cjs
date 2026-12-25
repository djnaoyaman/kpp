'use strict';
// PON's canonical naked limbs alone do not prove its visible mannequin silhouette.
// The baseline explicitly marks older renderers as unreviewed, rather than claiming a pass.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=process.env.KPP_REPO||path.resolve(__dirname,'..'),audit=JSON.parse(fs.readFileSync(path.join(root,'tools/whole-body-fit-audit.json'))),shoulders=JSON.parse(fs.readFileSync(path.join(root,'tools/shoulder-fit-audit.json')));
const code=slug=>{const h=fs.readFileSync(path.join(root,slug,'index.html'),'utf8');return [...h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(x=>x[1]).find(x=>x.includes('function makeCostume(lite)')&&x.includes('function paint('));};
const hash=s=>crypto.createHash('sha256').update(s.split('function run(){')[0].trim()).digest('hex');
const mesh=(slug,lite)=>vm.runInNewContext(code(slug).split('function run(){')[0]+'return {makeCostume};})()',{}, {timeout:30000}).makeCostume(lite);
const bound=(m,parts)=>{let b=[Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity];for(const g of m.groups.filter(x=>parts.includes(x.part)))for(let i=g.offset;i<g.last;i++)for(let j=0;j<3;j++){const v=m.v[i*9+j];b[j*2]=Math.min(b[j*2],v);b[j*2+1]=Math.max(b[j*2+1],v);}assert(b.every(Number.isFinite),'absent measured garment parts '+parts);return b;};
assert.equal(hash(code('ponponpon')),audit.referenceRendererSHA256,'PON canonical reference renderer changed');
const requested=process.argv[2]==='--slug'?process.argv[3]:null;
const rows=requested?audit.items.filter(r=>r.slug===requested):audit.items;
assert(rows.length,'no whole-body fit review');
for(const row of rows){
 const shoulder=shoulders.items.find(x=>x.slug===row.slug);assert(shoulder&&shoulder.rendererSHA256===row.rendererSHA256&&shoulder.reviewers.length===3&&shoulder.reviewers.every(x=>x.status==='pass'),'body fit review must match three independent exact reviews');
 assert.equal(hash(code(row.slug)),row.rendererSHA256);assert.deepEqual(row.angles,[0,32,90,180,270]);assert(row.nativeComparison&&row.sameScaleComparison&&row.wearReference&&row.realSource&&row.fitReason&&row.landmarks?.length>=3);
 if(row.measures)for(const lite of [false,true]){const m=mesh(row.slug,lite),p=mesh('ponponpon',lite); for(const t of row.measures){const a=bound(m,t.parts),b=bound(p,t.refParts);let value;if(t.measure==='widthRatio')value=(a[1]-a[0])/(b[1]-b[0]);else if(t.measure==='hemDelta')value=a[3]-b[3];else if(t.measure==='waistDelta')value=a[2]-b[2];else throw Error('unknown fit measure');assert(value>=t.min&&value<=t.max,row.slug+' '+t.measure+' '+value+' outside source-verified range');console.log(row.slug,lite?'lite':'full',t.measure,value.toFixed(3));}}
}
console.log('whole-body fit evidence checks:',rows.length,'reviewed; remaining legacy renderers:',Object.keys(audit.legacyUnreviewedRendererSHA256).length,'(unreviewed, not evidence of a pass)');
