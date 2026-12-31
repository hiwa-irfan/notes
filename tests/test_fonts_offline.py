import os,shutil,subprocess,tempfile,time;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
# Fonts are files of their own: there without internet, fetched once, and kept when a new version of the app arrives
bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:300],flush=True);bad+=not c
S=tempfile.mkdtemp()+'/app/';ig=shutil.ignore_patterns('.git','docs','src','tests')
OLD=os.environ.get('OLD') # a folder with an earlier version, to try the step from that one
shutil.copytree(OLD or ROOT,S,ignore=ig);log=open(S+'../log','w');P=subprocess.Popen(['python3','-m','http.server','8817'],cwd=S,stdout=-3,stderr=log);time.sleep(1)
got=lambda:[l.split('"')[1].split()[1] for l in open(S+'../log') if '.woff2' in l]
ALL="Promise.all(['Google Sans L','Literata L','Courier L','Vazirmatn L'].map(f=>document.fonts.load('16px \"'+f+'\"',f[0]=='V'?'سلام':'Hello').then(x=>x.length&&x.every(y=>y.status=='loaded')))).then(a=>a.every(Boolean))"
with sync_playwright() as p:
  c=p.chromium.launch(executable_path=CHROME).new_context(viewport={'width':375,'height':780});g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8817/');g.wait_for_timeout(2500)
  g.click('.bot [data-a=write]');g.click('[data-w=new]');g.click('#et');g.keyboard.type('A note from before');g.wait_for_timeout(700)
  if OLD:
    shutil.rmtree(S);shutil.copytree(ROOT,S,ignore=ig);os.utime(S+'sw.js');P.kill();P.wait();P=subprocess.Popen(['python3','-m','http.server','8817'],cwd=S,stdout=-3,stderr=log);time.sleep(1)
  else:
    q=S+'sw.js';w=open(q).read();open(q,'w').write(w.replace("'leaves-","'leaves-x",1))
  g.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())");g.wait_for_timeout(3500);ck('update offered','new version' in g.inner_text('#toast'),g.inner_text('#toast'));g.click('#toast button');g.wait_for_timeout(2000)
  F=[f for f in got()];n=len(os.listdir(ROOT+'/fonts'));k=g.evaluate("caches.keys().then(async k=>{const o={};for(const x of k)o[x]=(await(await caches.open(x)).keys()).length;return o})");ck('one store of fonts, all in it',[v for x,v in k.items() if x.startswith('lv-fonts')]==[n],k);ck('one version of the app',sum(x.startswith('leaves-') for x in k)==1,k)
  a=len(got());P.kill();c.set_offline(True);g.reload();g.wait_for_timeout(1500);ck('opens offline, note still there',g.locator('.card',has_text='A note from before').count()==1);ck('fonts offline',g.evaluate(ALL)==True);ck('letters are in the chosen font',g.evaluate("document.fonts.check('16px \"Google Sans L\"')"))
  ck('each font was fetched once for keeping',OLD or max(F.count(f) for f in set(F))<=2,F);ck('no errors',not er,er);g.screenshot(path='fonts.png')
P.kill();print('FAILS',bad)
