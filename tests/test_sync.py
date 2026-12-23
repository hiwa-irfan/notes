import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
import sys,base64
U='http://localhost:8821/';D=Drive();er=[]
PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGNk+M9Qz0AEYBxVSF+FAAhKDveksOjmAAAAAElFTkSuQmCC')
OK=0
def ck(n,c,x=''):
  global OK
  print(('ok   ' if c else 'FAIL ')+n,'' if c else x);OK+=(not c)
fold=D.put('Notes app',mime=F);sub=D.put('Poems',mime=F,parent=fold);obs=D.put('.obsidian',mime=F,parent=fold)
D.put('app.md','junk',parent=obs);A1=D.put('Plain.md','Just text\n\nwith #garden tag',parent=fold,c='2024-03-01T08:00:00.000Z',m='2025-03-02T08:00:00.000Z')
A2=D.put('Obs note.md','---\ntags:\n  - poem\n  - Sad Days\naliases: [x, y]\ncssclass: wide\ncreated: 2023-01-05\n---\n# Heading\n\nSee [[Plain]]\n',parent=sub)
A3=D.put('todo.txt','milk\neggs',mime='text/plain',parent=fold);A4=D.put('A doc',"Doc text here",mime=G,parent=fold);A5=D.put('beach.png',PNG,mime='image/png',parent=fold)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME,args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
  def dev(w=1366,h=860):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block',timezone_id='Asia/Baghdad',permissions=['microphone']);D.wire(c);g=c.new_page();g.on('pageerror',lambda e:er.append(e.stack[:400]));g.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text and '409' not in m.text else None);g.goto(U);g.wait_for_timeout(900);return c,g
  c,g=dev();S=lambda n,g=None:0
  def syn(g):
    g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(200);g.click('[data-y=now]');g.wait_for_timeout(900);g.click('[data-y=x]');g.wait_for_timeout(350)
  def connect(g):
    g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.wait_for_timeout(1300)
    if g.locator('#ysec').count():g.fill('#ysec','s3cret');g.click('[data-y=sec]');g.wait_for_timeout(1300)
  g.screenshot(path='h1.png');connect(g);ck('folder list',g.locator('[data-fo]').count()==1,g.inner_text('#syb'));g.screenshot(path='h2.png')
  g.click('[data-fo]');g.wait_for_timeout(400);g.screenshot(path='h3.png');g.click('[data-y=use]');g.wait_for_timeout(1800);g.screenshot(path='h4.png');g.click('[data-y=x]');g.wait_for_timeout(500)
  ck('5 notes in',g.locator('.card').count()==5,g.locator('.card').all_inner_texts());g.screenshot(path='h5.png');ck('reading writes nothing but settings',[x for x in D.log if x[1]!='files']==[] and len(D.log)==1,D.log)
  ck('url clean',g.url==U,g.url)
  tags=g.inner_text('#tags');ck('tags read','poem' in tags and 'sad-days' in tags and 'garden' in tags,tags)
  D.log.clear();syn(g);ck('quiet when nothing changed',D.log==[],D.log)
  # new note in the app
  g.keyboard.press('q');g.keyboard.type('Buy lamp oil #home');g.click('[data-z=qsave]');g.wait_for_timeout(4200);n=D.named('Buy lamp oil home.md');ck('new note in Drive',len(n)==1 and n[0]['parents']==[fold] and 'Buy lamp oil #home' in n[0]['data'].decode(),[f['name'] for f in D.f.values()]);print(n and n[0]['data'].decode())
  # edit a plain file: its own extra properties stay
  g.locator('.card',has_text='Obs note').first.click();g.wait_for_timeout(400);g.click('#ep');g.keyboard.press('Control+End');g.keyboard.type('\nAdded here');g.wait_for_timeout(300);g.click('[data-a=close]');g.wait_for_timeout(4300);t=D.f[A2]['data'].decode();ck('extra properties kept','aliases: [x, y]' in t and 'cssclass: wide' in t and 'Added here' in t and 'created: 2023-01-05' in t and D.f[A2]['parents']==[sub],t)
  # edit in Drive
  D.edit(A1,'Changed in Drive');syn(g);ck('Drive edit arrives',g.locator('.card',has_text='Changed in Drive').count()==1)
  # rename in Drive
  D.edit(A1,name='Renamed there.md');syn(g);ck('rename arrives',g.locator('.card',has_text='Renamed there').count()==1)
  # rename in app
  g.locator('.card',has_text='Renamed there').first.click();g.wait_for_timeout(300);g.fill('#et','Named: here?');g.click('[data-a=close]');g.wait_for_timeout(4200);ck('rename goes out',D.f[A1]['name']=='Named here.md' and 'title: "Named: here?"' in D.f[A1]['data'].decode(),D.f[A1]['name'])
  # txt turns into md, same file
  g.locator('.card',has_text='todo').first.click();g.wait_for_timeout(300);g.click('#ep');g.keyboard.press('Control+End');g.keyboard.type('\nbread');g.click('[data-a=close]');g.wait_for_timeout(4200);ck('txt becomes md',D.f[A3]['name']=='todo.md' and D.f[A3]['mimeType']=='text/markdown' and 'bread' in D.f[A3]['data'].decode())
  # doc turns into md, original is kept
  g.locator('.card',has_text='A doc').first.click();g.wait_for_timeout(300);g.click('#ep');g.keyboard.press('Control+End');g.keyboard.type(' more');g.click('[data-a=close]');g.wait_for_timeout(4800);o=D.named('Originals');ck('doc becomes md',len(D.named('A doc.md'))==1 and o and D.f[A4]['parents']==[o[0]['id']] and not D.f[A4]['trashed'],[ (f['name'],f['parents']) for f in D.f.values()]);syn(g);ck('doc not doubled',g.locator('.card',has_text='A doc').count()==1,g.locator('.card',has_text='A doc').count())
  # both sides changed
  g.route('**/drive/v3/**',lambda r:r.abort());g.locator('.card',has_text='todo').first.click();g.wait_for_timeout(300);g.click('#ep');g.keyboard.press('Control+End');g.keyboard.type('\nmine');g.click('[data-a=close]');g.wait_for_timeout(500);D.edit(A3,'theirs only');g.unroute('**/drive/v3/**');g.wait_for_timeout(5500);syn(g);syn(g);g.wait_for_timeout(1500);x=D.named('todo (other version).md');ck('clash keeps both','mine' in D.f[A3]['data'].decode() and len(x)==1 and 'theirs only' in x[0]['data'].decode(),(D.f[A3]['data'],x))
  # answer lost after Drive saved it
  D.drop=3;g.keyboard.press('q');g.keyboard.type('Only once please');g.click('[data-z=qsave]');g.wait_for_timeout(9000);syn(g);ck('no doubles after a lost answer',len(D.named('Only once please.md'))==1 and g.locator('.card',has_text='Only once').count()==1,len(D.named('Only once please.md')))
  # listing lags behind
  id=D.named('Only once please.md')[0]['id'];D.lag.add(id);syn(g);ck('lagging list deletes nothing',g.locator('.card',has_text='Only once').count()==1);D.lag.clear()
  # delete there
  D.f[id]['trashed']=True;syn(g);ck('delete arrives',g.locator('.card',has_text='Only once').count()==0)
  # delete here, undo, delete
  def dele():g.locator('.card',has_text='lamp oil').first.click();g.wait_for_timeout(300);g.evaluate("document.querySelector('#ed [data-a=del]').click()");g.wait_for_timeout(200)
  L=n[0];dele();g.click('#toast button');g.wait_for_timeout(9000);ck('undo keeps it',not L['properties'].get('leavesDeleted') and g.locator('.card',has_text='lamp oil').count()==1);dele();g.wait_for_timeout(13000);ck('delete goes to the trash',L['properties'].get('leavesDeleted') and not L['trashed'],L)
  # photo and voice
  g.set_input_files('#file',{'name':'cat.png','mimeType':'image/png','buffer':PNG});g.wait_for_timeout(600);g.fill('#et','The cat');g.click('[data-a=close]');g.wait_for_timeout(8000);me=D.named('Media');ck('one Media folder',len(D.named('Media'))==1);ck('photo in Media',me and any(f['name'].startswith('Photo ') and me[0]['id'] in f['parents'] and len(f['data'])>50 for f in D.f.values()) and 'photo: "Media/Photo' in D.named('The cat.md')[0]['data'].decode())
  g.click('.acts [data-a=talk]');g.wait_for_timeout(1500);g.click('#rs');g.wait_for_timeout(900);g.fill('#vn','A hum');g.click('[data-vs=ok]');g.wait_for_timeout(5000);v=D.named('A hum.md');ck('voice in Media',v and 'voice: "Media/Voice' in v[0]['data'].decode() and any(f['name'].startswith('Voice ') and len(f['data'])>100 for f in D.f.values()),v)
  D.log.clear();syn(g);syn(g);ck('quiet again',D.log==[],D.log);g.evaluate("Look.set({theme:'rose'})");syn(g)
  # a second device
  c2,g2=dev(375,780);connect(g2);g2.click('[data-fo]');g2.wait_for_timeout(300);g2.click('[data-y=use]');g2.wait_for_timeout(2500);g2.click('[data-y=x]');g2.wait_for_timeout(1500)
  names=lambda g:sorted(g.evaluate("new Promise(r=>{const o=indexedDB.open('leaves',1);o.onsuccess=()=>{const q=o.result.transaction('notes').objectStore('notes').getAll();q.onsuccess=()=>r(q.result.map(n=>n.t+'|'+n.b.length))}})"));ck('same notes on device two',names(g)==names(g2),(names(g),names(g2)));ck('theme follows',g2.evaluate('Look.S.theme')=='rose');g2.screenshot(path='h6.png')
  g2.locator('.card.photo').first.scroll_into_view_if_needed();g2.wait_for_timeout(700);ck('photo loads there',g2.evaluate("[...document.querySelectorAll('.card.photo img')].every(i=>i.src.startsWith('blob:')&&i.naturalWidth>0)"),g2.evaluate("[...document.querySelectorAll('.card.photo img')].map(i=>i.src.slice(0,30)+i.naturalWidth)"))
  D.log.clear();g2.wait_for_timeout(500);ck('device two writes nothing',D.log==[],D.log)
  # typing here while a change arrives
  g2.locator('.card',has_text='Named: here').first.click();g2.wait_for_timeout(500);g2.click('#ep');g2.keyboard.press('Control+End');g2.keyboard.type(' two');g2.wait_for_timeout(5000);ck('saves while open',b' two' in D.f[A1]['data'],D.f[A1]['data']);ck('says in Drive','in Drive' in g2.inner_text('#es'),g2.inner_text('#es'));g2.click('[data-a=close]');syn(g);ck('device one gets it',g.locator('.card',has_text='Changed in Drive two').count()==1)
  # sign-in lost
  D.need=True;D.secret='other';g.evaluate("location.reload()");g.wait_for_timeout(2500);ck('asks again, notes still here',g.locator('.card').count()>4 and g.inner_text('#dr1')!='In Drive',g.inner_text('#dr1'))
  D.need=False
  big=D.put('Big',mime=F)
  for i in range(420):D.put(f'Old note {i}.md',f'Text {i} about the sea #t{i%9}\n'*(1+i%12),parent=big,m='2025-01-%02dT08:00:00.000Z'%(1+i%28))
  c3,g3=dev();connect(g3);g3.locator('[data-fo]',has_text='Big').click();g3.wait_for_timeout(300);g3.click('[data-y=use]');import time;t0=time.time()
  while g3.inner_text('#navs span').strip()!='420' and time.time()-t0<60:g3.wait_for_timeout(200)
  print('420 notes in',round(time.time()-t0,1),'s');D.log.clear();g3.click('[data-y=x]');g3.wait_for_timeout(3000);syn(g3);ck('big folder stays quiet',D.log==[] or D.log==[('POST','files')],D.log[:5])
  g3.reload();g3.wait_for_timeout(1500);ck('opens with all',g3.inner_text('#navs span').strip()=='420')
  print('errors',er);print('FAILS',OK)
