
'use strict';
// node tools/analytics.cjs [--check]  — 対象はこのリポジトリの一般公開HTML
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),check=process.argv.includes('--check');
const visit=(dir)=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
 if(entry.name.startsWith('.')||entry.name==='node_modules'||entry.isSymbolicLink())return [];
 const f=path.join(dir,entry.name);
 return entry.isDirectory()?visit(f):/\.html?$/i.test(entry.name)?[f]:[];
});
function installKppTag(expectedPath) {
  'use strict';
  if (location.origin !== 'https://djnaoyaman.github.io' ||
      location.pathname.replace(/\/index\.html$/, '/') !== expectedPath) return;
  const params = new URLSearchParams(location.search);
  const mark = params.get('mina_internal') === '1';
  const unmark = params.get('mina_internal') === '0';
  try {
    if (mark || unmark) {
      if (mark) localStorage.setItem('mina.kpp.internal', '1');
      else localStorage.removeItem('mina.kpp.internal');
      document.cookie = 'kpp_internal=' + (mark ? '1' : '') + '; Path=/kpp/; Max-Age=' + (mark ? '34560000' : '0') + '; Secure; SameSite=Lax';
      params.delete('mina_internal');
      const query = params.toString();
      history.replaceState(history.state, '', location.pathname + (query ? '?' + query : '') + location.hash);
      return;
    }
    if (localStorage.getItem('mina.kpp.internal') === '1' ||
        localStorage.getItem('mina_internal') === '1' ||
        localStorage.getItem('mina_analytics_disabled') === '1' ||
        localStorage.getItem('analytics_consent') === 'denied' ||
        /(?:^|;\s*)(?:(?:kpp_internal|mina_internal|mina_analytics_disabled)=1|analytics_consent=denied)(?:;|$)/.test(document.cookie)) return;
  } catch (_) { return; }
  if (navigator.webdriver || /CodexBrowser|HeadlessChrome/i.test(navigator.userAgent) ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1' ||
      params.has('preview') || params.has('gtm_debug') || params.has('mina_preview') ||
      window['ga-disable-G-PT03XG7KQR'] || window.__kppTagStarted || window.gtag ||
      document.querySelector('script[src*="googletagmanager.com/gtm.js"],script[src*="googletagmanager.com/gtag/js"]')) return;
  if (window.dataLayer && !Array.isArray(window.dataLayer)) return;
  window.__kppTagStarted = true;
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  window.gtag = gtag;
  const context = {
    site_id: 'kpp',
    content_group: expectedPath.startsWith('/kpp/features/') ? 'feature' : ['/kpp/','/kpp/collection/','/kpp/en/'].includes(expectedPath) ? 'index' : 'costume',
    page_location: location.origin + expectedPath,
    page_referrer: ''
  };
  try { if (document.referrer) context.page_referrer = new URL(document.referrer).origin + '/'; } catch (_) {}
  window.dataLayer.push(context);
  gtag('set', context);
  gtag('js', new Date());
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-N5K5HVPC';
  document.head.appendChild(script);
}
const begin='<!-- KPP:Google Tag Manager -->',end='<!-- /KPP:Google Tag Manager -->';
const changes=[];
let total=0;
for(const file of visit(root)){
 const rel=path.relative(root,file).split(path.sep).join('/');
 const html=fs.readFileSync(file,'utf8');
 if(/^google[a-f0-9]+\.html$/.test(rel)&&html.trim()==='google-site-verification: '+rel)continue;
 const clean=html.replace(/\n?<!-- KPP:Google Tag Manager -->[\s\S]*?<!-- \/KPP:Google Tag Manager -->\n?/g,'');
 if(/googletagmanager\.com\/(?:gtm\.js|gtag\/js)|\bgtag\s*\(|GTM-[A-Z0-9]+|KPP:Google Tag Manager/i.test(clean))throw Error('別のタグまたは閉じ忘れを確認してください '+rel);
 const anchor=clean.match(/<head\b[^>]*>\s*(?:<meta\b[^>]*charset\s*=[^>]*>)?/i);
 if(!anchor)throw Error('head がありません '+rel);
 const urlPath='/kpp/'+rel.split('/').map(encodeURIComponent).join('/').replace(/(^|\/)index\.html$/,'$1');
 const block=begin+'\n<script data-kpp-analytics>\n('+installKppTag.toString()+')('+JSON.stringify(urlPath)+');\n</script>\n'+end;
 const result=clean.replace(anchor[0],()=>anchor[0]+'\n'+block+'\n');
 if((result.match(/GTM-N5K5HVPC/g)||[]).length!==1)throw Error('タグの数が不正です '+rel);
 if(result!==html)changes.push([file,result]);
 total++;
}
if(!total)throw Error('No HTML pages');
if(check&&changes.length)throw Error('要更新 '+changes.map(([f])=>path.relative(root,f)).join(', '));
if(!check)for(const [file,result] of changes)fs.writeFileSync(file,result);
console.log('KPP HTML',total,'changed',changes.length);


