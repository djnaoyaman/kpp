from pathlib import Path
from PIL import Image,ImageOps,ImageDraw,ImageFont,ImageFilter
import numpy as np, scipy.ndimage as nd, json,sys,math,hashlib,argparse
from scipy.spatial import ConvexHull
# Requires Pillow, numpy, scipy. Only derivatives are written; approved wear, flat
# and turn assets are always read-only inputs. No generated 3D render is accepted.
parser=argparse.ArgumentParser()
parser.add_argument('--root',type=Path,default=Path(__file__).resolve().parent.parent)
selection=parser.add_mutually_exclusive_group(required=True)
selection.add_argument('--all',action='store_true')
selection.add_argument('--slug',action='append')
args=parser.parse_args()
root=args.root; spec=480;target_h=440;target_w=444
manifest=json.loads((root/'assets/exhibition/manifest.json').read_text())
rows=manifest if args.all else [r for r in manifest if r['slug'] in args.slug]
if not args.all and len(rows)!=len(set(args.slug)):raise ValueError('unknown slug')
registry=root/'tools/thumbnail-standard.json'
records={} if args.all or not registry.exists() else {r['slug']:r for r in json.loads(registry.read_text())['items']}
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
pink=np.array([238,168,185],dtype=float)
def trim_border(im):
 a=np.asarray(im.convert('RGB'),dtype=np.int16);h,w=a.shape[:2]
 white=(a.min(axis=2)>214)&((a.max(axis=2)-a.min(axis=2))<21)
 def count(x):
  n=0
  for v in x[:min(12,len(x))]:
   if v>.68:n+=1
   else:break
  return n
 l=count(white.mean(axis=0));r=count(white.mean(axis=0)[::-1]);t=count(white.mean(axis=1));b=count(white.mean(axis=1)[::-1])
 return im.crop((l,t,w-r,h-b)),[l,t,r,b]
def estimate_bounds(im):
 w,h=im.size; sm=im.resize((320,max(1,round(h*320/w))),Image.Resampling.LANCZOS); a=np.asarray(sm,dtype=np.float32);H,W=a.shape[:2]
 # smooth side-edge background estimation; robust row medians discard small ornaments.
 span=max(3,int(W*.035));le=nd.gaussian_filter1d(np.median(a[:,:span],axis=1),sigma=8,axis=0);ri=nd.gaussian_filter1d(np.median(a[:,-span:],axis=1),sigma=8,axis=0)
 x=np.linspace(0,1,W)[None,:,None];bg=le[:,None,:]*(1-x)+ri[:,None,:]*x
 dist=np.sqrt(((a-bg)**2).sum(axis=2))
 # smooth dress-colour interiors might be pink but their outline and shadow remain different.
 m=dist>37; m[:,0:2]=False;m[:,-2:]=False
 m=nd.binary_closing(m,iterations=2);m=nd.binary_opening(m,iterations=1);m=nd.binary_fill_holes(m)
 labs,n=nd.label(m);areas=np.bincount(labs.ravel());areas[0]=0
 keep=areas>=max(24,int(H*W*.00065));keep[0]=False
 mask=keep[labs]
 # no border artefacts, but retain connected dress and separately documented head ornaments.
 ys,xs=np.nonzero(mask)
 if len(xs)<150:
  b=(round(w*.1),round(h*.04),round(w*.9),round(h*.96));return b,"fallback",None
 # remove outlier components whose area is small and centroids at outermost corners
 x0,x1=xs.min(),xs.max()+1;y0,y1=ys.min(),ys.max()+1
 if y1-y0 <H*.58 or x1-x0>W*.98: flag='uncertain'
 else:flag='detected'
 facx=w/W;facy=h/H
 pts=np.column_stack([xs,ys]);hull=pts[ConvexHull(pts).vertices];HMask=Image.new('L',(W,H),0);ImageDraw.Draw(HMask).polygon([(int(xx),int(yy)) for xx,yy in hull],fill=255)
 # A lower threshold within the conservative hull preserves complex sheer/pink
 # garment edges without retaining a dark rectangle of untouched studio background.
 zone=nd.binary_dilation(np.asarray(HMask)>0,iterations=4)
 fg=(dist>21)&zone;fg=nd.binary_closing(fg,iterations=3);fg=nd.binary_fill_holes(fg);fg|=mask
 poly=Image.fromarray(np.uint8(fg)*255,'L')
 return (max(0,math.floor(x0*facx)-3),max(0,math.floor(y0*facy)-3),min(w,math.ceil(x1*facx)+3),min(h,math.ceil(y1*facy)+3)),flag,poly

def fill_from_edge(im,xy,hull,fac):
 a=np.asarray(im.convert('RGB'),dtype=float);h,w=a.shape[:2];px,py=xy
 xx=np.arange(spec);yy=np.arange(spec);X,Y=np.meshgrid(xx,yy);lx=np.clip(X-px,0,w-1);ly=np.clip(Y-py,0,h-1)
 ext=a[ly,lx]
 outline=Image.new('L',(spec,spec),0)
 if hull is None:ImageDraw.Draw(outline).rectangle((px+10,py+10,px+w-10,py+h-10),fill=255)
 else:outline.paste(hull.resize((w,h),Image.Resampling.NEAREST),(px,py))
 core=np.asarray(outline)>0
 # Retain all detected costume pixels unchanged. Correct pink studio pixels
 # outside it from the measured edge gradient before feathering, avoiding a dark halo.
 span=max(2,min(12,w//30));le=nd.gaussian_filter1d(np.median(a[:,:span],axis=1),sigma=5,axis=0);ri=nd.gaussian_filter1d(np.median(a[:,-span:],axis=1),sigma=5,axis=0)
 q=(lx/max(1,w-1))[:,:,None];bg=le[ly]*(1-q)+ri[ly]*q
 distance=nd.distance_transform_edt(~core)
 corr=np.minimum(1,distance/2)[:,:,None]
 corrected=np.clip(ext+corr*(pink-bg),0,255)
 t=np.minimum(1,distance/14);alpha=(1-t*t*(3-2*t))[:,:,None]
 result=corrected*alpha+pink*(1-alpha)
 return Image.fromarray(np.uint8(np.clip(result,0,255)),'RGB')

out=[]
for row in rows:
 slug=row['slug'];wear=root/'assets/exhibition'/slug/'wear.webp'
 im=Image.open(wear).convert('RGB');im,borders=trim_border(im);w,h=im.size;box,flag,hull=estimate_bounds(im);x0,y0,x1,y1=box;bw=x1-x0;bh=y1-y0
 # Use full detected head-to-foot bounds, never crop actual costume or props.
 fac=min(target_h/bh,target_w/bw)
 sw,sh=round(w*fac),round(h*fac);res=im.resize((sw,sh),Image.Resampling.LANCZOS)
 px=round(240-(x0+x1)*fac/2);py=round(240-(y0+y1)*fac/2)
 output=fill_from_edge(res,(px,py),hull,fac)
 path=root/row['source'].removeprefix('/kpp/');output.save(path,'WEBP',quality=92,method=6,exact=True)
 out.append(dict(slug=slug,path=str(path.relative_to(root)),wear=str(wear.relative_to(root)),wearSHA256=digest(wear),thumbnailSHA256=digest(path),source=list(im.size),trim=borders,box=box,flag=flag,scale=round(fac,5),subject=[round(bw*fac),round(bh*fac)],placement=[px,py]))
 records[slug]=out[-1]
 print(slug,box,flag,'->',out[-1]['subject'])
registry.write_text(json.dumps({'version':1,'canvas':[480,480],'fullSubjectHeight':440,'maxSubjectWidth':444,'paddingPink':'#EEA8B9','source':'approved worn display only','items':[records[r['slug']] for r in manifest if r['slug'] in records]},ensure_ascii=False,indent=2)+'\n')
print('done',len(out))
