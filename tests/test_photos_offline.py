import os,time;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
from sample_notes import png
# Only photos near the screen are opened, but every photo still comes to the device, for when there's no internet
bad=0;er=[]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
D=Drive();D.need=True;fold=D.put('Notes app',mime=F);med=D.put('Media',mime=F,parent=fold)
for i in range(120):
  im=i%12==11
  if im:D.put(f'Far {i}.png',png((90,i,210)),mime='image/png',parent=med)
  D.put(f'Note {i}.md',(f'---\nphoto: "Media/Far {i}.png"\n---\n' if im else '')+'words that take some room '*(8+i%9),parent=fold,c='2024-03-01T08:00:00.000Z',m=f'2025-03-02T08:{59-i//3:02}:00.000Z')
with sync_playwright() as p:
  c=p.chromium.launch(executable_path=CHROME).new_context(viewport={'width':390,'height':780},service_workers='block');D.wire(c);g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(700)
  g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.wait_for_timeout(1300)
  if g.locator('#ysec').count():g.fill('#ysec','s3cret');g.click('[data-y=sec]');g.wait_for_timeout(1300)
  g.click('[data-fo]');g.wait_for_timeout(400);g.click('[data-y=use]');g.wait_for_timeout(4000);g.click('[data-y=x]');g.wait_for_timeout(500)
  ck('not all notes are drawn',g.locator('#v .card').count()<100,g.locator('#v .card').count())
  keys="new Promise(r=>{const o=indexedDB.open('leaves',1);o.onsuccess=()=>{const q=o.result.transaction('media').objectStore('media').getAllKeys();q.onsuccess=()=>r(q.result.filter(k=>/^Far/.test(k)).length)}})"
  t=time.time()
  while g.evaluate(keys)<10 and time.time()-t<60:g.wait_for_timeout(500)
  ck('all ten photos came without scrolling',g.evaluate(keys)==10,g.evaluate(keys));c.set_offline(True);g.evaluate("document.querySelector('#v').scrollIntoView()")
  for _ in range(60):g.evaluate('scrollBy(0,700)');g.wait_for_timeout(50)
  g.wait_for_timeout(1500);ck('and show without internet',g.evaluate("(()=>{const L=[...document.querySelectorAll('.card.photo img')];return L.length==10&&L.every(i=>i.src.startsWith('blob:')&&i.naturalWidth>0)})()"),g.evaluate("[...document.querySelectorAll('.card.photo img')].map(i=>i.src.slice(0,12))"))
print(er[:3],'FAILS',bad+len(er))
