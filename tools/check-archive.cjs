const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert')
const root=process.argv[2]||'.',get=file=>fs.readFileSync(path.join(root,file),'utf8')
const scan=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(f=>f.name.startsWith('.')||f.name==='node_modules'?[]:f.isDirectory()?scan(path.join(d,f.name)):[path.relative(root,path.join(d,f.name)).replaceAll('\\','/')])
const files=scan(root)
const known=new Set([...files,...(process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8')):[])])
let out=[],nLinks=0,js=0,json=0,nLook=0,focus=0,filesByName={}
const docs=files.filter(f=>f.endsWith('.html'))
for(const f of docs){
 let h=get(f)
 const key=f.replace(/index\.html$/,'')
 const url='https://djnaoyaman.github.io/kpp/'+key
 if(!h.includes('<link rel="canonical" href="'+url+'"')&&!h.includes('href="'+url+'" rel="canonical"'))out.push('canonical '+f)
 if((h.match(/src="\/kpp\/assets\/mina-measure.js"/g)||[]).length!==1 ||
    (h.match(/data-mina-consent/g)||[]).length!==1 ||
    /googletagmanager\.com|GTM-N5K5HVPC|G-Y4716BD9BE|\bgtag\s*\(/i.test(h))out.push('tag '+f)
 for(const [,attrs,code] of h.matchAll(/<script\b([^>]*?)>([\s\S]*?)<\/script>/g)){
  if(/json/.test(attrs)) {JSON.parse(code);json++}
  else if(!attrs.includes('src=')){new vm.Script(code,{filename:f});js++}
 }
 h=h.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'')
 if(/oto-art\d+|既掲載\d+|(?:51|53)の(会見|ステージ)|試作|修正予定|確認待ち/.test(h))out.push('editorial '+f)
 if(h.includes('id="ppp-study"')){
  nLook++
  const buttons=(h.match(/ data-show="/g)||[]).length;focus+=buttons
  if(buttons<3||!h.includes('id="lookLang"')||!h.includes('id="moreLooks"')||!h.includes('id="noteBack"'))out.push('required components '+f)
 }
 const ids=[...h.matchAll(/\sid="([^"]+)"/g)].map(a=>a[1])
 if(new Set(ids).size!==ids.length)out.push('duplicate id '+f+' '+ids.filter((x,i)=>ids.indexOf(x)<i))
 filesByName[f]=new Set(ids)
}
for(const f of docs){
 const h=get(f).replace(/<script(.*?)>[\s\S]*?<\/script>/g,'<script$1>')
 const url='https://djnaoyaman.github.io/kpp/'+f
 for(const [,p] of h.matchAll(/(?:\b(?:href|src|poster)="|url\(['"]?)([^"'() <>]+?)["')]/g)){
  if(p.startsWith('data:'))continue
  let u;try{u=new URL(p.replaceAll('&amp;','&'),url)}catch{out.push('bad url '+p);continue}
  if(u.origin!=='https://djnaoyaman.github.io'||!u.pathname.startsWith('/kpp/'))continue
  let dest=decodeURIComponent(u.pathname.slice(5));if(dest===''||dest.endsWith('/'))dest+='index.html'
  nLinks++
  if(!known.has(dest))out.push('missing '+dest+' from '+f)
  else if(u.hash&&filesByName[dest]&&!filesByName[dest].has(decodeURIComponent(u.hash.slice(1))))out.push('anchor '+dest+u.hash+' from '+f)
 }
}
for(let f of files.filter(p=>p.endsWith('.js')))new vm.Script(get(f),{filename:f})
const sm=Array.from(get('sitemap.xml').matchAll(/<loc>https:\/\/djnaoyaman.github.io\/kpp\/(.*?)<\/loc>/g),m=>m[1]+'index.html')
if(sm.length!==docs.length||docs.some(d=>!sm.includes(d)))out.push('sitemap mismatch')
for(let f of ['index.html','en/index.html']){
 let cards=[...get(f).matchAll(/<li data-group="([^"]+)" data-source="([^"]*)" data-year="[^"]*" data-name="([^"]+)"[^>]*><a href="([^"]*)"/g)]
 assert.equal(cards.length,nLook)
 assert.equal(new Set(cards.map(c=>c[4])).size,nLook)
 for(let [q,n] of [['音ノ国',7],['武道館',5],['ファミリーパーティー',3],['コーチェラ',1],['Oto no Kuni',7],['Family Party',3],['ロンドン',1],['紅白',1],['アイスの実',2]]){
  let found=cards.filter(c=>c[3].toLowerCase().includes(q.toLowerCase()))
  if(found.length!==n)out.push([f,q,found.map(r=>r[4])])
 }
 for(let [type,n] of [['single',32],['extra',63],['media',11]])if(cards.filter(c=>c[1]===type||c[2]===type).length!==n)out.push('Filter '+type+' '+f)
}
console.log({pages:docs.length,nLinks,nLook,focus,js,json,errors:out.length})
if(out.length){console.log(out.slice(0,15));process.exitCode=1}
