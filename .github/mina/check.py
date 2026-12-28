"""Enforce the existing measurement policy and inspect changed documents and media."""
import json, os, re, sys
from pathlib import Path
from risk import Page, read, tree, TRACK, RASTER, HTML
config=json.loads(Path(__file__).with_name('publication.json').read_text())
plan=json.loads((Path(os.environ['RUNNER_TEMP'])/'mina-risk.json').read_text())
level=plan['level']
assert str(level)==sys.argv[1] and level in (1,2,3,4) and not plan['errors']
root=Path(config['public_root'])
base=plan['base']
old=tree(base)
all_paths=tree('HEAD')
def files(paths):
    return {Path(p).relative_to(root).as_posix() for p in paths if Path(p).is_relative_to(root)}
paths=files(all_paths)
previous=files(old)
loader=root/config['loader']
raw=loader.read_bytes()
for script in ('tools/mina-measure.in.js','assets/mina-consent.css','assets/mina-crown.svg'):
    assert read(base,script)==read('HEAD',script), 'Separate measurement approval required'
assert all(x in raw for x in [b'G-H8FLV1B8H1',b'GTM-5C8NB8QH',b'consent'])
def urls(css):
    return [url.strip() for _,url in re.findall(r"""url\(\s*(['"]?)(.*?)\1\s*\)""",css,re.I) if url.strip() and not url.startswith(('data:','#'))]
def broken(css,p,paths):
    a=Page(''); a.refs=urls(css)
    return a.missing(p,config['site_url'],paths)
for p in plan['reasons']:
    path=Path(p)
    if p not in all_paths or not path.is_relative_to(root) or any(x.startswith('.') for x in path.parts):continue
    ext=path.suffix.lower()
    if ext not in HTML|{'.js','.mjs','.css','.svg'}:continue
    new=path.read_text(encoding='utf-8-sig')
    prior=read(base,p).decode('utf-8-sig') if p in old else ''
    if ext in HTML:
        a,b=Page(new),Page(prior)
        assert not (a.fragments-a.targets)-(b.fragments-b.targets), ('missing anchor',p)
        if 'data-mina-consent' in prior:assert 'data-mina-consent' in new, p
        if prior:assert a.tracking==b.tracking and a.private()==b.private() and a.canon==b.canon, p
        if not prior and not a.private():assert Path(config['loader']).name in new, p
    if ext in HTML|{'.js','.mjs'}:
        assert TRACK.findall(new)==TRACK.findall(prior), ('unexpected measurement change',p)
    if ext in HTML|{'.css','.svg'}:
        rel=path.relative_to(root).as_posix()
        assert not broken(new,rel,paths)-broken(prior,rel,previous), ('missing CSS resource',p)
if level>=2:
    for p in plan['html']:
        assert (Path(p).stat().st_size and Page(Path(p).read_text()).shape),p
    for p in plan['images']:
        from PIL import Image
        with Image.open(p) as im: im.verify()
        with Image.open(p) as im: im.load()
print('Policy and targeted checks passed',level,len(plan['html']),len(plan['images']))




assert not old.keys()-all_paths.keys(), 'Published file or source removed'
import subprocess
def archive(ref):
    return {row['slug']:row for row in json.loads(read(ref,'assets/exhibition/manifest.json'))}
a,b=archive(base),archive('HEAD')
assert len(a)>=95 and a.keys()<=b.keys(), 'Costume removed'
for slug in b:
    page=slug+'/index.html'
    assert page in paths, page
    if page in plan['reasons']:
        def renderer(data):
            return [s.split(b'function run(){')[0] for s in re.findall(rb'<script\b[^>]*>(.*?)</script>',data,re.S|re.I) if b'function makeCostume' in s]
        if page not in old or renderer(read(base,page))!=renderer(read('HEAD',page)):
            subprocess.run(['node','tools/check-shoulder-fit.cjs','--slug',slug],check=True)
            subprocess.run(['node','tools/check-framing.cjs','--check',slug],check=True)
    def title_asset(markup):
        from urllib.parse import urljoin,urlsplit
        m=re.search(r'<div\s+class="songMark"[^>]*>.*?<img\b[^>]*src="([^"]+)"',markup,re.S)
        assert m, page
        return urlsplit(urljoin(config['site_url']+page,m[1])).path.removeprefix('/kpp/')
    image=title_asset(Path(page).read_text())
    if image in plan['reasons'] or page not in old or (page in plan['reasons'] and image!=title_asset(read(base,page).decode())):
        subprocess.run(['node','tools/check-title-art-provenance.cjs','--slug',slug],check=True)
print('Protected costume IDs:',len(b))
