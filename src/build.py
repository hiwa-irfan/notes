"""Puts the parts in this folder together into the app: index.html, app.js, look.js and sw.js.

Run it from anywhere: python3 src/build.py
It needs Python 3 and Node. The first time, run: npm ci --prefix src
That gets esbuild, which makes the code small, and TypeScript, which checks it. The app itself has no packages.
"""
import hashlib, pathlib, re, shutil, subprocess, sys

SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC.parent
NOTE = 'Built by src/build.py. Change the files in src/, not this one.'
read = lambda p: p.read_text(encoding='utf-8')
write = lambda name, text: (OUT / name).write_text(text, encoding='utf-8', newline='\n')

TOOL = SRC / 'node_modules' / 'esbuild' / 'bin' / 'esbuild'
if not TOOL.exists():
    sys.exit('esbuild is missing. Run this first: npm ci --prefix src')


def tool(text, *args):
    r = subprocess.run([str(TOOL), '--log-level=warning', '--charset=utf8', *args], input=text, capture_output=True, encoding='utf-8')
    if r.returncode or r.stderr:
        sys.exit(r.stderr or 'esbuild stopped')
    return r.stdout


# Takes out spaces and comments. Names stay as they are, so an error message still says where it is, and the tests can reach in.
SMALL = ['--minify-whitespace', '--minify-syntax', '--target=es2022,safari16.4,chrome111']
small = lambda text: tool(text, '--loader=js', *SMALL).rstrip('\n')


def part(p):
    text = read(p).rstrip('\n')
    # TypeScript is only for checking. Here the types are taken out again, and nothing else changes.
    return tool(text, '--loader=ts', '--target=esnext').rstrip('\n') if p.suffix == '.ts' else text


# The scripts share one scope, in the order of their numbers
parts = [part(p) for p in sorted((SRC / 'app').glob('*.[jt]s')) if not p.name.endswith('.d.ts')]
write('app.js', f'// {NOTE}\n' + small("'use strict';\n{\n" + '\n'.join(parts) + '\n}\n') + '\n')
write('look.js', f'// {NOTE}\n' + small(read(SRC / 'look.js')) + '\n')

# Fonts are files of their own. A device gets them once, and again only when one of them changes.
shutil.rmtree(OUT / 'fonts', ignore_errors=True)
shutil.copytree(SRC / 'fonts', OUT / 'fonts')
fonts = sorted((SRC / 'fonts').glob('*.woff2'))
t = hashlib.sha256()
for p in fonts:
    t.update(p.name.encode() + p.read_bytes())


# The page, with its styles inside it
def style(m):
    return tool(read(SRC / 'styles' / m[1]), '--loader=css', *SMALL).rstrip('\n')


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
write('sw.js', read(SRC / 'sw.js').replace('@@', h.hexdigest()[:10]).replace('%%', w.hexdigest()[:10]).replace('~~', t.hexdigest()[:10]).replace("'fonts*'", ', '.join(f"'fonts/{p.name}'" for p in fonts)))
print(f'Built version {h.hexdigest()[:10]} from {len(parts)} scripts. Sign-in helper: {helper[1] if helper else "none"}')
