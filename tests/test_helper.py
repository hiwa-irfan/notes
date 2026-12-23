import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
import os,mimetypes,json
from urllib.parse import urlparse,parse_qs
D=Drive();D.need=True;D.secret='s3cret';fold=D.put('Notes app',mime=F);D.put('One.md','hi',parent=fold);bad=0;H='https://hiwa-irfan.github.io';W='https://leaves-signin.x.workers.dev';er=[]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else x);bad+=not c
OLD="window.LEAVES={client:'cid.apps',helper:''}";NEW="window.LEAVES={client:'cid.apps',helper:'%s'}"%W;D.conf=OLD
hs=[];gs=[];mode=['ok'];ids=[]
def site(r):
  p=urlparse(r.request.url).path;f=ROOT+'/'+(p[7:] or 'index.html');b=open(f,'rb').read()
  if f.endswith('index.html') and D.conf!=OLD:b=b.replace(b'https://leaves-signin.hiwa-irfan.workers.dev',W.encode())
  r.fulfill(status=200,body=b,content_type=mimetypes.guess_type(f)[0] or 'text/plain')
def helper(r):
  h={'Access-Control-Allow-Origin':H}
  if mode[0]=='down':return r.abort()
  if r.request.method=='GET':return r.fulfill(status=200,body=json.dumps({'helper':'leaves','ready':mode[0]!='broken',**({} if mode[0]=='broken' else {'client':'new.apps'})}),headers=h)
  q={k:v[0] for k,v in parse_qs(r.request.post_data or '').items()};hs.append(q)
  if mode[0]=='broken':return r.fulfill(status=401,body='{"error":"invalid_client"}',headers=h)
  if mode[0]=='gone':return r.fulfill(status=400,body='{"error":"invalid_grant"}',headers=h)
  r.fulfill(status=200,body=json.dumps({'access_token':'tok','expires_in':3599,'refresh_token':'hrt','scope':'https://www.googleapis.com/auth/drive'}),headers=h)
h0=D.handle
def h(r):
  if 'oauth2' in r.request.url and 'token' in r.request.url:gs.append({k:v[0] for k,v in parse_qs(r.request.post_data or '').items()})
  return h0(r)
D.handle=h
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  def dev(w=1366,hh=860):
    c=b.new_context(viewport={'width':w,'height':hh},service_workers='block');c.route(H+'/**',site);D.wire(c);c.route(W+'/**',helper);c.on('request',lambda q:ids.append(parse_qs(urlparse(q.url).query)['client_id'][0]) if 'accounts.google' in q.url else None)
    g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto(H+'/notes/');g.wait_for_timeout(900);return g
  op=lambda g:(g.evaluate("document.querySelector('#sy').open||document.querySelector('[data-a=drive]').click()"),g.wait_for_timeout(300));txt=lambda g:g.inner_text('#syb')
  def pick(g):
    g.wait_for_selector('[data-fo]',timeout=15000)
    g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(1500)
  g=dev();op(g);g.click('[data-y=in]');g.wait_for_timeout(1200);g.fill('#ysec','s3cret');g.click('[data-y=sec]');g.wait_for_timeout(1200);pick(g);ck('owner in, old way','In Drive' in txt(g),txt(g))
  D.conf=NEW;gs.clear();hs.clear();ids.clear();g.reload();g.wait_for_timeout(1200);op(g)
  ck('owner stays signed in after the switch','In Drive' in txt(g) and gs and gs[0]['client_id']=='cid.apps' and not hs and not ids,(txt(g),gs,hs))
  gs.clear();f=dev(375,780);op(f);t=txt(f);f.screenshot(path='v1.png');ck('friend sees no secret question','secret' not in t and 'Advanced' in t,t);f.click('[data-y=in]');f.wait_for_timeout(1500);pick(f)
  ck('friend in with one press','In Drive' in txt(f) and ids==['new.apps'] and hs[0]['grant_type']=='authorization_code' and hs[0]['code_verifier'] and 'client_secret' not in hs[0] and not gs,(txt(f),ids,hs,gs))
  hs.clear();f.reload();f.wait_for_timeout(1200);op(f);ck('friend stays in','In Drive' in txt(f) and hs[0]=={'grant_type':'refresh_token','refresh_token':'hrt'},(txt(f),hs))
  mode[0]='down';f.reload();f.wait_for_timeout(1300);op(f);ck('helper down: keeps trying','Sign in' not in txt(f) and f.locator('.card').count()==1,txt(f))
  mode[0]='broken';f.reload();f.wait_for_timeout(1300);op(f);ck('helper broken: says so','helper needs fixing' in txt(f),txt(f))
  mode[0]='gone';f.reload();f.wait_for_timeout(1300);op(f);ck('access removed: asks to sign in','Sign in again' in txt(f) and f.locator('#ysec').count()==0,txt(f));mode[0]='ok';f.click('[data-y=in]');f.wait_for_timeout(1700);op(f);ck('back in, same folder','In Drive' in txt(f),txt(f))
  n=dev();op(n);mode[0]='down';n.click('[data-y=in]');n.wait_for_timeout(700);ck('no internet at sign-in: says so and stays',"Couldn't reach" in n.inner_text('#toast') and n.is_visible('#toast'),n.inner_text('#toast'));mode[0]='broken';n.click('[data-y=in]');n.wait_for_timeout(700);ck('helper not set up: says so','check the helper' in n.inner_text('#toast'),n.inner_text('#toast'));mode[0]='ok';n.click('[data-y=in]');n.wait_for_timeout(1500);pick(n);ck('then it works','In Drive' in txt(n),txt(n))
  D.secret='changed';ids.clear();g.reload();g.wait_for_timeout(1200);op(g);ck('owner with a dead secret gets the easy way',g.locator('#ysec').count()==0 and 'Sign in again' in txt(g),txt(g));g.click('[data-y=in]');g.wait_for_timeout(1700);op(g);ck('owner moved over','In Drive' in txt(g) and ids==['new.apps'],(txt(g),ids))
  # A device signed in with the owner's own Client ID, after that ID is taken out of config.js
  D.secret='s3cret';D.conf=OLD;k=dev();op(k);k.click('[data-y=in]');k.wait_for_timeout(1200);k.fill('#ysec','s3cret');k.click('[data-y=sec]');k.wait_for_timeout(1200);pick(k)
  D.conf=NEW.replace("client:'cid.apps'","client:''",1);gs.clear();ids.clear();mode[0]='ok';k.reload();k.wait_for_timeout(1200);k.click('[data-a=write]');k.wait_for_timeout(200)
  if k.locator('[data-w=new]:visible').count():k.click('[data-w=new]')
  k.fill('#et','Written meanwhile');k.wait_for_timeout(500);k.evaluate("document.querySelector('#ed').close()");op(k)
  ck('own ID gone: asks for one sign-in, notes still here','Sign in again' in txt(k) and k.locator('#ysec').count()==0 and k.locator('.card').count()>=2 and not gs,(txt(k),gs,k.locator('.card').count()))
  k.click('[data-y=in]');k.wait_for_timeout(5000);op(k);ck('one press and back in the same folder, new note sent','In Drive' in txt(k) and ids==['new.apps'] and D.named('Written meanwhile.md'),(txt(k),ids))
print(er,'FAILS',bad)
