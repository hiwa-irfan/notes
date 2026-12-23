'''Notes made to attack the app: nothing in them may run or add handlers to the page.'''
import os;ROOT=1;CHROME=os.environ.get('CHROME') or None
import json
from playwright.sync_api import sync_playwright
from fake_drive import *
P=['<img src=x onerror=window.PWN=1>','<script>window.PWN=1</script>','"><svg onload=window.PWN=1>','[a](javascript:window.PWN=1)','https://a.b/"onmouseover="window.PWN=1','[[x" onclick="window.PWN=1]]','`<img src=x onerror=window.PWN=1>`','# <img src=x onerror=window.PWN=1>','- [ ] <iframe srcdoc="<script>parent.PWN=1</script>">']
D=Drive();D.need=False;f=D.put('N',mime=F)
for i,x in enumerate(P):
  D.put(f'n{i}.md',f'---\ntitle: {json.dumps(x)}\ntags: [t{i}, "{x[:20]}"]\nphoto: {json.dumps(x)}\n---\n\n{x}\n\nword sea {x}',parent=f)
D.put('<img src=x onerror=window.PWN=1>.md','hi',parent=f)
D.put('Leaves collections.json',json.dumps({'secs':[{'id':'s" onclick="x','name':P[0],'tags':['t1'],'n':1,'at':9e12}],'cols':[{'id':'c" onclick="x','name':'bad','items':[],'at':9e12},{'id':'c1','name':P[2],'items':[],'at':9e12}]}),mime='application/json',parent=f)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for csp in(False,True):
    c=b.new_context(viewport={'width':1366,'height':860},service_workers='block',bypass_csp=csp);D.wire(c);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8821/');g.wait_for_timeout(500)
    J=g.evaluate;J("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.wait_for_timeout(1500);g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(3000);g.click('[data-y=x]')
    n=g.locator('#v .card').count()
    for i in range(n):
      J(f"document.querySelectorAll('#v .card')[{i}].click()");g.wait_for_timeout(250);J("document.querySelector('#ed').close()")
    for h in('index','map','cols','trash'):J(f"location.hash='{h}'");g.wait_for_timeout(900)
    J("location.hash=''");g.fill('#q','sea');g.wait_for_timeout(400)
    bad=J("[...document.querySelectorAll('*')].filter(e=>[...e.attributes].some(a=>/^on/.test(a.name))||/^javascript:/i.test(e.getAttribute('href')||'')).map(e=>e.outerHTML.slice(0,150))")
    print('protection off' if csp else 'normal','| notes',n,'| code ran:',J('window.PWN'),'| bad elements:',bad[:3],er[:2])
    ok=n==10 and not J('window.PWN') and not bad and not er;print('FAILS',0 if ok else 1)
