'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname,'..');
const check = process.argv.includes('--check');
function visit(dir) {
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
    if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.isSymbolicLink()) return [];
    const file = path.join(dir,entry.name);
    return entry.isDirectory() ? visit(file) : /\.html?$/i.test(entry.name) ? [file] : [];
  });
}
const site = 'https://djnaoyaman.github.io';
const sitemap = fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => {
  const u = new URL(m[1]);
  assert.equal(u.origin,site);
  assert.match(u.pathname,/^\/kpp\/(?:[a-z0-9-]+\/)*$/);
  assert(!u.search && !u.hash);
  return u.pathname;
});
const expected = new Set(routes);
assert(expected.size > 0 && expected.size === routes.length,'サイトマップの公開URLを確認');
const template = fs.readFileSync(path.join(root,'tools/mina-measure.in.js'),'utf8');
assert(template.includes('/* PUBLIC_PATHS */[]'));
const changes = [];
function stage(file,before,after) {
  if (before !== after) changes.push({file,after});
}
const output = path.join(root,'assets/mina-measure.js');
stage(output,fs.existsSync(output)?fs.readFileSync(output,'utf8'):'',template.replace('/* PUBLIC_PATHS */[]',JSON.stringify(routes)));
const marker = '<!-- KPP:MINA analytics -->';
const slot = '<div data-mina-consent></div>';
const block = marker+'\n<link rel="stylesheet" href="/kpp/assets/mina-consent.css"><script defer src="/kpp/assets/mina-measure.js"></script>\n<!-- /KPP:MINA analytics -->';
const seen = new Set();
for (const file of visit(root)) {
  const rel = path.relative(root,file).split(path.sep).join('/');
  const before = fs.readFileSync(file,'utf8');
  if (/^google[a-f0-9]+\.html$/.test(rel) && before.trim() === 'google-site-verification: '+rel) continue;
  const canonical = '/kpp/'+rel.split('/').map(encodeURIComponent).join('/').replace(/(^|\/)index\.html$/,'$1');
  const clean = before.replace(/\n?<!-- KPP:Google Tag Manager -->[\s\S]*?<!-- \/KPP:Google Tag Manager -->\n?/g,'')
    .replace(/\n?<!-- KPP:MINA analytics -->[\s\S]*?<!-- \/KPP:MINA analytics -->\n?/g,'')
    .replaceAll(slot,'');
  assert(!/googletagmanager\.com\/(?:gtm\.js|gtag\/js)|\bgtag\s*\(|GTM-[A-Z0-9]+|KPP:Google Tag Manager/i.test(clean),rel+' のタグ重複を確認');
  if (!expected.has(canonical)) {
    stage(file,before,clean);
    continue;
  }
  assert(clean.includes('href="'+site+canonical+'"'),rel+' の正規URLを確認');
  assert(!/<meta\b[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(clean),rel+' は検索対象外');
  assert.equal(clean.split('</footer>').length,2,rel+' のフッターを確認');
  const anchor = clean.match(/<head\b[^>]*>\s*(?:<meta\b[^>]*charset\s*=[^>]*>)?/i);
  assert(anchor,rel+' の head を確認');
  const after = clean.replace(anchor[0],()=>anchor[0]+'\n'+block+'\n').replace('</footer>',slot+'</footer>');
  stage(file,before,after);
  seen.add(canonical);
}
assert.deepEqual(seen,expected,'計測対象と公開サイトマップの一致');
if (check && changes.length) throw Error('更新が必要なファイル '+changes.map(c=>path.relative(root,c.file)).join(', '));
if (!check) for (const item of changes) fs.writeFileSync(item.file,item.after);
console.log('KPP 公開対象',seen.size,'更新',changes.length);
