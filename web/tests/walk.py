"""Uses every piece on the demo page the way a person would.  walk.py URL OUT [chrome|firefox|webkit]"""
import os, sys
from playwright.sync_api import sync_playwright
from browser import launch
url, out, kind = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else 'chrome')
os.makedirs(out, exist_ok=True); bad = 0
def check(name, good, extra=''):
    global bad
    # A slow machine shows the answer a little later, so ask again for up to three seconds.
    if callable(good):
        for _ in range(60):
            if good(): break
            pg.wait_for_timeout(50)
        good = good()
    if callable(extra): extra = extra()
    if not good: bad += 1
    if not good or '-v' in sys.argv: print('ok  ' if good else 'FAIL', name, extra)
# Draws needles of triangles with the page's own shaders, a tenth of a pixel apart: how many pixels show, and how many lie past the tip.
KEEP = "const was = WebGL2RenderingContext.prototype.shaderSource; window.shaders = []; WebGL2RenderingContext.prototype.shaderSource = function (s, t) { shaders.push(t); return was.call(this, s, t) }"
NEEDLE = """() => {
  const g = Object.assign(document.createElement('canvas'), { width: 64, height: 160 }).getContext('webgl2'), made = g.createProgram()
  const pair = [shaders.find(t => t.includes('in uint sharp')), shaders.find(t => t.includes('flat in vec2 A'))]
  pair.forEach((t, i) => { const s = g.createShader(i ? g.FRAGMENT_SHADER : g.VERTEX_SHADER); g.shaderSource(s, t); g.compileShader(s); g.attachShader(made, s) })
  g.linkProgram(made); g.useProgram(made)
  for (const n of ['size', 'px']) g.uniform2f(g.getUniformLocation(made, n), 64, 160)
  for (let i = 3; i < 6; i++) g.vertexAttrib4f(i, 1, 1, 1, 1)
  g.vertexAttribI4ui(6, 32, 0, 0, 0)
  const d = new Uint8Array(64 * 160 * 4); let all = 0, past = 0
  for (let x = 30; x < 31; x += 0.1) {
    ;[[x, 150], [x, 53], [x + 0.4, 40]].forEach((at, i) => g.vertexAttrib2f(i, ...at))
    g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 6); g.readPixels(0, 0, 64, 160, g.RGBA, g.UNSIGNED_BYTE, d)
    for (let i = 0; i < 64 * 160; i++) if (d[i * 4 + 3] > 8) { all++; if (159 - (i / 64 | 0) < 38) past++ }
  }
  return [all, past]
}"""
with sync_playwright() as p:
    b = launch(p, kind)
    pg = b.new_page(viewport={'width': 1180, 'height': 1000}, device_scale_factor=2)
    errs = []
    # Firefox says this about any page that uses its built-in unzip, even an empty one.
    own = lambda t: kind == 'firefox' and 'execution of microtasks on this page was reordered' in t
    pg.on('console', lambda m: errs.append(m.text[:300]) if m.type in ('error', 'warning') and not own(m.text) else None); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.add_init_script(KEEP); pg.goto(url)
    try: pg.wait_for_function("(()=>{const c=[...document.querySelectorAll('canvas')];return c.length==27&&c.every(x=>getComputedStyle(x).opacity=='1')})()", timeout=25000)
    except Exception:
        pg.screenshot(path=out + '/stuck.png'); print('FAIL the pictures never appeared', errs[:4]); sys.exit(1)
    if kind == 'chrome':
        tr = pg.evaluate("performance.getEntriesByType('resource').map(r=>r.transferSize)"); print('whole page downloaded, KB', round(sum(tr) / 1024))
    card = lambda n: pg.locator(f'[data-piece={n}]')
    note = lambda n: card(n).locator('figcaption span').inner_text()
    def at(n, dx=0, dy=0):
        c = card(n).locator('canvas'); c.scroll_into_view_if_needed(); pg.wait_for_timeout(120); r = c.bounding_box()
        # A narrow card shrinks the piece, so distances shrink with it.
        k = c.evaluate('c => c.getBoundingClientRect().width / parseFloat(c.parentElement.style.width)')
        return r['x'] + r['width'] / 2 + dx * k, r['y'] + r['height'] / 2 + dy * k
    def click(n, dx=0, dy=0, hold=60):
        x, y = at(n, dx, dy); pg.mouse.move(x, y); pg.wait_for_timeout(60); pg.mouse.down(); pg.wait_for_timeout(hold); pg.mouse.up(); pg.wait_for_timeout(160)
    def drag(n, a, b_, dy=0, steps=12):
        x, y = at(n, a, dy); x2, _ = at(n, b_, dy); pg.mouse.move(x, y); pg.mouse.down(); pg.wait_for_timeout(50)
        for i in range(steps): pg.mouse.move(x + (x2 - x) * (i + 1) / steps, y); pg.wait_for_timeout(18)
        pg.wait_for_timeout(350); pg.mouse.up(); pg.wait_for_timeout(150)
    # buttons, by pointer then by keyboard
    for n, h in (('FloodButton', 60), ('MagnetButton', 60), ('VoltButton', 60), ('BlackHoleButton', 500), ('HoldButton', 1400)):
        if n == 'HoldButton':
            # Time in a piece runs slow when frames do, so hold until it bursts.
            pg.mouse.move(*at(n)); pg.mouse.down(); pg.wait_for_timeout(h); check('HoldButton bursts', lambda: 'Used 1 ' in note(n), lambda: note(n)); pg.mouse.up()
        else: click(n, hold=h)
        check(n + ' by pointer', lambda: 'Used 1 ' in note(n), lambda: note(n))
    drag('SlideButton', -93, 110); check('SlideButton by pointer', lambda: 'Used 1 ' in note('SlideButton'), lambda: note('SlideButton'))
    click('MorphButton'); check('MorphButton waits for the work', lambda: 'Used 0' in note('MorphButton')); pg.wait_for_timeout(1000); check('MorphButton finishes', lambda: 'Used 1 ' in note('MorphButton'))
    pg.wait_for_timeout(1700)
    for n in ('FloodButton', 'MagnetButton', 'VoltButton', 'BlackHoleButton', 'HoldButton', 'SlideButton', 'MorphButton'):
        card(n).locator('button').first.focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(1500 if n in ('HoldButton', 'MorphButton', 'SlideButton') else 200); check(n + ' by keyboard', lambda: 'Used 2 ' in note(n), lambda: note(n))
    # switches
    for n, to in (('DayNightSwitch', 'Night'), ('InkCheckbox', 'Not ticked'), ('VoiceOrb', 'Awake')):
        was = note(n); click(n); check(n + ' by pointer', lambda: note(n) == to, lambda: note(n)); card(n).locator('button').focus(); pg.keyboard.press('Space'); pg.wait_for_timeout(200); check(n + ' by keyboard', lambda: note(n) == was, lambda: note(n))
    click('OrbitRadio', 92, -14); check('OrbitRadio by pointer', lambda: note('OrbitRadio') == 'Large', lambda: note('OrbitRadio')); card('OrbitRadio').locator('input').nth(2).focus(); pg.keyboard.press('ArrowLeft'); pg.wait_for_timeout(150); check('OrbitRadio by keyboard', lambda: note('OrbitRadio') == 'Medium', lambda: note('OrbitRadio'))
    click('StretchTabs', 108); check('StretchTabs by pointer', lambda: note('StretchTabs') == 'Year', lambda: note('StretchTabs')); card('StretchTabs').locator('input').nth(3).focus(); pg.keyboard.press('ArrowLeft'); pg.wait_for_timeout(150); check('StretchTabs by keyboard', lambda: note('StretchTabs') == 'Month', lambda: note('StretchTabs'))
    # numbers
    drag('ElasticSlider', 0, 78, 14); check('ElasticSlider by pointer', lambda: note('ElasticSlider') in ('79', '80', '81'), lambda: note('ElasticSlider')); pg.wait_for_timeout(500); v = int(note('ElasticSlider')); card('ElasticSlider').locator('input').focus(); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(100); check('ElasticSlider by keyboard', lambda: int(note('ElasticSlider')) == v + 1, lambda: note('ElasticSlider'))
    drag('Dial', 0, -45); check('Dial by pointer', lambda: note('Dial') in ('24', '25', '26'), lambda: note('Dial'))
    drag('RangeSlider', 52, 104, 6); check('RangeSlider high end', lambda: note('RangeSlider') in [f'$125 to ${k}' for k in range(445, 456)], lambda: note('RangeSlider')); card('RangeSlider').locator('input').first.focus(); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(100); check('RangeSlider low end by keyboard', lambda: note('RangeSlider').startswith('$126 '), lambda: note('RangeSlider'))
    click('Stepper', 100); check('Stepper up', lambda: note('Stepper') == '129', lambda: note('Stepper')); click('Stepper', -100); click('Stepper', -100); check('Stepper down', lambda: note('Stepper') == '127', lambda: note('Stepper'))
    click('CodeInput'); pg.keyboard.type('48a2 917', delay=60); pg.wait_for_timeout(300); check('CodeInput keeps only digits', lambda: card('CodeInput').locator('input').input_value() == '482917' and note('CodeInput') == 'Complete', lambda: note('CodeInput'))
    # charts and words
    x, y = at('Donut', -45, 45); pg.mouse.move(x, y); pg.wait_for_timeout(300); check('Donut by pointer', lambda: note('Donut') == 'Search', lambda: note('Donut')); card('Donut').locator('input').focus(); pg.mouse.move(3, 3); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(150); check('Donut by keyboard', lambda: note('Donut') == 'Social', lambda: note('Donut'))
    drag('SignalGlobe', -60, 60); card('LiveTotal').locator('.plain').click(); card('SplitFlap').locator('.plain').click(); pg.wait_for_timeout(1500)
    check('LiveTotal reads out', '48,431' in card('LiveTotal').locator('[role=img]').get_attribute('aria-label')); check('gauge follows', lambda: int(card('LiquidGauge').locator('[role=meter]').get_attribute('aria-valuenow')) == int(note('ElasticSlider')))
    def shots(tag):
        for i, n in enumerate(('FloodButton', 'OrbitRadio', 'CodeInput', 'LiquidBars', 'SplitFlap')):
            at(n); pg.mouse.move(2, 2); pg.wait_for_timeout(350); pg.screenshot(path=f'{out}/{tag}{i}.png')
    shots('dark')
    click('LiquidSwitch'); check('LiquidSwitch by pointer', lambda: note('LiquidSwitch') == 'Light page'); pg.wait_for_timeout(500); shots('light')
    card('LiquidSwitch').locator('button').focus(); pg.keyboard.press('Space'); pg.wait_for_timeout(200); check('LiquidSwitch by keyboard', lambda: note('LiquidSwitch') == 'Dark page')
    at('LiquidBars'); twice = pg.evaluate("()=>new Promise(d=>{const o=CanvasRenderingContext2D.prototype.drawImage,m=new Map();let f=0;CanvasRenderingContext2D.prototype.drawImage=function(...a){m.set(this,(m.get(this)||0)+1);return o.apply(this,a)};const t=()=>{++f<30?requestAnimationFrame(t):(CanvasRenderingContext2D.prototype.drawImage=o,d(Math.max(0,...m.values())/30))};requestAnimationFrame(t)})")
    check('each piece is drawn at most once a frame', 0.2 < twice <= 1.1, twice)
    needle = pg.evaluate(NEEDLE); check('a sharp tip stops where it ends', needle[0] > 400 and needle[1] == 0, needle)
    check('no console errors', not errs, errs[:4])
    q = b.new_page(viewport={'width': 1180, 'height': 1000}); q.emulate_media(reduced_motion='reduce'); q.goto(url); q.wait_for_timeout(1800)
    n = q.evaluate("()=>new Promise(d=>{let n=0;const o=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(...a){n++;return o.apply(this,a)};setTimeout(()=>d(n),1000)})"); check('reduced motion holds still', n == 0, n)
    # Five frames a second, as on a very slow computer. Counting frames gives the same answer on any machine:
    # 1.1 seconds is about 6 of them, but 22 or more if the clock falls behind.
    q = b.new_page(viewport={'width': 1180, 'height': 1000}); q.add_init_script("window.__n = 0; window.requestAnimationFrame = f => setTimeout(() => { window.__n++; f(performance.now()) }, 200)"); q.goto(url)
    h = q.locator('[data-piece=HoldButton]'); q.wait_for_function("getComputedStyle(document.querySelector('[data-piece=HoldButton] canvas')).opacity == '1'", timeout=25000)
    r = h.locator('canvas').bounding_box(); q.mouse.move(r['x'] + r['width'] / 2, r['y'] + r['height'] / 2); q.mouse.down(); start = q.evaluate('__n')
    try: q.wait_for_function("document.querySelector('[data-piece=HoldButton] figcaption span').innerText.includes('Used 1 ')", polling=50, timeout=20000)
    except Exception: pass
    n = q.evaluate('__n') - start; q.mouse.up(); check('a slow computer keeps real time', 'Used 1 ' in h.locator('figcaption span').inner_text() and n < 15, f'{n} frames'); print('held for', n, 'slow frames'); q.close()
    m = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2); m.goto(url); m.wait_for_timeout(1000)
    check('phone has no sideways scroll', m.evaluate('document.documentElement.scrollWidth') <= 390)
    m.locator('[data-piece=CodeInput] canvas').scroll_into_view_if_needed(); m.wait_for_timeout(600); m.screenshot(path=out + '/phone.png')
    b.close()
print(kind, 'all good' if not bad else f'{bad} failed'); sys.exit(bad > 0)
