'use strict';
// Only approved transparent worn-display masters are accepted. No RGB/background heuristics.
const fs=require('fs'), path=require('path'), crypto=require('crypto'), sharp=require('sharp');
const args=process.argv.slice(2), slugs=[]; let root=path.resolve(__dirname,'..'), all=false, alpha=null, task=null;
while(args.length){const a=args.shift(); if(a==='--root')root=path.resolve(args.shift());else if(a==='--slug')slugs.push(args.shift());else if(a==='--all')all=true;else if(a==='--alpha')alpha=args.shift();else if(a==='--alpha-task')task=args.shift();else throw Error('unknown argument '+a)}
if(all===!!slugs.length || (alpha&&(!task||slugs.length!==1)))throw Error('select --all or --slug; new reviewed alpha requires --alpha and --alpha-task');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p))), hash=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const manifest=read('assets/exhibition/manifest.json'), spec=read('tools/thumbnail-standard.json'), records=new Map(spec.items.map(r=>[r.slug,r]));
const gallery=read('tools/collection-cutout-manifest.json');
const rows=manifest.filter(r=>all||slugs.includes(r.slug));if(!all&&rows.length!==new Set(slugs).size)throw Error('unknown slug');
(async()=>{for(const row of rows){
 const slug=row.slug,old=records.get(slug),wear='assets/exhibition/'+slug+'/wear.webp',wearSHA256=hash(wear),g=gallery.items.find(x=>x.slug===slug&&x.qualityReview==='2k-reviewed'&&x.alphaSourceSHA256===wearSHA256);
 if(old?.qualityReview==='pending-prop'&&!alpha&&!g){if(all){console.log('HOLD',slug);continue}throw Error(slug+' needs reviewed alpha retaining all props')}
 const input=alpha||g?.transparent||old?.sourceAlpha, alphaTask=task||g?.alphaTask||old?.alphaTask;
 if(!input||!alphaTask||(!alpha&&!g&&old.wearSHA256!==wearSHA256))throw Error(slug+' requires reviewed alpha for current wear image');
 const abs=path.resolve(root,input);if(!abs.startsWith(root+path.sep))throw Error('alpha must be in repository');
 const alphaSHA256=hash(input);if(!alpha&&alphaSHA256!==(g?.transparentSHA256||old.alphaSHA256))throw Error('alpha digest mismatch');
 const meta=await sharp(abs).metadata();if(!meta.hasAlpha)throw Error('alpha channel missing');
 const {data,info}=await sharp(abs).ensureAlpha().raw().toBuffer({resolveWithObject:true}),{width:w,height:h,channels}=info;
 let l=w,t=h,r=-1,b=-1,clear=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=data[(y*w+x)*channels+3];if(a<=12)clear++;else{l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}}
 if(r<l||b<t||clear<w*h*.15)throw Error('invalid alpha '+slug);
 const box={left:Math.max(l-2,0),top:Math.max(t-2,0),width:Math.min(r+3,w)-Math.max(l-2,0),height:Math.min(b+3,h)-Math.max(t-2,0)};
 const scale=Math.min(444/box.width,440/box.height),sw=Math.floor(box.width*scale),sh=Math.floor(box.height*scale),left=Math.round((480-sw)/2),top=Math.round((480-sh)/2);
 const subject=await sharp(abs).extract(box).resize(sw,sh,{fit:'fill',kernel:'lanczos3'}).png().toBuffer(),dest=row.source.replace(/^\/kpp\//,'');
 const bytes=await sharp({create:{width:480,height:480,channels:3,background:'#EEA8B9'}}).composite([{input:subject,left,top}]).webp({lossless:true,effort:4}).toBuffer();fs.writeFileSync(path.join(root,dest),bytes);
 const thumbnailSHA256=hash(dest);records.set(slug,{...old,slug,path:dest,source:[w,h],trim:[0,0,0,0],box:[box.left,box.top,box.left+box.width,box.top+box.height],flag:'reviewed-alpha',method:'reviewed-alpha',qualityReview:'thumbnail-reviewed',scale,subject:[sw,sh],placement:[left,top],wear,wearSHA256,thumbnailSHA256,sourceAlpha:input,alphaSHA256,alphaTask});
 for(const x of gallery.items)if(x.source===dest)x.sourceSHA256=thumbnailSHA256;
 console.log('PASS',slug);
 }spec.items=manifest.map(r=>records.get(r.slug)).filter(Boolean);fs.writeFileSync(path.join(root,'tools/thumbnail-standard.json'),JSON.stringify(spec,null,2)+'\n');fs.writeFileSync(path.join(root,'tools/collection-cutout-manifest.json'),JSON.stringify(gallery,null,2)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1});
