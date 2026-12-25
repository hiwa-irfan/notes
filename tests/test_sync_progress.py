import os,json,time,re;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
er=[];bad=0;slow=[0]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
class Slow(Drive):
  def handle(s,route):
    if slow[0] and route.request.method in('PATCH','GET') and '/files/' in route.request.url:time.sleep(slow[0])
    return super().handle(route)
D=Slow();D.need=False;fold=D.put('Notes app',mime=F)
ids=[D.put(f'Note {i}.md',f'---\ntags: [old]\ncreated: 2024-03-04T10:15:00Z\n---\n\nbody {i}',parent=fold,m='2024-03-05T10:15:00.000Z') for i in range(120)]
open('plan.json','w').write(json.dumps({'leaves':'tags','notes':[[x,['old'],['new']] for x in ids]}))
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for vw,dark in((390,0),(1280,1)):
    c=b.new_context(viewport={'width':vw,'height':800},service_workers='block',color_scheme='dark' if dark else 'light');D.wire(c);g=c.new_page();g.set_default_timeout(8000);g.on('pageerror',lambda e:er.append(e.stack[:300]));W=g.wait_for_timeout;dr="document.querySelector('[data-a=drive]').click()"
    slow[0]=0;g.goto('http://localhost:8821/');W(500);g.evaluate(dr);W(300);g.click('[data-y=in]');W(1200);g.click('[data-fo]');W(300);slow[0]=.04;g.click('[data-y=use]')
    t='';t0=time.time()
    while time.time()-t0<12 and 'Reading' not in t:W(80);t=g.inner_text('.sys') if g.locator('.sys').count() else ''
    ck(f'{vw}: reading is counted','of 120' in t,t);slow[0]=0;W(5000)
    if vw>500:
      for x in ids:D.edit(x,D.f[x]['data'].decode().replace('[new]','[old]'))
      g.click('[data-y=now]');W(4000)
    g.set_input_files('#yin','plan.json');W(400);slow[0]=.05;g.click('#cfb');S=[];keep=None
    for k in range(200):
      W(150);t=g.inner_text('.sys');m=re.search(r'Sending (\d+) of (\d+)',t)
      if m:
        S.append((int(m[1]),int(m[2]),t))
        if keep is None:keep=g.evaluate("(window.kb=document.querySelector('[data-y=bring]'),1)")
        if int(m[1])>50 and 'left' in t and not any(x=='shot' for x in S):
          S.append('shot');g.screenshot(path=f'sp{vw}.png');ck(f'{vw}: buttons are not redrawn',g.evaluate("window.kb.isConnected"));bar=g.locator('.pbar').get_attribute('aria-valuenow');ck(f'{vw}: bar matches',abs(int(bar)-int(m[1])*100/int(m[2]))<6,(bar,t));g.click('[data-y=x]');W(400);g.screenshot(path=f'sq{vw}.png');g.evaluate(dr);W(300)
      elif S:break
    S=[x for x in S if x!='shot'];ck(f'{vw}: counts up',len(S)>5 and all(a[0]<=b[0] for a,b in zip(S,S[1:])),S[:3]);ck(f'{vw}: total stays',{x[1] for x in S}=={120},{x[1] for x in S});ck(f'{vw}: says how long',any('left' in x[2] for x in S));W(1500)
    ck(f'{vw}: ends as In Drive','In Drive' in g.inner_text('.sys') and g.locator('.pbar').count()==0 and g.locator('.part').count()==0,g.inner_text('.sys'));ck(f'{vw}: all sent',all('[new]' in D.f[x]['data'].decode() for x in ids));slow[0]=0;c.close()
print(er[:3],'FAILS',bad+len(er))
