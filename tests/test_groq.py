import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
import base64,re
U='http://localhost:8821/';D=Drive();D.need=False;er=[];bad=0;mode=['ok'];got=[]
PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGNk+M9Qz0AEYBxVSF+FAAhKDveksOjmAAAAAElFTkSuQmCC')
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
fold=D.put('Leaves',mime=F);me=D.put('Media',mime=F,parent=fold)
D.put('p.png',PNG,mime='image/png',parent=me);D.put('old.webm',b'\x1aE\xdf\xa3'+b'x'*900,mime='video/webm',parent=me)
D.put('Sparkle.md','---\ntitle: "Sparkle- radwimps translation"\nphoto: "Media/p.png"\ntags: [lyrics]\n---\n\nIt seems this world still wants to keep me on a close leash and more words here\n\nmore',parent=fold)
D.put('Old talk.md','---\ntitle: "Old talk"\nvoice: "Media/old.webm"\n---\n\n\u26a0\ufe0f *Transcription failed*\n',parent=fold)
def gq(r):
  h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
  if r.request.method=='OPTIONS':return r.fulfill(status=204,headers=h)
  a=r.request.headers.get('authorization','')
  if a!='Bearer gsk_'+'a'*30:return r.fulfill(status=401,body='{"error":{"message":"Invalid API Key"}}',headers=h)
  if r.request.url.endswith('/models'):return r.fulfill(status=200,body='{}',headers=h)
  if mode[0]=='busy':return r.fulfill(status=429,body='{}',headers=h)
  b=r.request.post_data_buffer or b'';got.append((len(b),b'whisper-large-v3' in b,re.findall(rb'filename="([^"]+)"',b)));r.fulfill(status=200,body='{"text":" Buy lamp oil for the storm. Then call mother <b>x</b>."}',headers=h)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME,args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
  for w,hh in((1366,860),(390,800)):
    mode[0]='ok';got.clear();c=b.new_context(viewport={'width':w,'height':hh},service_workers='block',permissions=['microphone']);D.wire(c);c.route('https://api.groq.com/**',gq);g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto(U);g.wait_for_timeout(900)
    op=lambda:(g.evaluate("document.querySelector('#sy').open||document.querySelector('[data-a=drive]').click()"),g.wait_for_timeout(300))
    def rec(ms=1500):g.evaluate("document.querySelector('[data-a=talk]').click()");g.wait_for_timeout(ms);g.click('#rs');g.wait_for_timeout(1600)
    op();g.click('[data-y=in]');g.wait_for_timeout(1300);g.click('[data-fo]');g.wait_for_timeout(400);g.click('[data-y=use]');g.wait_for_timeout(1800);g.click('[data-y=x]');g.wait_for_timeout(900)
    bx=g.evaluate("(()=>{const c=document.querySelector('.card.photo .cp');const k=[...c.children].map(e=>e.getBoundingClientRect());return [getComputedStyle(c).display,k.every((r,i)=>!i||r.top>=k[i-1].bottom-1)]})()");ck('photo caption stacks',bx==['block',True],bx);g.screenshot(path=f'g1_{w}.png')
    rec();ck('nothing sent without a key',got==[]);g.click('[data-vs=no]');g.wait_for_timeout(400)
    op();g.fill('#gkey','hello');g.click('[data-y=gon]');g.wait_for_timeout(200);ck('odd key refused',g.locator('#gkey').count()==1)
    g.fill('#gkey','gsk_'+'b'*30);g.click('[data-y=gon]');g.wait_for_timeout(600);ck('wrong key refused','did not accept' in g.text_content('#toast') and g.locator('#gkey').count()==1);g.fill('#gkey','gsk_'+'a'*30);g.click('[data-y=gon]');g.wait_for_timeout(700);ck('key taken',g.locator('[data-y=goff]').count()==1);g.locator('[data-y=goff]').scroll_into_view_if_needed();g.screenshot(path=f'g2_{w}.png')
    g.click('[data-y=gall]');g.wait_for_timeout(2500);ck('older ones written down',len(got)==2 and all(x[1] and x[0]>900 for x in got),got);g.click('[data-y=x]');g.wait_for_timeout(4500)
    t=D.named('Old talk.md')[0]['data'].decode();ck('failed line replaced','Buy lamp oil' in t and 'failed' not in t,t)
    got.clear();rec();ck('new one written down',len(got)==1 and 'Buy lamp oil' in g.text_content('#vx') and g.input_value('#vn').startswith('Buy lamp oil'),(got,g.text_content('#vx'),g.input_value('#vn')));ck('no markup slips in',g.locator('#vx b').count()==0);g.screenshot(path=f'g3_{w}.png');g.click('[data-vs=ok]');g.wait_for_timeout(500)
    mode[0]='busy';got.clear();rec();g.click('[data-vs=no]');g.wait_for_timeout(300);op();ck('limit reached says so','free limit' in g.inner_text('#syb') and '1 waiting' in g.inner_text('#syb'),g.inner_text('#syb')[-300:]);g.click('[data-y=x]')
    mode[0]='ok';g.reload();g.wait_for_timeout(5200);ck('the waiting one follows after a restart',len(got)==1,got)
    c.set_offline(True);got.clear();rec();g.click('[data-vs=no]');g.wait_for_timeout(400);ck('offline waits',got==[]);c.set_offline(False);g.wait_for_timeout(3500);ck('goes when back online',len(got)==1,got)
    op();g.click('[data-y=goff]');g.wait_for_timeout(300);got.clear();g.click('[data-y=x]');rec();ck('off means off',got==[]);c.close()
    for f in list(D.f.values()):
      if f['name']=='Old talk.md':f['data']='---\ntitle: "Old talk"\nvoice: "Media/old.webm"\n---\n\n\u26a0\ufe0f *Transcription failed*\n'.encode();f['modifiedTime']=D.now()
      elif f['parents']==[fold] and f['name'] not in('Sparkle.md','Media'):f['trashed']=True
print(er[:3],'FAILS',bad)
