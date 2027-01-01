"""Everything still works when only the plain controls show: in a browser without WebGL, or with `crash` after the module has crashed.
plain.py URL OUT [chrome|firefox|webkit] [crash]"""
import os, sys
from playwright.sync_api import sync_playwright
from browser import launch
url, out, kind = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else 'chrome')
crash = 'crash' in sys.argv[4:]; os.makedirs(out, exist_ok=True); bad = 0
with sync_playwright() as p:
    b = launch(p, kind); pg = b.new_page(viewport={'width': 1180, 'height': 1000})
    errors = []; pg.on('pageerror', lambda e: errors.append(str(e)))
    if crash: pg.add_init_script("const was = WebAssembly.instantiate; WebAssembly.instantiate = async (...a) => { const r = await was(...a); window.core ??= r.instance.exports; return r }")
    else: pg.add_init_script("for (const C of [HTMLCanvasElement, window.OffscreenCanvas]) if (C) { const was = C.prototype.getContext; C.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : was.call(this, k, ...a) } }")
    pg.goto(url); card = lambda n: pg.locator(f'[data-piece={n}]')
    note = lambda n: card(n).locator('figcaption span').inner_text()
    if crash:
        pg.wait_for_function("[...document.querySelectorAll('[data-piece] canvas')].every(c => c.style.opacity === '1')", timeout=30000)
        if not pg.evaluate("() => { try { core.pulse_size(999n, 1, 1) } catch (e) { return e instanceof WebAssembly.RuntimeError } }"): sys.exit('the module did not crash')
    card('FloodButton').get_by_text('Get started').wait_for(timeout=15000)
    def check(name, n, want):
        global bad
        for _ in range(60):
            if want(note(n)): return
            pg.wait_for_timeout(50)
        bad += 1; print('FAIL', name, note(n))
    for n in ('FloodButton', 'MagnetButton', 'VoltButton', 'BlackHoleButton', 'HoldButton', 'SlideButton', 'MorphButton'):
        card(n).locator('button').click(); check(n + ' by pointer', n, lambda t: 'Used 1 ' in t)
        card(n).locator('button').focus(); pg.keyboard.press('Enter'); check(n + ' by keyboard', n, lambda t: 'Used 2 ' in t)
    for n in ('LiquidSwitch', 'DayNightSwitch', 'InkCheckbox', 'VoiceOrb'):
        was = note(n); card(n).locator('button').click(); check(n, n, lambda t: t != was)
    card('OrbitRadio').get_by_text('Large', exact=True).first.click(); check('OrbitRadio', 'OrbitRadio', lambda t: t == 'Large')
    card('StretchTabs').locator('input').nth(3).click(); check('StretchTabs', 'StretchTabs', lambda t: t == 'Year')
    for n in ('ElasticSlider', 'Dial'):
        was = note(n); card(n).locator('input').scroll_into_view_if_needed(); r = card(n).locator('input').bounding_box(); pg.mouse.click(r['x'] + r['width'] * .9, r['y'] + r['height'] / 2); check(n, n, lambda t: t != was)
    was = note('Stepper'); card('Stepper').locator('input').fill('42'); check('Stepper', 'Stepper', lambda t: t != was and '42' in t)
    card('CodeInput').locator('input').click(); pg.keyboard.type('482917'); check('CodeInput', 'CodeInput', lambda t: t == 'Complete')
    for e in errors: bad += 1; print('FAIL page error', e)
    pg.screenshot(path=f"{out}/{'crash' if crash else 'plain'}.png", full_page=True); b.close()
print(kind, 'after a crash' if crash else 'without WebGL', f'{bad} failed' if bad else 'all good'); sys.exit(bad > 0)
