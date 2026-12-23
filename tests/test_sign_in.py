import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
from urllib.parse import urlparse,parse_qs
U='http://localhost:8821/';D=Drive();er=[];seen=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else x);bad+=not c
fold=D.put('Notes app',mime=F);D.put('One.md','hello',parent=fold);O='123-abc.apps.googleusercontent.com'
h0=D.handle
def h(r):
  if 'oauth2' in r.request.url and 'token' in r.request.url:
    b={k:v[0] for k,v in parse_qs(r.request.post_data or '').items()};seen.append((b['client_id'],b.get('client_secret'),b['grant_type']))
  return h0(r)
D.handle=h
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for w,hh in((1366,860),(375,780)):
    seen.clear();D.need=True;D.secret='s3cret'
    c=b.new_context(viewport={'width':w,'height':hh},service_workers='block');D.wire(c)
    c.add_init_script("window.__p=0;navigator.storage.persisted=async()=>false;navigator.storage.persist=async()=>{localStorage.asked=1;return true}")
    g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)))
    g.goto(U);g.wait_for_timeout(800);op=lambda:(g.evaluate("document.querySelector('[data-a=drive]').click()"),g.wait_for_timeout(300))
    op();g.screenshot(path=f'u1_{w}.png');g.click('[data-y=in]');g.wait_for_timeout(1200);g.fill('#ysec','s3cret');g.click('[data-y=sec]');g.wait_for_timeout(1200);g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(1500)
    ck('built-in key used',all(x[0]=='cid.apps' for x in seen),seen);ck('asks to keep storage',g.evaluate("localStorage.asked")=='1')
    ck('hides option while signed in',g.locator('[data-y=key]').count()==0)
    # reloads never ask again
    for i in range(3):g.reload();g.wait_for_timeout(1000)
    ck('still signed in after reloads',g.inner_text('#dr1')=='In Drive' if w>900 else 'In Drive' in g.get_attribute('#dr2','aria-label'));
    # busy server is not a sign-out
    c.route('https://oauth2.googleapis.com/token',lambda r:r.fulfill(status=429,body='{}',headers={'Access-Control-Allow-Origin':'*'}));g.reload();g.wait_for_timeout(1200);op();ck('429 is not a sign-out','Sign in' not in g.inner_text('#syb'),g.inner_text('#syb'));c.unroute('https://oauth2.googleapis.com/token');g.reload();g.wait_for_timeout(1000)
    # lost sign-in -> own key
    D.need=True;D.secret='own';g.reload();g.wait_for_timeout(1200);op();g.click('[data-y=key]');g.wait_for_timeout(300);g.screenshot(path=f'u2_{w}.png')
    g.fill('#ycid','GOCSPX-xx');g.click('[data-y=keys]');ck('secret in wrong box',"second box" in g.inner_text('#kmsg'));g.fill('#ycid','hello');g.click('[data-y=keys]');ck('bad id','not a Client ID' in g.inner_text('#kmsg'))
    ck('fits',g.evaluate("document.querySelector('#syb').scrollWidth<=document.querySelector('#syb').clientWidth"))
    g.fill('#ycid',' '+O+' ');g.fill('#yks','own');g.wait_for_timeout(400);seen.clear();g.click('[data-y=keys]');g.wait_for_timeout(1800)
    ck('own key used',seen and all(x[:2]==(O,'own') for x in seen),seen);op();ck('works with own','Your own' in g.inner_text('#syb') and 'In Drive' in g.inner_text('#syb'),g.inner_text('#syb'))
    g.reload();g.wait_for_timeout(1000);op();ck('own key stays','Your own' in g.inner_text('#syb'));g.screenshot(path=f'u3_{w}.png')
    g.click('[data-y=out]');g.wait_for_timeout(400);D.secret='s3cret';seen.clear();g.screenshot(path=f'u4_{w}.png');g.click('[data-y=keyb]');g.wait_for_timeout(1500)
    ck('back to built-in, no new sign-in',seen and seen[0]==('cid.apps','s3cret','refresh_token') and 'In Drive' in g.inner_text('#syb'),(seen,g.inner_text('#syb')))
    ck('note still there',g.locator('.card').count()==1);c.close()
print(er,'FAILS',bad)
