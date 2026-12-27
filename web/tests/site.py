"""Uses the website like a visitor.  site.py URL OUT [chrome|firefox|webkit]"""
import json, os, pathlib, sys, tempfile
from playwright.sync_api import sync_playwright
url, out, kind = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else 'chrome')
os.makedirs(out, exist_ok=True); bad = 0
root = pathlib.Path(__file__).parent.parent / 'site'
names = [p['name'] for g in json.loads((root / 'tools/gallery.json').read_text()) for p in g['pieces']]
def check(name, good, extra=''):
    global bad
    if not good: bad += 1; print('FAIL', name, extra)
home = {**os.environ, 'CFFIXED_USER_HOME': tempfile.mkdtemp()}; os.makedirs(home['CFFIXED_USER_HOME'] + '/Library/Application Support')
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] if sys.platform == 'darwin' else ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']) if kind == 'chrome' else getattr(p, kind).launch(env=home)
    pg = b.new_page(viewport={'width': 1600, 'height': 900}); errs = []
    own = lambda t: kind == 'firefox' and 'execution of microtasks on this page was reordered' in t
    pg.on('console', lambda m: errs.append(m.text[:300]) if m.type in ('error', 'warning') and not own(m.text) else None); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    # Catch what the copy buttons write, whichever browser this is.
    pg.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.__copied=t}}})")
    pg.goto(url); pg.wait_for_function("[...document.querySelectorAll('.card canvas')].length==27&&[...document.querySelectorAll('.card canvas')].every(c=>getComputedStyle(c).opacity=='1')", timeout=25000)
    for n in names:
        pg.locator(f'#{n} .copy').click(); got = pg.evaluate('window.__copied')
        check('copy ' + n, got == (root / f'app/examples/{n}.tsx').read_text() and pg.locator(f'#{n} .copy').inner_text() == 'Copied')
    look = lambda: pg.evaluate("getComputedStyle(document.querySelector('.card')).backgroundColor")
    was = look(); pg.locator('.flip button').click(); pg.wait_for_timeout(500); check('white switch', look() == 'rgb(255, 255, 255)' != was, look()); pg.wait_for_timeout(500); pg.locator('#numbers').scroll_into_view_if_needed(); pg.wait_for_timeout(700); pg.screenshot(path=out + '/white.png')
    cut = pg.evaluate("[...document.querySelectorAll('.about pre')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.closest('article').id)"); check('no code is cut off', not cut, cut)
    pg.evaluate('scrollTo({top:0,behavior:"instant"})'); pg.locator('.play').click(); pg.wait_for_timeout(2500)
    t = pg.evaluate("(()=>{const v=document.querySelector('video');return [v.currentTime,v.videoWidth,v.error&&v.error.message]})()"); check('film plays', t[0] > 0.3 and t[1] == 1920, t); pg.screenshot(path=out + '/film.png')
    pg.evaluate("document.querySelector('video').currentTime=60"); pg.wait_for_timeout(1500); check('film can be skipped through', pg.evaluate("document.querySelector('video').currentTime") > 60)
    check('no console errors', not errs, errs[:4])
    for tag, w, h in (('phone', 390, 844), ('tablet', 820, 1180), ('laptop', 1280, 720)):
        q = b.new_page(viewport={'width': w, 'height': h}); q.goto(url); q.wait_for_timeout(1800); check(tag + ' has no sideways scroll', q.evaluate('document.documentElement.scrollWidth') <= w); over = q.evaluate("[...document.querySelectorAll('.card')].filter(c=>[...c.querySelectorAll('.copy,.stage>*')].some(e=>e.getBoundingClientRect().right>c.getBoundingClientRect().right-4)).map(c=>c.id)"); check(tag + ' cards hold their contents', not over, over); q.screenshot(path=f'{out}/{tag}.png'); q.close()
    b.close()
print(kind, 'site all good' if not bad else f'{bad} failed'); sys.exit(bad > 0)
