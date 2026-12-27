"""Takes the pictures for posting, from the real site.  posts.py URL OUT wide|tall"""
import os, sys
from playwright.sync_api import sync_playwright
url, out, shape = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
view, dsf = (({'width': 1600, 'height': 900}, 2) if shape == 'wide' else ({'width': 720, 'height': 900}, 1.5))
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] if sys.platform == 'darwin' else ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport=view, device_scale_factor=dsf); pg.goto(url); pg.wait_for_timeout(2500)
    def box(n): return pg.locator(f'#{n} canvas').bounding_box()
    def to(n, dx=0, dy=0): r = box(n); pg.mouse.move(r['x'] + r['width'] / 2 + dx, r['y'] + r['height'] / 2 + dy)
    def top(sel, off=0): pg.evaluate("([s,o])=>scrollTo({top:document.querySelector(s).getBoundingClientRect().top+scrollY-o,behavior:'instant'})", [sel, off]); pg.wait_for_timeout(900)
    def snap(name): pg.screenshot(path=f'{out}/{name}.png')
    n = 0
    def shot(name): globals()['n'] = n + 1; snap(f'{n:02d}-{name}'); print(shape, n, name, flush=True)
    pg.mouse.move(view['width'] * .5, view['height'] * .8); pg.wait_for_timeout(500); shot('hero')
    wide = shape == 'wide'
    # Two rows of cards fill the picture; the pieces are caught in the middle of something.
    top('#BlackHoleButton', 24) if wide else top('#MagnetButton', 24)
    to('BlackHoleButton'); pg.mouse.down(); pg.wait_for_timeout(900); shot('black-hole'); pg.mouse.up(); pg.wait_for_timeout(300)
    top('#FloodButton', 24); to('VoltButton', 60, 20); pg.wait_for_timeout(700); shot('volt')
    top('#HoldButton', 24 if not wide else 420); to('HoldButton'); pg.mouse.down(); pg.wait_for_timeout(1130); pg.mouse.up(); pg.wait_for_timeout(330); shot('hold-burst')
    top('#switches', 0 if wide else -40); to('VoiceOrb'); pg.mouse.down(); pg.wait_for_timeout(60); pg.mouse.up(); pg.wait_for_timeout(700); shot('switches')
    top('#numbers', 0 if wide else -40)
    r = box('ElasticSlider'); y = r['y'] + r['height'] / 2 + 10; pg.mouse.move(r['x'] + r['width'] * .6, y); pg.mouse.down()
    for i in range(6): pg.mouse.move(r['x'] + r['width'] * (.6 + i * .02), y); pg.wait_for_timeout(20)
    pg.wait_for_timeout(160); shot('sliders'); pg.mouse.up()
    top('#CodeInput', 300 if wide else 24); pg.locator('#CodeInput input').click(); pg.keyboard.type('482917', delay=70); pg.wait_for_timeout(330); shot('code')
    top('#charts', 0 if wide else -40); r = box('LiquidBars')
    if wide:
        for i in range(10): pg.mouse.move(r['x'] + r['width'] * (.2 + i * .06), r['y'] + r['height'] * .6); pg.wait_for_timeout(20)
        pg.wait_for_timeout(150)
    shot('charts')
    top('#SignalGlobe', 24); to('Donut', -45, 45); pg.wait_for_timeout(500); shot('globe')
    top('#waiting', 0 if wide else -40); pg.mouse.move(2, 2); pg.wait_for_timeout(2600); shot('waiting')
    b.close()
