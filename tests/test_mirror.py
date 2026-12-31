import os,json,io,zipfile,random;CHROME=os.environ.get('CHROME') or None;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from fake_drive import *
# Two devices with one Drive: what is deleted stays deleted, wherever you did it, and signing out on one leaves the other signed in
bad=0;er=[]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
SRC=open(ROOT+'/app.js').read().rstrip();SRC=SRC[:-1]+";window.T={get N(){return N},get BIN(){return BIN},add,save,saveNow,draw,sync,SY,due,toBin,fromBin,wipeBin,bringIn,useFolder,token};}"
class Dr(Drive):
  revoked=False;odd=None;rate=0;lose=False;hold=False
  def handle(s,route):
    rq=route.request;u=rq.url;H={'Access-Control-Allow-Origin':'*'}
    if 'oauth2.googleapis.com' in u:
      if 'revoke' in u:s.revoked=True
      elif s.revoked and 'refresh_token' in (rq.post_data or '') and 'authorization_code' not in (rq.post_data or ''):return route.fulfill(status=400,headers=H,body='{"error":"invalid_grant"}')
      elif s.odd:return route.fulfill(status=s.odd[0],headers=H,body=s.odd[1])
    if s.rate and rq.method=='PATCH' and b'"trashed":true' in (rq.post_data_buffer or b''):
      # Google asks to slow down, again and again
      s.n=getattr(s,'n',0)+1
      if s.n<=s.rate:return route.fulfill(status=403,headers=H,body='{"error":{"errors":[{"reason":"userRateLimitExceeded"}]}}')
    if s.lose and rq.method=='POST' and 'uploadType=multipart' in u:
      class W:
        request=rq
        def fulfill(self,**k):route.abort()
        def abort(self,*a):route.abort()
      return super().handle(W())
    return super().handle(route)
def dev(b,D,fold,name='Notes'):
  c=b.new_context(service_workers='block',viewport={'width':1200,'height':800});D.wire(c);c.route('**/app.js',lambda r:r.fulfill(body=SRC,content_type='text/javascript'));g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(300)
  g.evaluate("""async ([f,nm])=>{const o=indexedDB.open('leaves',1);const d=await new Promise(r=>o.onsuccess=()=>r(o.result));const t=d.transaction('kv','readwrite').objectStore('kv');t.put({id:f,name:nm},'folder');t.put({rt:'rt',email:'me@example.com'},'auth');await new Promise(r=>t.transaction.oncomplete=r);d.close()}""",[fold,name]);g.reload();g.wait_for_timeout(900);return g
def syn(g,k=1):
  for _ in range(k):
    g.evaluate("async()=>{const w=t=>new Promise(r=>setTimeout(r,t));while(T.SY.run)await w(30);T.sync();await w(60);for(let i=0;i<900&&T.SY.run;i++)await w(30)}")
B=lambda g:sorted(g.evaluate("T.N.map(n=>n.b.trim())"))
live=lambda D,fold:[f for f in D.f.values() if f['name'].endswith('.md') and not f['trashed'] and fold in f['parents']]
def fresh(n=0):
  D=Dr();D.need=False;fold=D.put('Notes',mime=F)
  for i in range(n):D.put(f'n{i}.md',f'text {i}',parent=fold)
  return D,fold
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  # 1 Signing out here leaves the other device signed in
  D,fold=fresh(3);a=dev(b,D,fold);m=dev(b,D,fold);syn(a);syn(m);a.evaluate("document.querySelector('[data-a=drive]').click()");a.wait_for_timeout(200);a.click('[data-y=out]');a.wait_for_timeout(400)
  m.evaluate("T.SY.at='';T.SY.exp=0");D.put('new.md','after the sign-out',parent=fold);syn(m);ck('signing out on one device leaves the other signed in',m.evaluate("T.SY.err")=='' and 'after the sign-out' in B(m),m.evaluate("T.SY.err"));ck('and this one is signed out',a.evaluate("T.SY.err")=='auth')
  # 2 An odd answer is not a sign-out
  for st,bo in((403,'<html>blocked'),(400,'{"error":"temporarily_unavailable"}'),(503,'')):
    D.odd=(st,bo);m.evaluate("T.SY.at='';T.SY.exp=0");syn(m);ck(f'answer {st} does not sign you out',m.evaluate("T.SY.err")!='auth',m.evaluate("T.SY.err"));D.odd=None
  syn(m);ck('and it goes on by itself',m.evaluate("T.SY.err")=='');D.revoked=True;m.evaluate("T.SY.at='';T.SY.exp=0");syn(m);ck('a real sign-out is still seen',m.evaluate("T.SY.err")=='auth')
  # 3 Deleted and changed in Drive: the same on both devices
  D,fold=fresh(12);a=dev(b,D,fold);m=dev(b,D,fold);syn(a);syn(m);L=live(D,fold);L[0]['trashed']=True;del D.f[L[1]['id']];D.edit(L[2]['id'],'changed in Drive');L[3]['parents']=['root'];syn(a);syn(m);w=sorted(['changed in Drive']+[f'text {i}' for i in range(4,12)])
  ck('deleted, moved away and changed in Drive shows on both',B(a)==w and B(m)==w,(B(a),B(m)));syn(a,2);syn(m,2);ck('and nothing goes back up',len(live(D,fold))==9,len(live(D,fold)))
  # 4 Delete in the app
  a.evaluate("T.toBin(T.N.slice(0,4))");a.wait_for_timeout(200);syn(a);syn(m);syn(a);ck('deleted in the app: gone on both',len(B(a))==5 and len(B(m))==5 and len(live(D,fold))==5,(len(B(a)),len(B(m)),len(live(D,fold))))
  # 4b Deleted here, and given a new title there before that device heard of it: the change wins, once, and nothing else returns
  D,fold=fresh(5);a=dev(b,D,fold);m=dev(b,D,fold);syn(a);syn(m);m.context.set_offline(True);a.evaluate("T.toBin(T.N.filter(n=>/text [01]$/.test(n.b.trim())))");a.wait_for_timeout(200);syn(a)
  m.evaluate("()=>{const n=T.N.find(n=>n.b.trim()==='text 0');n.t='New title';n.at=Date.now();return T.saveNow()}");m.context.set_offline(False);syn(m,2);syn(a,2);w=['text 0','text 2','text 3','text 4'];ck('renamed elsewhere without knowing: kept once, the other stays deleted',B(a)==w and B(m)==w and len(live(D,fold))==4,(B(a),B(m),len(live(D,fold))))
  # 4c Deleted before it ever reached Drive: it isn't sent there just to be deleted, also not after closing the app
  for how in('stays in Trash','deleted for good','restored'):
    D,fold=fresh(1);a=dev(b,D,fold);syn(a);a.context.set_offline(True);a.evaluate("async()=>{T.add({t:'Never sent',b:'never sent words',g:[],img:null,audio:null});await T.saveNow();await T.toBin(T.N.filter(n=>n.b==='never sent words'))}")
    D.lose=True;a.context.set_offline(False);syn(a);sent=any(b'never sent' in f['data'] for f in D.f.values());a.reload();a.wait_for_timeout(900);D.lose=False;here=a.evaluate("T.BIN.length")
    if how!='stays in Trash':a.evaluate("k=>T[k](T.BIN.slice())",'wipeBin' if how=='deleted for good' else 'fromBin')
    syn(a,3);m=dev(b,D,fold);syn(m,2);w=['never sent words','text 0'] if how=='restored' else ['text 0'];al=[f for f in D.f.values() if b'never sent' in f['data'] and not f['trashed']]
    ck('deleted before it was sent: '+how,not sent and here==1 and B(a)==w and B(m)==w and len(live(D,fold))==len(w) and len(al)==(how=='restored'),(sent,here,B(a),B(m),len(live(D,fold)),len(al)))
  # 5 Many deleted for good while Google asks to slow down
  D,fold=fresh(14);a=dev(b,D,fold);syn(a);D.rate=20;a.evaluate("async()=>{const L=T.N.slice();await T.toBin(L);await T.wipeBin(L)}");syn(a,3);D.rate=0;syn(a,2);a.reload();a.wait_for_timeout(900);syn(a);ck('deleted for good stays deleted',B(a)==[] and not live(D,fold),(len(B(a)),len(live(D,fold))))
  # 6 The answer to an upload got lost, and the file was deleted in Drive before the next try
  for n in(2,40):
    D,fold=fresh();a=dev(b,D,fold);syn(a);D.lose=True;a.evaluate("n=>{for(let i=0;i<n;i++)T.add({t:'Lost '+i,b:'lost text '+i,g:[],img:null,audio:null});T.saveNow()}",n);a.wait_for_timeout(300);syn(a,1);D.lose=False;up=live(D,fold)
    for f in up:f['trashed']=True
    k=len(up);syn(a,3);a.wait_for_timeout(300);syn(a);ck(f'{n} new notes: {k} deleted in Drive stay deleted',k>0 and len(B(a))==n-k and len(live(D,fold))==n-k,(k,len(B(a)),len(live(D,fold))))
  # but words written since are kept
  D,fold=fresh();a=dev(b,D,fold);syn(a);D.lose=True;a.evaluate("()=>{T.add({t:'X',b:'first',g:[],img:null,audio:null});return T.saveNow()}");a.wait_for_timeout(200);syn(a);D.lose=False
  for f in live(D,fold):f['trashed']=True
  a.evaluate("()=>{T.N[0].b='first and more';T.N[0].at=Date.now();return T.saveNow()}");syn(a,3);ck('words written after that are kept',B(a)==['first and more'] and len(live(D,fold))==1,(B(a),len(live(D,fold))))
  # Deleted in the app right after the answer got lost, at once or after closing the app, with a second device that already has it
  for how in('stay','close','wipe','undo'):
    D,fold=fresh();a=dev(b,D,fold);m=dev(b,D,fold);syn(a);D.lose=True;a.evaluate("()=>{T.add({t:'Y',b:'only here',g:[],img:null,audio:null});return T.saveNow()}");a.wait_for_timeout(200);syn(a);up=len(live(D,fold));syn(m);D.lose=False
    a.evaluate("async()=>{await T.toBin(T.N.slice())}")
    if how=='close':a.reload();a.wait_for_timeout(900)
    if how=='wipe':a.evaluate("async()=>{await T.wipeBin(T.BIN.slice())}")
    if how=='undo':a.evaluate("async()=>{await T.fromBin(T.BIN.slice())}")
    syn(a,3);syn(m,2);syn(a);k=1 if how=='undo' else 0;ck(f'lost answer, then deleted ({how})',up==1 and len(B(a))==k and len(B(m))==k and len(live(D,fold))==k,(up,B(a),B(m),len(live(D,fold))))
  # Restored after its file was already gone from Drive: it goes up again
  D,fold=fresh(3);a=dev(b,D,fold);syn(a);a.evaluate("async()=>{await T.toBin(T.N.slice(0,1))}")
  for f in list(D.f.values()):
    if f['name'].endswith('.md') and a.evaluate("i=>T.BIN.some(b=>b.f===i)",f['id']):del D.f[f['id']]
  syn(a,2);a.evaluate("async()=>{await T.fromBin(T.BIN.slice())}");syn(a,2);ck('a restored note reaches Drive again',len(B(a))==3 and len(live(D,fold))==3,(len(B(a)),len(live(D,fold))))
  # Restored and deleted again at once
  D,fold=fresh(3);a=dev(b,D,fold);m=dev(b,D,fold);syn(a);syn(m);a.evaluate("async()=>{await T.toBin(T.N.slice(0,2))}");syn(a);syn(m);a.evaluate("async()=>{const L=T.BIN.slice();await T.fromBin(L);T.sync();await new Promise(r=>setTimeout(r,60));await T.toBin(L)}");a.wait_for_timeout(500);syn(a,2);syn(m,2);ck('restored and deleted again: gone on both',len(B(a))==1 and len(B(m))==1 and len(live(D,fold))==1,(len(B(a)),len(B(m)),len(live(D,fold))))
  # 7 The whole folder was deleted, and another one is chosen
  for how in('leave','copy'):
    D,fold=fresh(6);a=dev(b,D,fold);syn(a);a.evaluate("()=>{T.N[0].b='changed here';T.N[0].at=Date.now();return T.saveNow()}");D.f[fold]['trashed']=True;syn(a);ck('says the folder is gone',a.evaluate("T.SY.err")=='nofold');nw=D.put('Fresh',mime=F);D.put('own.md','from the new folder',parent=nw)
    a.evaluate("document.querySelector('[data-a=drive]').click()");a.wait_for_timeout(200);a.click('[data-y=pick]');a.wait_for_timeout(400);a.click(f'[data-fo={nw}]');a.wait_for_timeout(400);a.click('[data-y=use]');a.wait_for_timeout(400);a.screenshot(path='mi_'+how+'.png');a.click(f'[data-how={how}]');a.wait_for_timeout(1500);syn(a,2)
    ck(f'folder gone, {how}',(B(a)==['from the new folder'] and len(live(D,nw))==1) if how=='leave' else (len(B(a))==7 and len(live(D,nw))==7),(B(a),len(live(D,nw))))
  # 8 The app is closed right after deleting a lot
  D,fold=fresh(300);a=dev(b,D,fold);syn(a);ko=[]
  for t in(0,1,2,4,7,12,20,35):
    n0=len(B(a));a.evaluate("t=>{T.toBin(T.N.slice(0,30));setTimeout(()=>location.reload(),t)}",t);a.wait_for_timeout(1100);n1=len(B(a));bn=a.evaluate("T.BIN.length");n1 in(n0,n0-30) and n1+bn>=0 or ko.append((t,n0,n1));t>=12 and n1!=n0-30 and ko.append((t,n0,n1))
  ck('closing the app does not bring them back',not ko,ko)
  # 9 The same Obsidian notes twice, and on both devices
  z=io.BytesIO();Z=zipfile.ZipFile(z,'w');[Z.writestr(f'Vault/Old {i}.md',f'# Old\nobsidian text {i}') for i in range(35)];Z.close();open('ob.zip','wb').write(z.getvalue())
  D,fold=fresh();a=dev(b,D,fold);m=dev(b,D,fold);syn(a);syn(m)
  def imp(g):g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(200);g.set_input_files('#yin','ob.zip');g.wait_for_timeout(1300);g.evaluate("document.querySelector('[data-y=x]').click()")
  m.context.set_offline(True);imp(m);imp(a);syn(a,2);imp(a);ck('the same zip twice adds nothing',len(B(a))==35,len(B(a)));m.context.set_offline(False);syn(m,2);syn(a);ck('the same zip on two devices is there once',len(B(m))==35 and len(B(a))==35 and len(live(D,fold))==35,(len(B(m)),len(B(a)),len(live(D,fold))))
  a.evaluate("T.toBin(T.N.slice())");a.wait_for_timeout(300);syn(a,2);syn(m,2);syn(a);ck('deleting them clears both devices and Drive',B(a)==[] and B(m)==[] and not live(D,fold),(len(B(a)),len(B(m)),len(live(D,fold))))
print(er[:3],'FAILS',bad+len(er))
