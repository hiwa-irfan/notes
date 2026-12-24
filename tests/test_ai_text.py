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
    mode[0]='busy';got.clear();rec();g.click('[data-vs=no]');g.wait_for_timeout(300);op();ck('limit reached says so','limit is reached' in g.inner_text('#syb') and '1 waiting' in g.inner_text('#syb'),g.inner_text('#syb')[-300:]);g.click('[data-y=x]')
    mode[0]='ok';g.reload();g.wait_for_timeout(5200);ck('the waiting one follows after a restart',len(got)==1,got)
    c.set_offline(True);got.clear();rec();g.click('[data-vs=no]');g.wait_for_timeout(400);ck('offline waits',got==[]);c.set_offline(False);g.wait_for_timeout(3500);ck('goes when back online',len(got)==1,got)
    op();g.click('[data-y=goff]');g.wait_for_timeout(300);got.clear();g.click('[data-y=x]');rec();ck('off means off',got==[]);c.close()
    for f in list(D.f.values()):
      if f['name']=='Old talk.md':f['data']='---\ntitle: "Old talk"\nvoice: "Media/old.webm"\n---\n\n\u26a0\ufe0f *Transcription failed*\n'.encode();f['modifiedTime']=D.now()
      elif f['parents']==[fold] and f['name'] not in('Sparkle.md','Media'):f['trashed']=True
  # Handwriting, read by Gemini, by Groq, and by Google Drive when the AI can not
  D.ocr='read by Drive';sent=[];GM=['ok']
  def gm(r):
    h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
    if r.request.method=='OPTIONS':return r.fulfill(status=204,headers=h)
    if r.request.headers.get('x-goog-api-key')!='AIza'+'b'*35:return r.fulfill(status=400,body='{"error":{"details":[{"reason":"API_KEY_INVALID"}]}}',headers=h)
    if r.request.method=='GET':return r.fulfill(status=200,body='{}',headers=h)
    m=r.request.url.split('models/')[1].split(':')[0];j=json.loads(r.request.post_data);d=j['contents'][0]['parts'][0]['inline_data'];sent.append((m,d['mime_type'],base64.b64decode(d['data'])[:4]))
    if GM[0]=='busy':return r.fulfill(status=429,body='{}',headers=h)
    if m!='gemini-flash-latest':return r.fulfill(status=404,body='{}',headers=h)
    r.fulfill(status=200,body=json.dumps({'candidates':[{'content':{'parts':[{'text':'hmm','thought':True},{'text':'read by Gemini'}]}}]}),headers=h)
  def gs(r):
    h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
    if r.request.method!='POST':return r.fulfill(status=200,body='{}',headers=h)
    j=json.loads(r.request.post_data);sent.append((j['model'],j['messages'][0]['content'][1]['image_url']['url'][:22]));r.fulfill(status=200,body=json.dumps({'choices':[{'message':{'content':'<think>x</think>\nread by Groq'}}]}),headers=h)
  c=b.new_context(viewport={'width':1100,'height':800},service_workers='block',permissions=['microphone']);D.wire(c);c.route('https://generativelanguage.googleapis.com/**',gm);c.route('https://api.groq.com/**',gs);g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto(U);g.wait_for_timeout(900)
  op();g.click('[data-y=in]');g.wait_for_timeout(1300);g.click('[data-fo]');g.wait_for_timeout(400);g.click('[data-y=use]');g.wait_for_timeout(1800);g.click('[data-y=x]')
  def key(k):
    op()
    if g.locator('[data-y=goff]').count():g.click('[data-y=goff]');g.wait_for_timeout(300)
    if k:g.fill('#gkey',k);g.click('[data-y=gon]');g.wait_for_timeout(700)
    s=g.inner_text('#syb');g.click('[data-y=x]');g.wait_for_timeout(200);return s
  def page():
    g.evaluate("document.querySelector('#ed').open&&document.querySelector('#ed').close();location.hash='ink'");g.wait_for_timeout(500);x=g.locator('#kl').bounding_box();g.mouse.move(x['x']+80,x['y']+90);g.mouse.down();[g.mouse.move(x['x']+80+i*9,x['y']+90+(i%3)*12) for i in range(20)];g.mouse.up();g.click('[data-kx=done]');g.wait_for_timeout(1800);return g.input_value('#ex')
  ck('wrong Gemini key refused','Remove the key' not in key('AIza'+'z'*35));ck('Gemini key taken','On, with Gemini' in key('AIza'+'b'*35))
  t=page();ck('Gemini reads it, and a retired model is skipped',t=='read by Gemini' and [x[0] for x in sent]==['gemini-3.8-flash','gemini-flash-latest'] and sent[1][1:]==('image/png',b'\x89PNG'),(t,sent))
  sent.clear();rec();ck('Gemini hears a voice note',sent and sent[-1][1].startswith('audio/') and 'read by Gemini' in g.text_content('#vx'),sent);g.click('[data-vs=no]');g.wait_for_timeout(300)
  GM[0]='busy';t=page();ck('AI busy: Drive reads it',t=='read by Drive',t);sent.clear();ck('Groq key taken','On, with Groq' in key('gsk_'+'a'*30));t=page();ck('Groq reads it',t=='read by Groq' and sent[0][1]=='data:image/png;base64,',(t,sent))
  sent.clear();key('');t=page();ck('without a key only Drive sees it',t=='read by Drive' and not sent,(t,sent))
  # Write it out again, and punctuation
  c.close();SAY=[];ask=[];D=Drive();D.need=False;D.put('Leaves',mime=F)
  def g3(r):
    h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
    if r.request.method!='POST':return r.fulfill(status=200,body='{}',headers=h)
    q=(r.request.post_data_buffer or b'');ask.append(b'name="prompt"' in q);x=SAY.pop(0) if SAY else {'text':''}
    r.fulfill(status=x.get('st',200),body=json.dumps(x),headers=h)
  c=b.new_context(viewport={'width':390,'height':800},service_workers='block',permissions=['microphone']);D.wire(c);c.route('https://api.groq.com/**',g3);g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto(U);g.wait_for_timeout(900)
  op();g.click('[data-y=in]');g.wait_for_timeout(1300);g.click('[data-fo]');g.wait_for_timeout(400);g.click('[data-y=use]');g.wait_for_timeout(1800);g.click('[data-y=x]')
  raw='we went to the harbour and the boats were all gone so we walked home in the rain';good='We went to the harbour, and the boats were all gone. So we walked home in the rain.'
  E=lambda t:{'text':t,'language':'english'}
  body=lambda:g.input_value('#ex')
  def put(t):
    if not g.is_visible('#ex'):g.locator('#ep').click(position={'x':5,'y':5})
    g.fill('#ex',t);g.wait_for_timeout(300)
  toast=lambda:g.text_content('#toast')
  g.wait_for_timeout(500);rec();g.click('[data-vs=no]');g.wait_for_timeout(400);g.locator('.card footer').first.click();g.wait_for_timeout(600);ck('no key: offers AI',g.locator('[data-a=toai]').count()==1)
  g.click('[data-a=toai]');g.wait_for_timeout(900);ck('and opens the place for the key',g.evaluate("document.activeElement.id")=='gkey',g.evaluate("document.activeElement.id"))
  SAY[:]=[];g.fill('#gkey','gsk_'+'a'*30);g.click('[data-y=gon]');g.wait_for_timeout(700);g.click('[data-y=x]');g.wait_for_timeout(300)
  def again(*x):SAY[:]=list(x);ask.clear();g.evaluate("document.querySelector('[data-a=again],[data-a=totext]').click()");g.wait_for_timeout(1300)
  g.evaluate("document.querySelector('#ed').close()");g.wait_for_timeout(300);g.locator('.card footer').first.click();g.wait_for_timeout(500)
  again(E(raw),E(good));ck('no punctuation: asks once more',ask==[False,True] and body()==good,(ask,body()))
  put('My own line about the day\n\n'+raw+'\n\n- [ ] buy rope');again(E(good));ck('good at once: asks once',ask==[False],ask);ck('old words replaced, my lines stay',body()=='My own line about the day\n\n'+good+'\n\n- [ ] buy rope',body());ck('button sits under the player',g.evaluate("document.querySelector('[data-a=again]').getBoundingClientRect().top>=document.querySelector('#em audio').getBoundingClientRect().bottom"));ck('says so','Written out again' in toast(),toast());g.screenshot(path=os.environ.get('SHOT','g4.png'))
  g.locator('#toast button').click();g.wait_for_timeout(400);ck('undo',raw in body() and good not in body(),body())
  put('A poem of mine that has nothing to do with it');again(E(good));ck('not sure: added below',body()=='A poem of mine that has nothing to do with it\n\n'+good and 'below' in toast(),(body(),toast()))
  again(E(good));ck('same text: nothing doubled',body().count(good)==1 and 'the same' in toast(),(body(),toast()))
  put(raw);again(E(raw),{'st':500,'error':'x'});ck('second try fails: first kept',body()==raw,body())
  put('old words here now');again(E(raw),E('Hello, how are you? I am fine, thanks.'));ck('second try is something else: first kept',raw in body() and 'Hello' not in body(),body())
  put(raw);again({'text':raw,'language':'finnish'});ck('other languages are left alone',ask==[False],ask)
  ar='ذهبنا الى الميناء وكانت القوارب قد رحلت كلها ثم مشينا الى البيت تحت المطر';ar2='ذهبنا الى الميناء، وكانت القوارب قد رحلت كلها. ثم مشينا الى البيت تحت المطر.'
  put(ar);again({'text':ar,'language':'Arabic'},{'text':ar2,'language':'Arabic'});ck('Arabic too',body()==ar2,(ask,body()))
  put('');g.evaluate("document.querySelector('#ed').close()");g.wait_for_timeout(300);g.locator('.card footer').first.click();g.wait_for_timeout(500);again({'text':'','language':'english'});ck('silence says so','No words' in toast(),toast())
print(er[:3],'FAILS',bad)
