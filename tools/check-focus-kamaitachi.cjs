'use strict';
const path=require('node:path'),{execFileSync}=require('node:child_process'),assert=require('node:assert/strict');const root=process.argv[2]||path.resolve(__dirname,'..');
const rows=execFileSync(process.execPath,[path.join(root,'tools/check-body-base.cjs'),root,'--json','--assert','--slugs=kamaitachi,focus-focus'],{encoding:'utf8',maxBuffer:4*1024*1024}).trim().split('\n').map(JSON.parse);
assert.equal(rows.length,2);for(const r of rows){assert.equal(r.arm.status,'posed-dimensions-match',r.slug+' arm dimensions');assert.equal(r.leg.status,'exact-both',r.slug+' leg coordinates');console.log(r.slug,'canonical arm dimensions and leg coordinates full/lite match');}
