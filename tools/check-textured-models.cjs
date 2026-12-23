const fs=require('fs'),path=require('path'),zlib=require('zlib'),assert=require('assert');
const root=path.resolve(__dirname,'../assets/exhibition');
let count=0;
for(const dir of fs.readdirSync(root)){const base=path.join(root,dir),file=path.join(base,'model.json');if(!fs.existsSync(file))continue;
const manifest=JSON.parse(fs.readFileSync(file));assert(manifest.files.length>0&&manifest.files.every(f=>/^model-\d+\.bin$/.test(f)));
const packed=Buffer.concat(manifest.files.map(f=>fs.readFileSync(path.join(base,f))));const raw=zlib.gunzipSync(packed);assert.equal(raw.toString('ascii',0,4),'KX3D');const n=raw.readUInt32LE(4),counts=[8,12,16].map(o=>raw.readUInt32LE(o));assert.equal(n,manifest.vertices);
const total=counts.reduce((a,b)=>a+b,0);assert.equal(total,manifest.triangles*3);assert.equal(raw.length,20+16*n+4*total);assert(counts.every(c=>c>0&&c%3===0));for(let o=20+16*n;o<raw.length;o+=4)assert(raw.readUInt32LE(o)<n);
const bounds=[Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity];for(let i=0;i<n;i++){for(let j=0;j<3;j++){const x=raw.readInt16LE(20+i*16+j*2)/256;bounds[j*2]=Math.min(bounds[j*2],x);bounds[j*2+1]=Math.max(bounds[j*2+1],x)}}
assert(bounds[3]-bounds[2]>180&&bounds[3]-bounds[2]<205);
const texture=fs.readFileSync(path.join(base,manifest.texture));assert.equal(texture.toString('ascii',8,12),'WEBP');assert(packed.length+texture.length<5e6);
console.log(dir,{vertices:n,triangles:total/3,groups:counts.map(c=>c/3),bytes:packed.length+texture.length,bounds});count++}
assert(count>0);
