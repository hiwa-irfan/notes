import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
D=Drive();D.need=False;er=[];fold=D.put('Notes app',mime=F);a=D.put('First.md','alpha',parent=fold,id='aaaaaaaaaaaa1');D.put('Second.md','beta',parent=fold,id='bbbbbbbbbbbb2');U='http://localhost:8821/'
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME,args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']);c=b.new_context(service_workers='block',viewport={'width':390,'height':800});D.wire(c);g=c.new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:er.append(e.stack[:300]))
  g.goto(U);g.wait_for_timeout(600);g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.wait_for_timeout(1200);g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(1500);g.close()
  T=lambda g:g.input_value('#et') if g.evaluate("document.getElementById('ed').open") else None
  g=c.new_page();g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto(U+'#open=aaaaaaaaaaaa1');g.wait_for_timeout(1500);print('cold open',T(g),g.url)
  g.evaluate("location.hash='open=bbbbbbbbbbbb2'");g.wait_for_timeout(800);print('while open',T(g))
  D.put('Typed on the widget.md','---\ntitle: ""\nnamed: "Typed on the widget"\n---\n\nTyped on the widget\n',parent=fold,id='cccccccccccc3');g.evaluate("location.hash='open=cccccccccccc3'");g.wait_for_timeout(2000);print('new one',repr(T(g)),g.inner_text('#ep')[:60])
  g.evaluate("document.querySelector('#ed [data-a=close]').click()");g.wait_for_timeout(400);g.evaluate("location.hash='quick'");g.wait_for_timeout(500);print('quick',g.evaluate("document.getElementById('qk').open"));g.evaluate("document.getElementById('qk').close();location.hash='map'");g.wait_for_timeout(500);print('map',g.locator('#mapbox').count());print(er)
