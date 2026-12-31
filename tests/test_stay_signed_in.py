import os,re;CHROME=os.environ.get('CHROME') or None;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from fake_drive import *
# Signing in on a bad connection, and refreshing: you stay signed in
bad=0;er=[]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
SRC=open(ROOT+'/app.js').read().rstrip();SRC=SRC[:-1]+";window.T={get N(){return N},sync,SY,kvGet};}"
class Dr(Drive):
  noabout=False;mail='me@example.com';seq=()
  def handle(s,route):
    u=route.request.url;H={'Access-Control-Allow-Origin':'*'}
    if 'oauth2.googleapis.com' in u or 'workers.dev' in u:
      if route.request.method=='GET':return route.fulfill(status=200,headers=H,body='{"client":"x"}')
      # As Google does: the lasting key comes only with the sign-in itself
      return route.fulfill(status=200,headers=H,body='{"access_token":"tok","expires_in":3600'+(',"refresh_token":"rt9","scope":"https://www.googleapis.com/auth/drive"' if 'authorization_code' in (route.request.post_data or '') else '')+'}')
    if '/about' in u:
      if s.noabout:return route.abort()
      return route.fulfill(status=200,headers=H,body='{"user":{"emailAddress":"%s"}}'%s.mail)
    if s.seq and route.request.method=='GET':
      k,s.seq=s.seq[0],s.seq[1:]
      if k=='drop':return route.abort()
      if k==401:return route.fulfill(status=401,headers=H,body='{}')
    return super().handle(route)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  def dev(rt=None,h=0):
    D=Dr();D.need=False;fold=D.put('Notes',mime=F)
    for i in range(3):D.put(f'n{i}.md',f'text {i}',parent=fold)
    c=b.new_context(service_workers='block',viewport={'width':390,'height':800});D.wire(c);c.route('**/app.js',lambda r:r.fulfill(body=SRC,content_type='text/javascript'));c.route(re.compile('workers.dev|oauth2.googleapis'),D.handle);g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(300)
    g.evaluate("""async ([f,rt])=>{const o=indexedDB.open('leaves',1);const d=await new Promise(r=>o.onsuccess=()=>r(o.result));const t=d.transaction('kv','readwrite').objectStore('kv');t.put({id:f,name:'Notes'},'folder');t.put({rt,email:'me@example.com'},'auth');await new Promise(r=>t.transaction.oncomplete=r);d.close();localStorage['leaves-pkce']=JSON.stringify({v:'v',s:'s1',h:0,t:Date.now()})}""",[fold,rt]);return D,g
  back=lambda g:(g.goto('http://localhost:8821/?state=s1&code=c1'),g.wait_for_timeout(6000))
  S="async()=>[T.SY.err,!!((await T.kvGet('auth'))||{}).rt,T.N.length]"
  D,g=dev();back(g);r=g.evaluate(S);ck('sign in',r==['',True,3],r)
  D,g=dev();D.noabout=True;back(g);ck('Google did not say who it is: the sign-in is kept all the same',g.evaluate(S)[1],g.evaluate(S));D.noabout=False;g.reload();g.wait_for_timeout(2500);r=g.evaluate(S);ck('and after a refresh you are still signed in',r==['',True,3],r)
  D,g=dev();D.noabout=True;D.mail='someone@else.com';back(g);D.noabout=False;g.reload();g.wait_for_timeout(2500);r=g.evaluate(S);ck('another account is still noticed later',r[0]=='other' and not r[1],r);g.reload();g.wait_for_timeout(2000);ck('and stays out',not g.evaluate(S)[1])
  D,g=dev('rt');g.reload();g.wait_for_timeout(2000);D.seq=('drop',401);g.evaluate("T.sync()");g.wait_for_timeout(3000);r=g.evaluate(S);ck('a dropped connection and an expired pass are not a sign-out',r==['',True,3],r)
  for _ in range(3):g.reload();g.wait_for_timeout(1200)
  ck('three refreshes, still signed in',g.evaluate(S)==['',True,3],g.evaluate(S))
print(er[:3]);bad+=len(er);print('FAILS',bad)
