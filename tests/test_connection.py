import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
from fuzz_two_devices import SRC
import base64;PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGNk+M9Qz0AEYBxVSF+FAAhKDveksOjmAAAAAElFTkSuQmCC')
import time,random,json
U='http://localhost:8821/';er=[];bad=0
def ck(n,c,x=''):
  global bad
  print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:600],flush=True);bad+=not c
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME,args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
  def dev(D,fold,name='Notes',ctx=None,w=1366,h=860,seed=None):
    c=ctx or b.new_context(viewport={'width':w,'height':h},service_workers='block',permissions=['microphone']);
    if not ctx:D.wire(c);c.route('**/app.js',lambda r:r.fulfill(body=SRC,content_type='text/javascript'))
    g=c.new_page();g.on('pageerror',lambda e:er.append(e.stack[:500]));g.goto(U);g.wait_for_function('window.T')
    if not ctx and fold:
      g.evaluate("""async([f,n])=>{const o=indexedDB.open('leaves',1);const d=await new Promise(r=>o.onsuccess=()=>r(o.result));const t=d.transaction('kv','readwrite').objectStore('kv');t.put({id:f,name:n},'folder');t.put({rt:'rt',email:'me@example.com'},'auth');await new Promise(r=>t.transaction.oncomplete=r);d.close()}""",[fold,name]);g.reload();g.wait_for_function('window.T');g.wait_for_timeout(1200)
    return c,g
  new=lambda:(lambda D:(D,D.put('Notes',mime=F)))(Drive())
  SY="T.saveNow().then(()=>T.sync())"
  def syn(g,n=1):
    for _ in range(n):g.evaluate(SY);g.wait_for_timeout(700)
  # 1 text survives the trip to a file and back, whatever it is
  D,f=new();D.need=False;c,g=dev(D,f)
  r=g.evaluate(r"""()=>{const bits=['---','\n---\n','title: x','#','# H','"','\\','\u0000x','😀','ڕۆژ','عربي','日本','[[a]]','- [ ] t','\t','tags: [a]','<b>','`c`','  ',': ','\n\n','|','%','&amp;','👨‍👩‍👧'];const R=n=>Math.floor(Math.random()*n),mk=k=>Array.from({length:R(k)},()=>bits[R(bits.length)]).join(R(2)?' ':'');const out=[];for(let i=0;i<4000;i++){const n={id:'x',t:mk(4).replace(/[\n\u0000]/g,' ').trim(),b:mk(14).replace(/\u0000/g,'').trim(),g:['a','ü-b'].slice(R(3)),at:1.7e12+i*1000,made:1.6e12,pin:R(2),fm:R(2)?'aliases: [q]\nnested:\n  - one\n  two: 3':''};const fn=(n.t.replace(/[\\/:*?"<>|#^\[\]]/g,' ').trim()||'Note')+'.md',o=T.fromText(T.toText(n,fn),fn);if(o.t!==n.t||o.b!==n.b||o.g.join()!==n.g.join()||!!o.pin!==!!n.pin||o.fm!==n.fm||o.at!==n.at||o.made!==n.made)out.push([n,o])}return out.slice(0,2).concat(out.length)}""");ck('4000 odd notes survive file and back',r==[0],json.dumps(r,ensure_ascii=False))
  # 2 strange titles all reach Drive under legal, different names
  for t in ['a/b\\c:d*e?"<>|','....','','CON','x'*300,'Same','Same','same','😀🔥','عنوان طويل','#tag [x]','  spaced  ',"it's & \"q\""]:g.evaluate("t=>T.add({t,b:'body of '+t})",t)
  syn(g,3);ns=[x['name'] for x in D.f.values() if x['name'].endswith('.md')];ck('strange titles',len(ns)==13 and len({n.lower() for n in ns})==13 and not any(ch in n for n in ns for ch in '/\\:*?"<>|'),ns)
  # 3 hostile text
  X='<img src=x onerror=window.P=1><script>window.P=1</script>[[<b onclick=window.P=1>x</b>]] #a"onx=1 `</code><svg onload=window.P=1>`'
  g.evaluate("x=>{T.add({t:x,b:x+'\\n- [ ] '+x+'\\n# '+x,g:['q']});T.draw()}",X);D.put('ev"il\'<img src=x onerror=window.P=1>.md','---\ntags: ["<img src=x onerror=window.P=1>"]\n---\n'+X,parent=f);syn(g,2)
  for v in('index','map','notes'):g.evaluate(f"document.querySelector('[data-v={v}]').click()");g.wait_for_timeout(500)
  g.locator('.card',has_text='onerror').first.click();g.wait_for_timeout(400);ck('hostile text does nothing',g.evaluate('window.P')is None and g.locator('#v img[src=x]').count()==0);g.click('[data-a=close]');c.close()
  # 4 recording cut off by a crash comes back
  D,f=new();D.need=False;c,g=dev(D,f);g.click('.acts [data-a=talk]');g.wait_for_timeout(4600);g.close();time.sleep(4.2);g=dev(D,f,ctx=c)[1];g.wait_for_timeout(1500);r=g.evaluate("T.N.map(n=>[n.t,n.audio])");ck('cut-off recording comes back',len(r)==1 and 'saved after a stop' in r[0][0],r)
  dur=g.evaluate("""async()=>{const n=T.N[0],o=indexedDB.open('leaves',1),d=await new Promise(r=>o.onsuccess=()=>r(o.result)),b=await new Promise(r=>{const q=d.transaction('media').objectStore('media').get(n.audio.n);q.onsuccess=()=>r(q.result)});const k=await new Promise(r=>{const q=d.transaction('media').objectStore('media').getAllKeys();q.onsuccess=()=>r(q.result)});const a=await new AudioContext().decodeAudioData(b.b);return [a.duration,k]}""");ck('and it plays',dur[0]>2,dur);ck('pieces cleaned up',len(dur[1])==1,dur[1])
  # escape keeps, cancel drops
  g.click('.acts [data-a=talk]');g.wait_for_timeout(1500);g.keyboard.press('Escape');g.wait_for_timeout(1500);ck('back or Escape keeps the recording',len(g.evaluate("T.N"))==2);g.keyboard.press('Escape');g.wait_for_timeout(400);g.click('.acts [data-a=talk]');g.wait_for_timeout(1500);g.click('#rx');g.wait_for_timeout(900);ck('Cancel drops it',len(g.evaluate("T.N"))==2)
  # 5 a 9 MB recording
  g.evaluate("()=>{T.add({t:'Long talk',audio:new Blob([new Uint8Array(9e6)],{type:'audio/mp4'})})}");g.wait_for_timeout(500);syn(g,3);v=[x for x in D.f.values() if x['name'].endswith('.m4a')];ck('9 MB recording uploads',len(v)==1 and len(v[0]['data'])==9000000 and ('PUT','resume') in D.log,[(x['name'],len(x['data'])) for x in v])
  # 6 folder in the trash: nothing is touched here, and it recovers
  n0=len(g.evaluate("T.N"));D.f[f]['trashed']=True;keep=[x for x in D.f.values() if f in x['parents']]
  for x in keep:x['trashed']=True
  syn(g,2);ck('trashed folder leaves notes alone',len(g.evaluate("T.N"))==n0 and g.evaluate("T.SY.err")=='nofold',g.evaluate("[T.SY.err,T.N.length]"));g.screenshot(path='g1.png')
  D.f[f]['trashed']=False
  for x in keep:x['trashed']=False
  syn(g,2);ck('and carries on after restoring',g.evaluate("T.SY.err")=='' and len(g.evaluate("T.N"))==n0,g.evaluate("[T.SY.err,T.N.length]"))
  # 7 delete here, restore in Drive, delete again
  i=g.evaluate("(()=>{const n=T.N.find(n=>n.t==='Long talk');T.rm(n.id);return n.f})()");g.wait_for_timeout(7500);syn(g,2);ck('deleted',D.f[i]['trashed']);D.f[i]['trashed']=False;g.reload();g.wait_for_function('window.T');g.wait_for_timeout(1000);syn(g,1);ck('restored in Drive comes back',any(n['t']=='Long talk' for n in g.evaluate("T.N")));g.evaluate("T.rm(T.N.find(n=>n.t==='Long talk').id)");g.wait_for_timeout(7500);syn(g,2);ck('and can be deleted again',D.f[i]['trashed']);c.close()
  # 8 expired and refused sign-ins
  D,f=new();D.need=False;c,g=dev(D,f);g.evaluate("T.SY.exp=0");g.evaluate("T.add({t:'After an hour',b:'x'})");syn(g,2);ck('renews itself after an hour',len(D.named('After an hour.md'))==1)
  D.need=True;D.secret='no';g.evaluate("T.SY.exp=0;T.add({t:'While signed out',b:'x'})");syn(g,2);ck('keeps writing while signed out',g.evaluate("T.SY.err") in('secret','auth') and any(n['t']=='While signed out' for n in g.evaluate("T.N")),g.evaluate("T.SY.err"));D.need=False;g.evaluate("T.SY.err=''");syn(g,2);ck('sends it once signed in',len(D.named('While signed out.md'))==1)
  # 9 two tabs of the app
  g2=dev(D,f,ctx=c)[1];g2.wait_for_timeout(800);g.evaluate("()=>{T.add({t:'From tab one',b:'one'});T.draw()}");g.wait_for_timeout(900);ck('second tab sees it',any(n['t']=='From tab one' for n in g2.evaluate("T.N")))
  for q,h in((g,'left'),(g2,'right')):
    for k in range(6):q.evaluate("([h,k])=>{const n=T.N.find(n=>n.t==='From tab one');n.b+=' '+h+k;n.at=Date.now();T.save()}",[h,k]);q.wait_for_timeout(350)
  for k in range(3):syn(g);syn(g2)
  d=D.named('From tab one.md');ck('two tabs, one file, all words',len(d)==1 and all(w+str(k) in d[0]['data'].decode() for w in('left','right') for k in range(6)),[x['data'].decode() for x in d]);ck('both tabs agree',g.evaluate("T.N.map(n=>n.t+n.b).sort().join()")==g2.evaluate("T.N.map(n=>n.t+n.b).sort().join()"));g2.close()
  # 10 changing folder
  o=D.put('Other place',mime=F);D.put('Already there.md','hi',parent=o)
  def move(how):
    g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(250);g.click('[data-y=pick]');g.wait_for_timeout(500);g.locator('[data-fo]',has_text='Other place' if how!='back' else 'Notes').click();g.wait_for_timeout(400);g.click('[data-y=use]');g.wait_for_timeout(300);g.screenshot(path='g2.png');g.click('[data-how=leave]' if how!='copy' else '[data-how=copy]');g.wait_for_timeout(2500);g.click('[data-y=x]');g.wait_for_timeout(300)
  before=len([x for x in D.f.values() if f in x['parents'] and not x['trashed']]);move('leave');ck('leave them there',[n['t'] for n in g.evaluate("T.N")]==['Already there'] and before==len([x for x in D.f.values() if f in x['parents'] and not x['trashed']]),g.evaluate("T.N.map(n=>n.t)"));move('back');ck('and back again',len(g.evaluate("T.N"))==3,g.evaluate("T.N.map(n=>n.t)"));move('copy');syn(g,3);ck('or copy them',len([x for x in D.f.values() if o in x['parents'] and x['name'].endswith('.md') and not x['trashed']])==4 and before==len([x for x in D.f.values() if f in x['parents'] and not x['trashed']]),[(x['name'],x['parents']) for x in D.f.values()]);c.close()
  print('errors',er[:3]);print('FAILS',bad)
