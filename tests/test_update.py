import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
import shutil,subprocess,time,re
import tempfile;S=tempfile.mkdtemp()+'/app/';shutil.copytree(ROOT,S,ignore=shutil.ignore_patterns('.git','docs','src','tests'))
P=subprocess.Popen(['python3','-m','http.server','8816'],cwd=S,stdout=-3,stderr=-3);time.sleep(1)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME);c=b.new_context(viewport={'width':375,'height':780});g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));U='http://localhost:8816/'
  g.goto(U);g.wait_for_timeout(2500);print('no update message on first visit',g.is_hidden('#toast'))
  g.click('.bot [data-a=write]');g.click('[data-w=new]');g.click('#et');g.keyboard.type('Half written');g.wait_for_timeout(400)
  f=S+'app.js';t=open(f).read();open(f,'w').write(t+'\n;window.NEWV=2;');q=S+'sw.js';w=open(q).read();open(q,'w').write(re.sub("leaves-[0-9a-f]+'","leaves-zzz'",w))
  g.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())");g.wait_for_timeout(2500);print('update offered',g.inner_text('#toast').replace('\n',' | '),'| still old:',g.evaluate('window.NEWV'));g.click('#toast button');g.wait_for_timeout(2000);print('new version',g.evaluate('window.NEWV'),'note kept',g.locator('.card',has_text='Half written').count());print('old cache gone',g.evaluate("caches.keys().then(k=>k.join())"))
  c.set_offline(True);g.reload();g.wait_for_timeout(1500);print('new one opens offline',g.evaluate('window.NEWV'),er)
P.kill()
