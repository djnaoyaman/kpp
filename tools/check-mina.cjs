'use strict';
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const read=f=>readFileSync(join(__dirname, '../',f),'utf8');
const loader=read('assets/mina-measure.js');
const host='https://djnaoyaman.github.io',consent='mina:consent:kpp:v1';
function target(){return {listeners:{},addEventListener(e,fn){(this.listeners[e]??=[]).push(fn)},fire(e,arg={}){(this.listeners[e]||[]).forEach(fn=>fn(arg))},append(...xs){(this.elements??=[]).push(...xs)},setAttribute(k,v){this[k]=v},focus(){},textContent:''}}
function store(entries={}){return {entries,getItem(k){return this.entries[k]??null},setItem(k,v){this.entries[k]=v},removeItem(k){delete this.entries[k]}}}
function mock(path,config={}){
 const location=new URL(path,host);
 const panel=target(),tags=[],doc=Object.assign(target(),{cookie:'',prerendering:false,head:{appendChild(s){tags.push(s)}},querySelector(x){return x==='[data-mina-consent]'?panel:null},createElement(tag){return Object.assign(target(),{tag})}});
 const env=Object.assign(target(),{URL,URLSearchParams,location,document:doc,navigator:{},localStorage:store({[consent]:'granted'}),sessionStorage:store()},config);
 env.window=env.self=env.top=env;
 vm.createContext(env);
 function run(){vm.runInContext(loader,env);}
 run();run();
 const events=()=>JSON.parse(JSON.stringify((env.dataLayer||[]).filter(x=>x[0]==='event').map(x=>[x[1],x[2]])));
 return {env,doc,panel,events,tags}
}

const root='/kpp/';
const pages=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>new URL(x[1]).pathname);
assert.equal(pages.length,105);
assert.equal(new Set(pages).size,pages.length);
const ids=new Set();
for(const path of [...pages,root+'index.html']){
  const s=mock(path+'?tag=PRIVATE_VALUE#some-fragment');
  assert.equal(s.tags.length,1,path);
  assert.equal(s.tags[0].src,'https://www.googletagmanager.com/gtm.js?id=GTM-5C8NB8QH');
  assert.equal(s.tags[0].referrerPolicy,'no-referrer');
  s.env.fire('hashchange');s.env.fire('pageshow');
  assert.equal(s.events().length,1);
  const [name,p]=s.events()[0];
  assert.equal(name,'page_view');
  assert.equal(p.page_location,host+path.replace(/\/index\.html$/, '/'));
  assert.equal(p.site_id,'kpp');
  assert.equal(p.site_category,'art_design');
  assert.equal(p.send_to,'G-H8FLV1B8H1');
  assert.equal(s.env.dataLayer[0][2].ad_storage,'denied');
  assert.equal(s.env.dataLayer[1][1].send_page_view,false);
  assert(!JSON.stringify(s.events()).includes('PRIVATE_VALUE'));
  ids.add(p.content_id);
  const rel=path===root+'index.html'?'' : path.slice(root.length);
  const html=read(rel+'index.html');
  assert.equal((html.match(/data-mina-consent/g)||[]).length,1);
  assert.equal((html.match(/mina-measure\.js/g)||[]).length,1);
  assert(!/googletagmanager|google-analytics|gtag\(|GTM-N5K5HVPC/i.test(html));
}
assert.equal(ids.size,pages.length);
const blocked=[
  [root+'404.html'],[root+'missing/'],['/'],['/bpc-site/'],['https://staging.example.com'+root],
  [root+'?preview=1'],[root+'?gtm_debug=x'],[root+'?mina_no_track=1'],[root+'?mina_internal=1'],
  [root,{navigator:{webdriver:true}}],[root,{navigator:{globalPrivacyControl:true}}],
  [root,{navigator:{userAgent:'CodexBrowser'}}],[root,{navigator:{userAgent:'HeadlessChrome'}}],
  [root,{'ga-disable-G-H8FLV1B8H1':true}],[root,{'ga-disable-G-PT03XG7KQR':true}],
  [root,{localStorage:store()}],[root,{localStorage:store({[consent]:'denied'})}],
  [root,{localStorage:store({[consent]:'granted','mina:production':'1'})}],
  [root,{localStorage:store({[consent]:'granted','mina.kpp.internal':'1'})}],
  [root,{localStorage:store({[consent]:'granted',analytics_consent:'denied'})}],
  [root,{sessionStorage:store({mina_internal:'1'})}],
  [root,{sessionStorage:store({'mina:preview':'1'})}],
  [root,{sessionStorage:store({'mina:production':'1'})}],
  [root,{localStorage:store({[consent]:'granted','mina:preview':'true'})}],
  [root,{localStorage:{getItem(){throw Error('disabled')}}}]
];
for(const [path,extra] of blocked){
  const s=mock(path,extra);
  assert.equal(s.events().length,0,path);
  assert.equal(s.tags.length,0,path);
}
// Production markers persist after URL cleanup and when a later document inherits this storage.
for (const suffix of ['?PREVIEW=1','?gtm_preview=1','?via=test','#art-stars%3Ftest%3D1','#/collection?qa=1','#%70review?x=1','?preview=1#%broken']) {
  const ss=store();
  const fresh=mock(root+suffix,{sessionStorage:ss});
  assert.equal(fresh.tags.length,0,suffix);
  assert.equal(ss.getItem('mina:production'),'1',suffix);
  assert.equal(ss.getItem('mina:preview'),'1',suffix);
  fresh.env.location.search='';fresh.env.location.hash='';
  fresh.env.fire('popstate');
  assert.equal(fresh.tags.length,0,suffix);assert.equal(fresh.events().length,0,suffix);
  assert.equal(mock(root,{sessionStorage:ss}).tags.length,0,suffix);
}
for (const suffix of ['?tag=foo%26preview%3D1','#q=foo%26preview%3D1','#q=foo?preview=1','#/collection?q=foo%26preview%3D1']) {
  const ss=store(), normal=mock(root+suffix,{sessionStorage:ss});
  assert.equal(normal.tags.length,1,suffix);
  assert.equal(ss.getItem('mina:preview'),null,suffix);
  assert.equal(ss.getItem('mina:production'),null,suffix);
}
const globalStop=store({[consent]:'granted','mina:production':'1','mina.kpp.internal':'1'});
assert.equal(mock(root+'?mina_internal=0',{localStorage:globalStop}).tags.length,0);
assert.equal(globalStop.getItem('mina:production'),'1');
assert.equal(globalStop.getItem('mina.kpp.internal'),null);
assert.equal(mock(root,{localStorage:globalStop}).tags.length,0);
const s=mock(root,{localStorage:store()});
s.panel.elements[0].fire('click');
const buttons=s.panel.elements[1].elements.filter(x=>x.tag==='button');
buttons[0].fire('click');
assert.equal(s.events().length,1);
buttons[1].fire('click');
assert.equal(s.events().length,1);
assert(s.env['ga-disable-G-H8FLV1B8H1']);

const view=mock(root+'ponponpon/');
for(let i=0;i<20;i++) view.doc.fire('change',{isTrusted:true,target:{matches:x=>x==='#ppp-study #angle',value:'PRIVATE_VALUE'}});
assert.deepEqual(view.events().map(e=>e[0]),['page_view','art_interaction']);
assert(!JSON.stringify(view.events()).includes('PRIVATE_VALUE'));
assert.equal(mock(root+'?q=PRIVATE_VALUE').tags.length,0);
console.log('PASS',pages.length,'public routes,',blocked.length,'excluded cases, consent and withdrawal');
