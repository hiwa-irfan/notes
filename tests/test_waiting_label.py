import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
D=Drive();D.need=False;er=[];bad=0;f=D.put('Notes app',mime=F);D.put('Old.md','hello',parent=f)
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:300],flush=True);bad+=not c
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for w,h in((390,800),(1366,860)):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block');D.wire(c);g=c.new_page();g.set_default_timeout(8000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(500)
    g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(1800);g.click('[data-y=x]');g.wait_for_timeout(300)
    quick=lambda t:(g.evaluate("location.hash='quick'"),g.wait_for_timeout(300),g.fill('#qt',t),g.click('[data-z=qsave]'),g.wait_for_timeout(600));mark=lambda:g.locator('#v .wt').count()
    c.set_offline(True);quick(f'First offline {w}');quick(f'Second offline {w}');ck(f'{w} both say they wait',mark()==2,mark())
    g.evaluate("scrollTo(0,0);window.CARD=document.querySelector('#v .card')")
    # The page isn't drawn again here: the label alone has to go, once the note is really in Drive
    c.set_offline(False);g.wait_for_timeout(9000);ck(f'{w} both are in Drive',len([x for x in D.f.values() if x['name'].startswith(('First offline','Second offline')) and str(w) in x['name']])==2);ck(f'{w} and no longer say they wait',mark()==0,mark());ck(f'{w} the card itself stays',g.evaluate('CARD.isConnected'))
    c.close()
print(er[:3],'FAILS',bad)
