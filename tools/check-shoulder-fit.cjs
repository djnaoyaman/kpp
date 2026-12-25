'use strict';
// Canonical seam geometry is necessary but never sufficient: the three named
// independent review roles and five projections are mandatory as recorded in the audit.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=process.env.KPP_REPO||path.resolve(__dirname,'..'), override=process.env.KPP_SHOULDER_CANDIDATES, report=process.env.KPP_SHOULDER_AUDIT||path.join(root,'tools','shoulder-fit-audit.json');
const history=JSON.parse(fs.readFileSync(report,'utf8')),selected=process.argv[2]==='--slug'?process.argv[3]:null,rows=selected?history.items.filter(x=>x.slug===selected):history.items;
assert(rows.length,'no shoulder fit review: plan and register independent checks before publication');
function getCode(slug,folder=root){const h=fs.readFileSync(path.join(folder,slug,'index.html'),'utf8'),src=[...h.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(x=>x.includes('function makeCostume(lite)')&&x.includes('function paint('));assert(src,slug);return src}
function model(src,mode){return vm.runInNewContext(src.split('function run(){')[0]+'return {makeCostume};})()',{}, {timeout:30000}).makeCostume(mode)}
function band(m,parts,sign,y){let xs=[],zs=[];const add=(x,z)=>{if(x*sign>0){xs.push(x*sign);zs.push(z)}};for(const g of m.groups.filter(g=>parts.includes(g.part)))for(let j=g.first;j<g.end;j+=3){const ids=[m.f[j]*9,m.f[j+1]*9,m.f[j+2]*9];for(let k=0;k<3;k++){let u=ids[k],v=ids[(k+1)%3],a=m.v[u+1],b=m.v[v+1];if(Math.abs(a-y)<1e-6)add(m.v[u],m.v[u+2]);if((a-y)*(b-y)<0){let t=(y-a)/(b-a);add(m.v[u]+t*(m.v[v]-m.v[u]),m.v[u+2]+t*(m.v[v+2]-m.v[u+2]))}}}assert(xs.length,'empty sleeve/arm cross-section');return {minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs),n:xs.length};}
function rootConnection(m,parts,sign){let n=0;for(const g of m.groups.filter(g=>parts.includes(g.part)))for(let i=g.offset;i<g.last;i++){let [x,y,z]=m.v.slice(i*9,i*9+3);x*=sign;if(y>=-35.7&&y<=-29&&x>=10.5&&x<=17.6&&Math.abs(z)<=6.1)n++;}return n}
function bodyPositions(m,part,ref,legOverlay){let gs=m.groups.filter(g=>g.part===part);if(part==='leg'&&legOverlay)gs=gs.filter(g=>g.material===0xfff3df&&g.shine===.1);if(ref&&part==='hand')gs=gs.filter(g=>g.material===0xfffbfd&&[.13,.12,.09].includes(g.shine));let a=[];for(const g of gs)for(let i=g.offset;i<g.last;i++)a.push(...m.v.slice(i*9,i*9+3));return a}
const P=getCode('ponponpon');
for(const row of rows){
 const src=getCode(row.slug,override||root),start=src.indexOf('function makeCostume(lite)'),end=src.indexOf('function paint(',start),hash=crypto.createHash('sha256').update(src.split('function run(){')[0].trim()).digest('hex');
 // The code fingerprint covers all model geometry and render/slider behavior, not just body dimensions.
 assert.equal(hash,row.rendererSHA256,row.slug+' 3D code changed since review');
 assert(row.reviewers?.length===3&&new Set(row.reviewers.map(x=>x.role)).size===3&&row.reviewers.every(x=>x.status==='pass'),row.slug+' independent review incomplete');
 assert.deepEqual(row.angles,[0,32,90,180,270]);assert(row.wearComparison&&row.source&&row.visualEvidence, row.slug+' missing visual evidence');
 for(const lite of [false,true]){
  const m=model(src,lite),p=model(P,lite);
  assert(m.v.every(Number.isFinite)&&m.f.every(v=>v<m.v.length/9),row.slug+' invalid mesh');
  for(const part of ['head','neck','arm','hand','leg']){
   if(row.legOverlay)assert(typeof row.legOverlay==='string'&&row.legOverlay.length>5,row.slug+' missing leg overlay evidence');
   const actual=bodyPositions(m,part,false,row.legOverlay),canonical=bodyPositions(p,part,true,row.legOverlay),pose=row.poseDegrees||0;
   assert(Number.isFinite(pose)&&pose>=0&&pose<=34,row.slug+' undocumented pose');
   if(!pose||!['arm','hand'].includes(part)){assert.deepEqual(actual,canonical,row.slug+' canonical '+part);continue;}
   assert(row.poseReason,row.slug+' pose requires garment clearance reason');
   assert.equal(actual.length,canonical.length,row.slug+' canonical '+part+' vertex count');
   // Existing accepted pose is a rigid rotation about the original shoulder pivot, not a changed body.
   const a=pose*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
   for(let i=0;i<canonical.length;i+=3){let x=canonical[i],y=canonical[i+1],z=canonical[i+2],sign=x<0?-1:1,dx=x-sign*17.153,dy=y+24.827;
    let exp=[sign*17.153+dx*cs+sign*dy*sn,-24.827+dy*cs-sign*dx*sn,z];
    for(let j=0;j<3;j++)assert(Math.abs(actual[i+j]-exp[j])<=1e-5,row.slug+' canonical rigid '+part);
   }
  }
  for(const sign of [-1,1]){
   let a=band(m,['arm'],sign,row.cuffY),s=band(m,row.sleeveParts,sign,row.cuffY);let offsetX=Math.abs((a.minX+a.maxX-s.minX-s.maxX)/2),offsetZ=Math.abs((a.minZ+a.maxZ-s.minZ-s.maxZ)/2);
   // Broad hanging sleeves and sculptural shoulder ornaments must not be shortened or narrowed to imitate a fitted cuff.
   // A documented loose opening must positively surround the arm with clearance on every side.
   assert(!row.openingType||['loose-drape','decorative-attachment'].includes(row.openingType),row.slug+' unknown opening type');
   if(row.openingType)assert(row.openingReason,row.slug+' a special opening/attachment needs a documented garment reason');
   if(row.openingType==='loose-drape'){
    const margins=[a.minX-s.minX,s.maxX-a.maxX,a.minZ-s.minZ,s.maxZ-a.maxZ];
    assert(margins.every(m=>m>=1.5),row.slug+' loose opening does not surround arm');
    assert(offsetX<=(s.maxX-s.minX)*.25&&offsetZ<=(s.maxZ-s.minZ)*.25,row.slug+' displaced loose opening');
   }else{
    assert(offsetX<=1.5&&offsetZ<=1.7,row.slug+' cuff/attachment centre mismatch '+offsetX+' '+offsetZ);
    assert(s.minX<=a.minX+.75&&s.maxX>=a.maxX-.75&&s.minZ<=a.minZ+.75&&s.maxZ>=a.maxZ-.75,row.slug+' arm outside sleeve/attachment band');
   }
   assert(rootConnection(m,row.rootParts||row.sleeveParts,sign)>8,row.slug+' missing shoulder attachment samples');
   console.log(row.slug,lite?'lite':'full',sign,'cuff center error',offsetX.toFixed(2),offsetZ.toFixed(2),'root samples',rootConnection(m,row.rootParts||row.sleeveParts,sign));
  }
 }
}
console.log('shoulder fit gates passed:',rows.length,'(recorded three reviews; visual checking remains mandatory)');
