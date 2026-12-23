import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
D=Drive();D.need=False;er=[];bad=0;f=D.put('Notes app',mime=F);X=D.put('Secret plan.md','walk to the sea',parent=f,id='aaaaaaaaaaaa1')
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:300]);bad+=not c
AWAY="s=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));if(s!==null)localStorage.setItem('leaves-seen',Date.now()-s*1000)}"
BACK="()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))}"
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  def dev(w,h,finger):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block');D.wire(c);g=c.new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:er.append(e.stack[:300]));a=None
    if finger:
      s=c.new_cdp_session(g);s.send('WebAuthn.enable');i=s.send('WebAuthn.addVirtualAuthenticator',{'options':{'protocol':'ctap2','transport':'internal','hasResidentKey':True,'hasUserVerification':True,'isUserVerified':True,'automaticPresenceSimulation':True}})['authenticatorId'];a=lambda ok:s.send('WebAuthn.setUserVerified',{'authenticatorId':i,'isUserVerified':ok})
    g.goto('http://localhost:8821/');g.wait_for_timeout(500);op(g);g.click('[data-y=in]');g.wait_for_selector('[data-fo]');g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(1800);return g,a
  op=lambda g:(g.evaluate("document.querySelector('#sy').open||document.querySelector('[data-a=drive]').click()"),g.wait_for_timeout(300))
  shut=lambda g:g.evaluate("document.querySelector('#al').open&&document.documentElement.classList.contains('al8')&&getComputedStyle(document.querySelector('#app')).visibility==='hidden'")
  free=lambda g:not g.evaluate("document.querySelector('#al').open||document.documentElement.classList.contains('al8')")
  # Come back to the app two hours later
  later=lambda g:(g.goto('http://localhost:8821/privacy.html'),g.evaluate("localStorage.setItem('leaves-seen',Date.now()-72e5)"),g.goto('http://localhost:8821/'),g.wait_for_timeout(1200))
  def code(g,v):g.fill('#alc',v);g.press('#alc','Enter');g.wait_for_timeout(900)
  # Code only
  g,_=dev(390,844,False);g.click('[data-y=alon]');g.fill('#as1','123456');g.fill('#as2','123456');g.click('[data-as=code]');ck('easy code refused','easy to guess' in g.inner_text('#asm'))
  g.fill('#as1','482913');g.fill('#as2','482914');g.click('[data-as=code]');ck('typo noticed','do not match' in g.inner_text('#asm'));g.fill('#as2','٤٨٢٩١٣');g.press('#as2','Enter');g.wait_for_timeout(1200);ck('on, Arabic digits count the same','On. This device asks for your code' in g.inner_text('#syb'),g.inner_text('#syb')[-500:]);g.locator('#alg8').scroll_into_view_if_needed();g.screenshot(path='l1.png')
  g.click('[data-y=alnow]');g.wait_for_timeout(300);ck('locked',shut(g));g.screenshot(path='l2.png')
  g.click('#alq');ck('help for a forgotten code',g.is_visible('#alh'));g.click('#alq')
  for _ in range(4):g.keyboard.press('Escape')
  g.wait_for_timeout(300);ck('Escape does not open it',shut(g));g.focus('#alg')
  for k in 'nq/':g.keyboard.press(k)
  g.evaluate("location.hash='open=aaaaaaaaaaaa1'");g.wait_for_timeout(400);ck('shortcuts and links wait',shut(g) and not g.evaluate("document.querySelector('#ed').open||document.querySelector('#qk').open"))
  code(g,'111222');ck('wrong code',shut(g) and 'not the code' in g.inner_text('#alm'));code(g,'482913');ck('right code opens, then the link',free(g) and g.evaluate("document.querySelector('#ed').open") and 'sea' in g.inner_text('#ed'))
  g.evaluate(AWAY,None);ck('covered while away',g.evaluate("getComputedStyle(document.querySelector('#app')).visibility")=='hidden');g.evaluate(BACK);ck('short trip: no question',free(g))
  g.evaluate(AWAY,61);g.evaluate(BACK);ck('after a minute it asks, over an open note',shut(g) and g.evaluate("getComputedStyle(document.querySelector('#ed')).visibility")=='hidden');code(g,'482913');ck('and the note is still there',free(g) and g.evaluate("document.querySelector('#ed').open"))
  g.reload();g.wait_for_timeout(1200);ck('quick reload: no question',free(g));later(g);ck('opening later: asks before any note is drawn',shut(g) and g.locator('.card').count()==0)
  for i in range(5):code(g,'99887%d'%i)
  ck('five wrong tries: has to wait','Wait' in g.inner_text('#alm'));code(g,'482913');ck('right code waits as well',shut(g) and 'Wait' in g.inner_text('#alm'))
  g.evaluate("new Promise(r=>{const o=indexedDB.open('leaves');o.onsuccess=()=>{const s=o.result.transaction('kv','readwrite').objectStore('kv'),q=s.get('applock');q.onsuccess=()=>{const v=q.result;v.till=1;s.put(v,'applock').onsuccess=r}}})");later(g);code(g,'482913');g.wait_for_timeout(900);ck('open again with all notes',free(g) and g.locator('.card').count()==1)
  op(g);g.click('[data-y=aloff]');g.wait_for_timeout(300);ck('turning it off asks first',shut(g));code(g,'482913');ck('off',free(g) and 'Turn on' in g.inner_text('#syb').split('Lock the app')[1],g.inner_text('#syb')[-300:]);g.evaluate(AWAY,999);g.evaluate(BACK);ck('off means off',free(g))
  # Fingerprint
  h,ok=dev(1366,860,True);h.click('[data-y=alon]');h.fill('#as1','482913');h.fill('#as2','482913');h.click('[data-as=code]');h.wait_for_timeout(900);h.click('[data-as=bio]');h.wait_for_timeout(900);ck('fingerprint set','fingerprint, face or code' in h.inner_text('#syb'),h.inner_text('#as'))
  ok(False);h.click('[data-y=alnow]');h.wait_for_timeout(700);ck('someone else\'s finger',shut(h));h.click('#alf');h.wait_for_timeout(700);ck('still shut, and says so',shut(h) and 'type your code' in h.inner_text('#alm'),h.inner_text('#alm'));h.screenshot(path='l3.png')
  ok(True);h.click('#alf');h.wait_for_timeout(700);ck('own finger opens',free(h));h.evaluate(AWAY,300);h.evaluate(BACK);h.wait_for_timeout(900);ck('asks by itself on return and opens',free(h))
  ck('nothing about the lock goes to Drive',not any('applock' in f['name'].lower() or b'482913' in f['data'] for f in D.f.values()))
print(er,'FAILS',bad)
