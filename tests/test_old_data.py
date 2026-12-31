import os,subprocess,shutil;CHROME=os.environ.get('CHROME') or None;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from fake_drive import *
# Someone comes from an older version, with notes, tags, Trash and unsent changes on the device: all of it must still be there
bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
git=lambda *a:subprocess.run(['git','-C',ROOT,*a],capture_output=True)
OLD=[c for c in('3aeda50','219b0c0','e8b27ec','859911b') if git('cat-file','-e',c).returncode==0]
if not OLD:print('no older versions here, nothing to test')
HK=lambda s:s.rstrip()[:-1]+";window.T={get N(){return N},get BIN(){return BIN},save,saveNow,draw,sync,SY,due,toBin};}"
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for v in OLD:
    D=Drive();D.need=False;fold=D.put('Notes',mime=F);er=[]
    for i in range(20):D.put(f'n{i}.md',f'---\ntags: [poem, sea{", gone" if i==5 else ""}]\n---\n\ntext {i}',parent=fold)
    c=b.new_context(service_workers='block',viewport={'width':390,'height':800});D.wire(c);cur=[v]
    def srv(route):
      n=urlparse(route.request.url).path.lstrip('/') or 'index.html'
      if cur[0]:
        d=git('show',f'{cur[0]}:{n}').stdout
      else:d=open(ROOT+'/'+n,'rb').read() if os.path.isfile(ROOT+'/'+n) else b''
      if n=='app.js':d=HK(d.decode()).encode()
      t={'js':'text/javascript','html':'text/html','json':'application/json','css':'text/css'}.get(n.split('.')[-1],'application/octet-stream');route.fulfill(status=200 if d else 404,body=d,content_type=t)
    c.route(re.compile(r'http://localhost:8821/(?!config\.js).*'),srv);g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(e.stack[:300]))
    g.goto('http://localhost:8821/');g.wait_for_timeout(400)
    g.evaluate("""async f=>{const o=indexedDB.open('leaves',1);const d=await new Promise(r=>o.onsuccess=()=>r(o.result));const t=d.transaction('kv','readwrite').objectStore('kv');t.put({id:f,name:'Notes'},'folder');t.put({rt:'rt',email:'me@example.com'},'auth');await new Promise(r=>t.transaction.oncomplete=r);d.close()}""",fold);g.reload();g.wait_for_timeout(2500)
    ok=g.evaluate("T.N.length")==20;g.evaluate("T.toBin(T.N.filter(n=>/^text [01]$/.test(n.b.trim())))");g.wait_for_timeout(3500);c.set_offline(True);g.evaluate("()=>{const n=T.N.find(n=>n.b.trim()==='text 7');n.b='text 7 changed offline';n.at=Date.now();n.g.push('mine');return T.saveNow()}");g.wait_for_timeout(300);c.set_offline(False)
    cur[0]=None;g.reload();g.wait_for_timeout(3500);r=g.evaluate("[T.N.length,T.BIN.length,T.N.some(n=>n.b==='text 7 changed offline'&&n.g.includes('mine')),T.N.filter(T.due).length,T.SY.err]");ck(f'from {v}: everything is there',ok and r==[18,2,True,0,''],(ok,r));dr=[f for f in D.f.values() if f['name'].endswith('.md') and f['parents']==[fold] and not f['trashed']];ck('and in Drive once, with the offline words',len(dr)==18 and any(b'changed offline' in f['data'] for f in dr),len(dr))
    for t in('index','map','stats','notes'):g.evaluate(f"document.querySelector('[data-v={t}]').click()");g.wait_for_timeout(300)
    ck('no errors',not er,er[:2]);c.close()
print('FAILS',bad)
