import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
D=Drive();D.need=False;er=[];bad=0;f=D.put('Notes app',mime=F);D.put('Old.md','hello',parent=f)
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:300]);bad+=not c
PEN="""([P,type,id])=>{const l=document.querySelector('#kl'),r=l.getBoundingClientRect(),ev=(t,p,b)=>l.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:id||7,pointerType:type,isPrimary:true,button:0,buttons:b,clientX:r.left+p[0],clientY:r.top+p[1],pressure:p[2]??.5}));ev('pointerdown',P[0],1);for(const p of P.slice(1))ev('pointermove',p,1);ev('pointerup',P[P.length-1],0)}"""
import math
def line(x,y,w=160,k=0):return [[x+i*w/24,y+math.sin(i/2+k)*16,.2+.6*i/24] for i in range(25)]
INKS=['Dear Mara,','the sea was loud','extra words']
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  def dev(w,h):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block');D.wire(c);g=c.new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(500);g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.wait_for_selector('[data-fo]');g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(1800);g.click('[data-y=x]');g.wait_for_timeout(300);return g
  sync=lambda g:(g.evaluate("document.querySelector('[data-a=drive]').click()"),g.wait_for_timeout(200),g.click('[data-y=now]'),g.wait_for_timeout(1800),g.click('[data-y=x]'),g.wait_for_timeout(300))
  dark=lambda g:g.evaluate("(()=>{const c=document.querySelector('#kc'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]<120)n++;return n})()")
  draw=lambda g,P,t='pen',i=7:(g.evaluate(PEN,[P,t,i]),g.wait_for_timeout(80))
  g=dev(1180,820);D.ocr='Dear Mara,\nthe sea was loud';g.keyboard.press('Escape');g.evaluate("location.hash='ink'");g.wait_for_timeout(500);ck('page opens',g.is_visible('#ink') and dark(g)==0)
  for i in range(4):draw(g,line(60+i*180,90,150,i))
  a=dark(g);ck('pen draws',a>800,a);draw(g,line(60,300),'touch',3);ck('hand on the page draws nothing once a pen is used',dark(g)==a,(a,dark(g)))
  g.click('[data-kx=undo]');g.wait_for_timeout(80);u=dark(g);g.click('[data-kx=redo]');g.wait_for_timeout(80);ck('undo and redo',u<a and abs(dark(g)-a)<40,(a,u,dark(g)))
  g.click('[data-kt=rub]');draw(g,[[120,60],[120,120]]);r=dark(g);ck('eraser takes one stroke',r<a*.85 and r>a*.5,(a,r));g.keyboard.press('Control+z');g.wait_for_timeout(80);ck('and undo brings it back',abs(dark(g)-a)<40)
  g.click('[data-kt=mark]');g.click('[data-kc="0"]');draw(g,line(60,90,300));g.click('[data-kt=pen]');g.click('[data-kc="1"]');draw(g,line(60,200,400));g.screenshot(path='h1.png')
  g.click('[data-kx=done]');g.wait_for_timeout(4000);t=g.input_value('#ex');ck('picture in the note, text below it',g.locator('#em .hw img').count()==1 and 'the sea was loud' in t,t);g.screenshot(path='h2.png');g.wait_for_timeout(3500)
  P=[x for x in D.f.values() if x['name'].startswith('Handwriting ')];ck('a real PNG in Drive',len(P)==1 and P[0]['data'][:4]==b'\x89PNG' and b'lvSt' in P[0]['data'],[x['name'] for x in P])
  from PIL import Image;import io;im=Image.open(io.BytesIO(P[0]['data']));im.load();ck('other apps can open it',im.size[0]>1000,im.size)
  md=[x['data'].decode() if isinstance(x['data'],bytes) else x['data'] for x in D.f.values() if x['name'].endswith('.md') and 'sea was loud' in str(x['data'])];ck('text is in the note file, so search finds it',md and 'photo: "Media/Handwriting' in md[0],md)
  # Continue on another device
  m=dev(390,800);sync(m);m.evaluate("[...document.querySelectorAll('#v .card')].find(x=>x.innerText.includes('Mara')||x.querySelector('img')).click()");m.wait_for_timeout(900);m.click('[data-ink]');m.wait_for_timeout(700);ck('same strokes on the phone',m.is_visible('#ink') and dark(m)>300);m.screenshot(path='h3.png');D.ocr='extra words'
  draw(m,line(40,430,200),'touch',4);m.click('[data-kx=done]');
  import time;T=time.time()
  while time.time()-T<25 and 'extra words' not in m.input_value('#ex'):m.wait_for_timeout(250)
  print('     the new words took',round(time.time()-T,1),'s');m.wait_for_timeout(800);t=m.input_value('#ex');ck('only the new words are added',t.count('the sea was loud')==1 and t.rstrip().endswith('extra words'),t);m.wait_for_timeout(3500);sync(g);t=g.input_value('#ex') if g.evaluate("document.querySelector('#ed').open") else '';ck('back on the first device','extra words' in t and g.locator('#em .hw img').count()==1,t)
  # Offline, and closed before Done
  D.down=False;c=g.context;c.route('**/*googleapis.com/**',lambda r:r.abort());g.evaluate("Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false})")
  g.evaluate("document.querySelector('#ed').close();location.hash='ink'");g.wait_for_timeout(500);draw(g,line(60,90));g.click('[data-kx=done]');g.wait_for_timeout(900);ck('without internet it waits','Waits for internet' in g.inner_text('#em'),g.inner_text('#em'));g.evaluate("document.querySelector('#ed').close();location.hash='ink'");g.wait_for_timeout(500);draw(g,line(60,90));draw(g,line(60,190));g.wait_for_timeout(1000)
  n=g.locator('#v .card').count();c.unroute('**/*googleapis.com/**');D.ocr='later text';g.wait_for_timeout(900);g.goto('about:blank');g.goto('http://localhost:8821/');g.wait_for_timeout(1500);k=g.locator('#v .card').count();ck('closed before Done: the page is saved',k==n+1,(n,k));g.wait_for_timeout(9000);ck('back online: both are written out',g.evaluate("[...document.querySelectorAll('#v .card')].filter(x=>x.innerText.includes('later text')).length")==2 or sum('later text' in str(x['data']) for x in D.f.values() if x['name'].endswith('.md'))==2)
  # A foreign picture with the same name
  ck('nothing left behind in Exports',not [x['name'] for x in D.f.values() if x['name']=='Text from a photo' and not x.get('trashed')],[x['name'] for x in D.f.values()])
print(er[:3],'FAILS',bad)
