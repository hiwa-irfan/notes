"""Puts the parts in this folder together into the app: index.html, app.js, look.js and sw.js.

Run it from anywhere: python3 src/build.py
It needs only Python 3. The app itself has no packages.
"""
import base64, hashlib, pathlib, re

SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC.parent
NOTE = 'Built by src/build.py. Change the files in src/, not this one.'
read = lambda p: p.read_text(encoding='utf-8')
write = lambda name, text: (OUT / name).write_text(text, encoding='utf-8', newline='\n')

# The scripts share one scope, in the order of their numbers
parts = [read(p).rstrip('\n') for p in sorted((SRC / 'app').glob('*.js'))]
write('app.js', f"// {NOTE}\n'use strict';\n{{\n" + '\n'.join(parts) + '\n}\n')
write('look.js', f'// {NOTE}\n' + read(SRC / 'look.js'))


# The page: styles go inside it, and fonts go inside the styles
def font(m):
    return 'data:font/woff2;base64,' + base64.b64encode((SRC / 'fonts' / m[1]).read_bytes()).decode()


def style(m):
    return re.sub(r'fonts/([\w-]+\.woff2)', font, '\n' + read(SRC / 'styles' / m[1]))


page = re.sub(r'\{\{([\w-]+\.css)\}\}', style, read(SRC / 'page.html'))

# The browser may only talk to the sign-in helper that config.js names
helper = re.search(r"helper:\s*'(https://[a-zA-Z0-9.-]+)", read(OUT / 'config.js'))
write('index.html', page.replace('{{helper}}', ' ' + helper[1] if helper else ''))

# A new version number whenever anything in the app changes
h = hashlib.sha256()
for name in ['index.html', 'app.js', 'look.js', 'config.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png']:
    h.update((OUT / name).read_bytes())
w = hashlib.sha256()
for p in sorted((OUT / 'whisper').glob('*.*')):
    w.update(p.read_bytes())
write('sw.js', read(SRC / 'sw.js').replace('@@', h.hexdigest()[:10]).replace('%%', w.hexdigest()[:10]))
print(f'Built version {h.hexdigest()[:10]} from {len(parts)} scripts. Sign-in helper: {helper[1] if helper else "none"}')
