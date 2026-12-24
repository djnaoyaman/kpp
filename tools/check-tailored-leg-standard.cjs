'use strict';
const path=require('node:path'),{execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const slugs=['kimi-ga-iine-kuretara','kamaitachi','focus-focus'];
const rows=execFileSync(process.execPath,[path.join(root,'tools/check-body-base.cjs'),root,'--json','--assert','--slugs='+slugs.join(',')],{encoding:'utf8',maxBuffer:4*1024*1024}).trim().split('\n').map(JSON.parse);
assert.deepEqual(new Set(rows.map(x=>x.slug)),new Set(slugs));for(const r of rows){assert.equal(r.leg.status,'exact-both',r.slug+' leg coordinates not exact');console.log(r.slug,'PONPONPON leg coordinates full/lite exact');}
assert.equal(rows.find(r=>r.slug==='kimi-ga-iine-kuretara').arm.status,'posed-dimensions-match');
