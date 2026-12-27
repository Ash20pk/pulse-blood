"""Opens Chrome, Firefox or WebKit so that WebGL works, on a Mac and on a Linux machine with no graphics chip."""
import os, sys, tempfile
def launch(p, kind):
    mac = sys.platform == 'darwin'
    if kind == 'chrome':
        return p.chromium.launch(channel='chrome', args=['--ignore-gpu-blocklist'] + (['--use-angle=metal', '--enable-gpu'] if mac else ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']))
    # Firefox wants a home folder it may write to, so it gets its own.
    home = {**os.environ, 'CFFIXED_USER_HOME': tempfile.mkdtemp()}
    os.makedirs(home['CFFIXED_USER_HOME'] + '/Library/Application Support')
    # Without a graphics chip Firefox only draws WebGL on a screen, so on Linux run it under xvfb-run.
    more = {'headless': False} if kind == 'firefox' and not mac else {}
    return getattr(p, kind).launch(env=home, **more)
