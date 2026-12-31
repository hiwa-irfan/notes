import os,re;CHROME=os.environ.get('CHROME') or None;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from fake_drive import *
# Hundreds of deleted notes that never reached Drive, a slow or hanging connection, and changing the folder in the middle of it
bad=0;er=[]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
SRC=open(ROOT+'/app.js').read().rstrip();SRC=SRC[:-1]+";window.T={get N(){return N},get BIN(){return BIN},add,saveNow,sync,SY,due,toBin,fromBin,wipeBin};}"
class Dr(Drive):
  hang=None;posts=0;refuse=False
  def handle(s,route):
    q=route.request
    if q.method=='POST' and 'uploadType' in q.url:s.posts+=1
    if s.refuse and q.method=='PATCH' and 'uploadType' in q.url:return route.fulfill(status=400,headers={'Access-Control-Allow-Origin':'*'},body='{}')
    if s.hang and re.search(s.hang,q.method+' '+q.url):return   # never answers
    return super().handle(route)
live=lambda D,f:[x for x in D.f.values() if x['name'].endswith('.md') and not x['trashed'] and f in x['parents']]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  def start(n=18):
    D=Dr();D.need=False;fold=D.put('Notes',mime=F);new=D.put('New place',mime=F)
    for i in range(n):D.put(f'n{i}.md',f'text {i}',parent=fold)
    c=b.new_context(service_workers='block',viewport={'width':390,'height':800},has_touch=True);D.wire(c);c.route('**/app.js',lambda r:r.fulfill(body=SRC,content_type='text/javascript'));g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(300)
    g.evaluate("""async f=>{const o=indexedDB.open('leaves',1);const d=await new Promise(r=>o.onsuccess=()=>r(o.result));const t=d.transaction('kv','readwrite').objectStore('kv');t.put({id:f,name:'Notes'},'folder');t.put({rt:'rt',email:'me@example.com'},'auth');await new Promise(r=>t.transaction.oncomplete=r);d.close()}""",fold);g.reload();g.wait_for_timeout(900);g.wait_for_function('n=>T.N.length===n&&!T.SY.run',arg=n);return D,fold,new,c,g
  W="()=>!T.SY.run"
  pick=lambda g,new,how:(g.evaluate("document.querySelector('[data-a=drive]').click()"),g.click('[data-y=pick]'),g.click(f'[data-fo={new}]'),g.wait_for_timeout(500),g.click('[data-y=use]'),g.click(f'[data-how={how}]'))
  many="async()=>{for(let i=0;i<391;i++)T.add({t:'',b:'unsent '+i,g:[],img:null,audio:null});await T.saveNow();await T.toBin(T.N.filter(n=>/^unsent/.test(n.b)))}"
  # 1 391 notes deleted before they ever reached Drive
  D,fold,new,c,g=start();c.set_offline(True);g.evaluate(many);D.posts=0;c.set_offline(False);g.evaluate("T.sync()");g.wait_for_timeout(300);g.wait_for_function(W,timeout=20000)
  ck('deleted notes that never reached Drive are not sent there',D.posts<3 and g.evaluate("T.BIN.filter(b=>!b.bs).length")==0,(D.posts,g.evaluate("T.BIN.filter(b=>!b.bs).length")));ck('they wait in Trash here',g.evaluate("T.BIN.length")==391)
  g.reload();g.wait_for_timeout(2500);ck('also after closing the app',g.evaluate("[T.BIN.length,T.N.length]")==[391,18],g.evaluate("[T.BIN.length,T.N.length]"));g.evaluate("T.fromBin(T.BIN.slice(0,2))");g.wait_for_timeout(2500);g.wait_for_function(W);ck('and a restored one goes to Drive',len(live(D,fold))==20,len(live(D,fold)))
  # 2 Deleted ones that are in Drive: counted, and closing the app doesn't start it over
  D,fold,new,c,g=start(400);g.evaluate("()=>{T.toBin(T.N.filter(n=>+n.b.trim().slice(5)>=18))}");g.evaluate("document.querySelector('[data-a=drive]').click()");seen=set()
  for _ in range(200):
    t=g.inner_text('.sys');m=re.search(r'Trash: (\d+) of (\d+)',t);m and seen.add((int(m[1]),int(m[2])));g.wait_for_timeout(40)
    if m and int(m[1])>100:break
  ck('Trash has a counter that moves',len(seen)>3 and len({x[1] for x in seen})==1,sorted(seen)[:9]);g.reload();g.wait_for_timeout(300);l=g.evaluate("T.BIN.filter(b=>!b.bs).length");ck('and goes on where it was',l<330,l);g.wait_for_timeout(1500);g.wait_for_function("()=>!T.SY.run&&!T.BIN.some(b=>!b.bs)",timeout=40000);ck('to the end',len(live(D,fold))==18,len(live(D,fold)))
  # 3 Changing the folder while a request hangs
  for how in('leave','copy'):
    D,fold,new,c,g=start();D.hang=r'PATCH.*fields=id';g.evaluate("()=>{T.toBin(T.N.slice(0,3))}");g.wait_for_timeout(4000);ck('it hangs',g.evaluate("T.SY.run"),g.evaluate("[T.SY.err,T.SY.bad,T.BIN.map(b=>[b.f,b.bs])]"));pick(g,new,how);g.wait_for_timeout(300);ck(how+': says something at once',re.search('Changing to New place',g.inner_text('#syb')),g.inner_text('#syb')[:200]);g.wait_for_timeout(3600)
    if how=='leave':ck('and what is left',re.search(r'Notes first\. 3 left',g.inner_text('#syb')),g.inner_text('#syb')[:200])
    D.hang=None;ok=True
    if how=='leave':g.click('#fwx');g.wait_for_timeout(4200);ck('cancel keeps the old folder',g.evaluate("[T.SY.folder.name,T.SY.stop,T.N.length]")==['Notes',False,15],g.evaluate("[T.SY.folder.name,T.SY.stop,T.N.length]"));g.click('[data-y=pick]');g.click(f'[data-fo={new}]');g.wait_for_timeout(500);g.click('[data-y=use]');g.click('[data-how=leave]')
    try:g.wait_for_function("()=>T.SY.folder.name==='New place'",timeout=9000)
    except Exception:ok=False
    g.wait_for_timeout(2500);g.wait_for_function(W);r=g.evaluate("[T.N.length,T.N.filter(T.due).length,T.SY.err]");ck(how+': then it changes',ok and r==[0 if how=='leave' else 15,0,''] and len(live(D,new))==r[0],(ok,r,len(live(D,new))));ck('nothing is lost in the old one',len(live(D,fold))==(15 if how=='leave' else 18),len(live(D,fold)))
  # 4 A change Drive refuses is never dropped by leaving
  D,fold,new,c,g=start();D.refuse=True;g.evaluate("()=>{T.N[0].b='precious words';T.N[0].at=Date.now();return T.saveNow()}");pick(g,new,'leave');g.wait_for_timeout(2500);r=g.evaluate("[T.SY.folder.name,T.N.some(n=>n.b==='precious words'),T.SY.err]");ck('words Drive refused stay here',r[:2]==['Notes',True],r)
print(er[:3]);bad+=len(er);print('FAILS',bad)
