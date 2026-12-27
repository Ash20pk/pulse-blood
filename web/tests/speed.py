"""Frame rate after some use, one browser at a time.  speed.py URL [chrome|firefox|webkit]..."""
import os, sys
from playwright.sync_api import sync_playwright
from browser import launch
with sync_playwright() as p:
    for kind in sys.argv[2:]:
        b = launch(p, kind)
        pg = b.new_page(viewport={'width': 1180, 'height': 1000}, device_scale_factor=2); pg.goto(sys.argv[1]); pg.wait_for_timeout(1500)
        for i in range(2): pg.locator('[data-piece=LiquidSwitch] button').focus(); pg.keyboard.press('Space'); pg.wait_for_timeout(400)
        for n in ('FloodButton', 'OrbitRadio', 'LiquidBars'):
            pg.locator(f'[data-piece={n}] canvas').scroll_into_view_if_needed(); pg.wait_for_timeout(400)
            r = pg.evaluate("()=>new Promise(d=>{const t=[];let l=0;const f=n=>{if(l)t.push(n-l);l=n;t.length<120?requestAnimationFrame(f):d(t.sort((a,b)=>a-b))};requestAnimationFrame(f)})")
            print(f'{kind:8}{n:12} typical {1000 / r[60]:.0f} fps, slowest 5% {1000 / r[114]:.0f} fps')
        b.close()
