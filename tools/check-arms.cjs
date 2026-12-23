'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.argv[2]||path.resolve(__dirname,'..');
const read=s=>fs.readFileSync(path.join(root,s,'index.html'),'utf8');
const literal=s=>vm.runInNewContext('('+s+')',{}, {timeout:2000});
const array=(s,key)=>{let i=s.indexOf(key);if(i<0)throw Error(key);let a=s.indexOf('[',i),d=0;for(let j=a;j<s.length;j++){if(s[j]==='[')d++;else if(s[j]===']'&&--d===0)return literal(s.slice(a,j+1))}throw Error('unterminated array')};
const length=p=>p.slice(1).reduce((n,a,i)=>n+Math.hypot(...a.slice(0,3).map((x,j)=>x-p[i][j])),0);
const ratio=(a,b)=>Math.abs(a-b)/Math.max(a,b);
const pair=(slug,p,q,limit=.05)=>{let a=length(p),b=length(q);if(ratio(a,b)>limit)throw Error(slug+' left/right arm length '+a+' '+b);console.log(slug,a.toFixed(2),b.toFixed(2))};
for(const s of ['kuru-kuru-harajuku','genjitsu-tohi']){
 const [l,r]=array(read(s),'const arms=');
 pair(s,l,r,.02);pair(s+' upper',l.slice(0,4),r.slice(0,4));pair(s+' lower',l.slice(3),r.slice(3));
 for(let i=0;i<l.length;i++)for(let j=3;j<5;j++)if(ratio(l[i][j],r[i][j])>.01)throw Error(s+' radius mismatch');
}
{let [l,r]=literal(read('kimi-ga-iine-kuretara').match(/const sleeves=([\s\S]*?);\n/)[1]);pair('kimi-ga-iine-kuretara',l,r,.02);for(let i=0;i<l.length;i++)for(let j=3;j<5;j++)if(ratio(l[i][j],r[i][j])>.01)throw Error('sleeve radius mismatch')}
{let [l,r]=array(read('gum-gum-girl'),'const sleeves=');pair('gum-gum-girl',l.path,r.path,.02)}
{let m=read('best-dresser').match(/let profile=s===1\?(\[\[.*?\]\]):(\[\[.*?\]\])/);pair('best-dresser',literal(m[1]),literal(m[2]),.02)}
for(const [s,a,b] of [['fashion-monster','[[-18,-22','[[17.82,-23'],['shibuya-stage','[[-12,23','[[-12,-23']]){
 let rows=[...read(s).matchAll(/(?:forearm|shape)\((\[\[(?:-?\d|\.)(?:[^\n]+?)\]\])/g)].map(x=>x[1]);
 pair(s,literal(rows.find(x=>x.startsWith(a))),literal(rows.find(x=>x.startsWith(b))));
}
{let s=read('ninjari-steve-aoki-remix');if(!s.includes('{s:-1,wristX:32.65,wristY:13.22')||!s.includes('{s:1,wristX:32.65,wristY:13.22'))throw Error('wrist alignment')}
{let s=read('pang-pang-pang');if(!s.includes('const wrist=13.5, wx=34;'))throw Error('wrist alignment')}
// These 14 models now use the exact PONPONPON arm geometry, not a silhouette heuristic.
const canonicalSlugs=['candy-candy','easta','fashion-monster','furisodation','genten-kaihi','invader-invader','kimi-100','kimi-no-mikata','kira-kira-killer','mondai-girl','mottai-nightland','ninjari-ban-ban','ninjari-princess','tsukematsukeru'];
const bodyMesh=slug=>{const html=read(slug),src=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).find(x=>x.includes('function makeCostume(lite)')&&x.includes('function paint('));if(!src)throw Error(slug+' missing model');return vm.runInNewContext(src.split('function run(){')[0]+'return {makeCostume};})()',{}, {timeout:30000}).makeCostume(false);};
const armXYZ=m=>m.groups.filter(g=>g.part==='arm').flatMap(g=>Array.from({length:g.last-g.offset},(_,i)=>Array.from(m.v.slice((g.offset+i)*9,(g.offset+i)*9+3))).flat());
const ref=armXYZ(bodyMesh('ponponpon'));
for(const slug of canonicalSlugs){const xyz=armXYZ(bodyMesh(slug));if(xyz.length!==ref.length)throw Error(slug+' arm topology differs from PONPONPON');let d=0;for(let i=0;i<ref.length;i++)d=Math.max(d,Math.abs(xyz[i]-ref[i]));if(d!==0)throw Error(slug+' arm differs '+d);console.log(slug,'canonical arm XYZ values',xyz.length,'max deviation',d);}
for(const s of ['family-silver','harajuku-ambassador','mottai-curls','mottai-pajamas']){let h=read(s);if(!h.includes('map(shorten)')||!h.includes('map(handRow)')||!h.includes('const shorten='))throw Error(s+' arm shortening missing');}
if(!read('crazy-party-night').includes('KPP body proportions: shorten the exposed arm'))throw Error('crazy-party-night mannequin correction missing');
if(!read('kimi-ga-iine-kuretara').includes('const palmC=add(O,K,6.15)'))throw Error('sleeve-to-palm gap');
console.log('arm profile checks passed');
