"""Render local release files at their canonical URLs, with external traffic blocked."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit,unquote,quote
from pathlib import Path
import json,os
from risk import tree,HTML
cfg=json.loads(Path(__file__).with_name('publication.json').read_text())
plan=json.loads((Path(os.environ['RUNNER_TEMP'])/'mina-risk.json').read_text())
root=Path(cfg['public_root']).resolve()
prefix=cfg['site_url']
site=urlsplit(prefix)
def serve(route):
    u=urlsplit(route.request.url)
    if u.netloc!=site.netloc or not u.path.startswith(site.path):
        return route.abort()
    file=(root/unquote(u.path[len(site.path):])).resolve()
    if file.is_dir():file=file/'index.html'
    if not file.is_relative_to(root) or not file.is_file():return route.fulfill(status=404,body='Missing')
    if route.request.resource_type=='media':
        return route.fulfill(status=204,body='')
    route.fulfill(path=file)
def controls(page):
    box=page.locator('#find')
    for term,count in [('音ノ国',7),('武道館',5),('ファミリーパーティー',3),('コーチェラ',1)]:
        box.fill(term,timeout=8000)
        page.wait_for_function("n=>document.querySelectorAll('#wardrobe li:not([hidden])').length===n",arg=count,timeout=5000)
    box.fill('')
    page.wait_for_function("document.querySelectorAll('#wardrobe li:not([hidden])').length>=95")
pages=set(['index.html']+cfg['samples'])
for p in (tree('HEAD') if plan['level']==4 else plan['html']):
    path=Path(p).resolve()
    if path.is_relative_to(root) and path.suffix.lower() in HTML:
        rel=path.relative_to(root)
        if rel.parts[0] not in cfg['exclude'] and not any(k.startswith('.') for k in rel.parts):
            pages.add(rel.as_posix())
with sync_playwright() as pw:
    for engine,width in [(pw.chromium,1366),(pw.webkit,390)]:
        browser=engine.launch()
        ctx=browser.new_context(viewport={'width':width,'height':860},service_workers='block',reduced_motion='reduce')
        ctx.route('**/*',serve)
        page=ctx.new_page()
        errors=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        # Delayed fetches can still be reading the register when load fires.
        register = prefix + 'tools/thumbnail-standard.json'
        expected = (root/'tools/thumbnail-standard.json').read_bytes()
        assert json.loads(expected)['items'], 'empty thumbnail register'
        started, finished = [], []
        def check_register(request):
            if request.url == register:
                response = request.response()
                if not response or response.status != 200 or response.body() != expected:
                    errors.append(('thumbnail response mismatch', request.url))
                finished.append(request)
        page.on('request', lambda r: started.append(r) if r.url == register else None)
        page.on('requestfinished', check_register)
        page.on('requestfailed', lambda r: errors.append((r.url, r.failure)) if r.url == register else None)
        def settle(label):
            page.wait_for_load_state('networkidle', timeout=20000)
            assert len(started) == len(finished), (label, len(started), len(finished))
            assert not errors, (label, errors)
        for p in sorted(pages,key=lambda x:(x not in cfg["samples"] and x!="index.html",x)):
            print(engine.name,p,flush=True)
            url=prefix+quote(p.removesuffix('index.html') if Path(p).name=='index.html' else p)
            response=page.goto(url,wait_until='load',timeout=20000)
            assert response and response.ok,(p,response)
            if p==cfg['control'][0]:controls(page)
            if p=='ponponpon/index.html':
                from urllib.parse import urljoin,parse_qs
                link=page.locator('#lookLang')
                dest=urlsplit(urljoin(page.url,link.get_attribute('href')))
                assert dest.scheme==site.scheme and dest.netloc==site.netloc and dest.path==urlsplit(url).path,dest
                assert parse_qs(dest.query).get('lang')==['en'],dest
                settle(p)
                link.click(timeout=6000)
                page.wait_for_url(dest.geturl(),timeout=9000)
                page.wait_for_function("document.documentElement.lang==='en'",timeout=5000)
            assert page.title().strip() and page.locator('body').count(),p
            if p=='index.html' or p in cfg['samples']:
                assert page.locator('body').inner_text().strip(),p
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'),('overflow',width,p)
            settle(p)
            assert not errors,(p,errors)
        assert started and len(started)==len(finished), 'thumbnail checks did not run'
        print(engine.name,'thumbnail register',len(finished),'verified',flush=True)
        print(engine.name,width,len(pages),'OK',flush=True)
        browser.close()
