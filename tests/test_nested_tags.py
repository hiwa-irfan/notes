import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
D=Drive();D.need=False;er=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
fold=D.put('Notes app',mime=F)
for i,(g,b) in enumerate([('writing/novel/ideas','a'),('writing/novel','b'),('writing','c'),('travel/japan','d'),('garden','e'),('garden, travel','see #travel/japan/food and https://x.org/a/#b'),('writingdesk','g'),('health','h'),('poem/short','i')]):D.put(f'Note {i}.md',f'---\ntags: [{g}]\n---\n\n{b}',parent=fold)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  def dev(w,h):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=w<500);D.wire(c);g=c.new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(500);g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.wait_for_timeout(1200);g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(1500);g.click('[data-y=x]');g.wait_for_timeout(300);return g
  g=dev(1366,900);tx=lambda:g.inner_text('#tags').replace('\n',' ');n=lambda:g.locator('.wall .card').count()
  ck('outer tags only at first','writing 3' in tx() and 'novel' not in tx() and 'travel 2' in tx(),tx())
  g.click('[data-tfold=writing]');g.wait_for_timeout(200);ck('opens','novel 2' in tx() and 'ideas' not in tx(),tx());g.screenshot(path='n1.png')
  g.click('#tags [data-t=writing]');g.wait_for_timeout(500);ck('outer shows all inside, not writingdesk',n()==3,n())
  g.click('#tags [data-t="writing/novel"]');g.wait_for_timeout(500);ck('inner shows its own',n()==2,(n(),tx()))
  g.focus('#tags [data-t="writing/novel"]');g.keyboard.press('ArrowLeft');g.wait_for_timeout(200);ck('kept open or folded without errors',not er,er)
  g.evaluate("location.hash='index'");g.wait_for_timeout(500);ck('index: path in the title','writing' in g.inner_text('.ih') and 'novel' in g.inner_text('.ih'),g.inner_text('.ih'));ck('index: tags inside',g.locator('.tin .chip').count()==1);g.screenshot(path='n2.png')
  g.click('.ih [data-a=up]');g.wait_for_timeout(500);ck('back goes one out',g.inner_text('.ih h2')=='writing',g.inner_text('.ih h2'));g.click('.ih [data-a=up]');g.wait_for_timeout(500);ck('pockets: outer only',g.locator('.pk').count()==6,g.locator('.pk').count())
  g.click('.pk[data-t=garden]');g.wait_for_timeout(500);g.click('.tmv');g.wait_for_timeout(300);g.click('#tmc [data-tp=writing]');ck('suggests the place',g.input_value('#tmi')=='writing/garden' and '2 notes' in g.inner_text('#tmp'),g.inner_text('#tmp'));g.screenshot(path='n3.png');g.click('[data-tm=ok]');g.wait_for_timeout(4500)
  f=lambda i:D.named(f'Note {i}.md')[0]['data'].decode();ck('files changed in Drive','tags: [writing/garden]' in f(4) and 'tags: [writing/garden, travel]' in f(5),f(5))
  g.evaluate("[...document.querySelectorAll('[data-t]')].find(x=>x.dataset.t=='travel').click()");g.wait_for_timeout(400)
  def mv(a,to):
    g.evaluate("t=>{location.hash='index'}",a);g.wait_for_timeout(200);g.evaluate("t=>{const x=[...document.querySelectorAll('#tags [data-t],.pk')].find(x=>x.dataset.t==t);x.getAttribute('aria-pressed')=='true'||x.click()}",a);g.wait_for_timeout(400);g.click('.tmv');g.fill('#tmi',to);g.wait_for_timeout(100)
  mv('travel','Trips Abroad');g.keyboard.press('Enter');g.wait_for_timeout(4500);ck('renamed with what is inside, in the text too','trips-abroad/japan/food' in f(5) and 'trips-abroad/japan' in f(3) and 'x.org/a/#b' in f(5),f(5))
  g.evaluate("document.querySelector('#toast button').click()");g.wait_for_timeout(4500);ck('undo',"#travel/japan/food" in f(5) and 'tags: [travel/japan]' in f(3),f(5))
  mv('writing','writing/x');ck('not inside itself',g.is_disabled('[data-tm=ok]'));mv2=g.fill('#tmi','//Travel//writing/');ck('slashes tidied',g.evaluate("document.querySelector('#tmc [data-tp=travel]').getAttribute('aria-pressed')")=='true');g.click('[data-tm=x]');g.wait_for_timeout(200)
  g.evaluate("location.hash='notes'");g.wait_for_timeout(300);g.click('.wall .card footer >> nth=0');g.wait_for_timeout(500);g.fill('#gi','Music/Jazz Old');g.keyboard.press('Enter');g.wait_for_timeout(300);ck('typed in a note','music/jazz-old' in g.inner_text('#tg'),g.inner_text('#tg'));g.evaluate("document.querySelector('#ed').close()")
  g.evaluate("location.hash='map'");g.wait_for_timeout(1500);ck('map: outer topics only',g.evaluate("document.querySelector('#gc').graph.P.filter(p=>p.k!='n').length>0&&!document.querySelector('#gc').graph.P.some(p=>p.k!='n'&&p.l.includes('/'))"))
  m=dev(390,800);m.locator('#mt [data-t=writing]').click();m.wait_for_timeout(400);ck('phone: tags inside show in the row','/ novel' in m.inner_text('#mt'),m.inner_text('#mt'));m.screenshot(path='n4.png');m.evaluate("location.hash='index'");m.wait_for_timeout(500);m.screenshot(path='n5.png');ck('phone: nothing sticks out',m.evaluate("document.documentElement.scrollWidth<=innerWidth"))
  m.click('.tmv');m.wait_for_timeout(300);m.screenshot(path='n6.png')
print(er[:3],'FAILS',bad+len(er))
