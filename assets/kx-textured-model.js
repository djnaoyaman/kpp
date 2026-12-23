/* KX3D: texture-based, locally hosted costume reconstruction. No third-party runtime. */
window.kxLoadTexturedModel=async function(url){
 const request=async u=>{const r=await fetch(u);if(!r.ok)throw new Error('costume model '+r.status);return r};
 const base=new URL(url,location.href),manifest=await (await request(base)).json();
 const textureImage=new Image();textureImage.src=new URL(manifest.texture,base);const imageReady=textureImage.decode();
 const parts=await Promise.all(manifest.files.map(async f=>(await request(new URL(f,base))).arrayBuffer()));
 const packed=new Uint8Array(parts.reduce((a,b)=>a+b.byteLength,0));let off=0;for(const p of parts){packed.set(new Uint8Array(p),off);off+=p.byteLength}
 const blob=new Blob([packed]);const raw=await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const view=new DataView(raw);if(view.getUint32(0,false)!==0x4b583344)throw Error('KX3D header');
 const n=view.getUint32(4,true),counts=[8,12,16].map(o=>view.getUint32(o,true)),total=counts.reduce((a,b)=>a+b,0);
 if(n!==manifest.vertices||total!==manifest.triangles*3||raw.byteLength!==20+16*n+4*total)throw Error('KX3D lengths');
 const v=new Float32Array(n*9);for(let i=0,o=20;i<n;i++,o+=16){let k=i*9;for(let j=0;j<3;j++){v[k+j]=view.getInt16(o+2*j,true)/256;v[k+3+j]=view.getInt16(o+6+2*j,true)/32767}v[k+6]=view.getUint16(o+12,true)/65535;v[k+7]=view.getUint16(o+14,true)/65535;v[k+8]=1}
 const f=new Uint32Array(raw,20+16*n,total);if(f.some(x=>x>=n))throw Error('KX3D index');
 let first=0;const groups=counts.map((count,i)=>{let g={first,end:first+count,offset:0,last:n,part:(manifest.parts||['body','head','hat'])[i],layer:(manifest.layers||[0,0,1])[i],mode:40,material:0xffffff,shine:.018};first+=count;return g});
 await imageReady;const canvas=document.createElement('canvas');canvas.width=textureImage.naturalWidth;canvas.height=textureImage.naturalHeight;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(textureImage,0,0);
 return {v,f,groups,textureImage,texturePixels:ctx.getImageData(0,0,canvas.width,canvas.height).data,textureWidth:canvas.width,textureHeight:canvas.height,textured:true};
};
