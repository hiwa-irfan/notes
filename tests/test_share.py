import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
# What Android does when something is shared to Leaves: a form is sent to the app, and the app may be closed at any moment
bad=0;er=[]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:500],flush=True);bad+=not c
SEND="""async([o,F,go])=>{const f=document.createElement('form');f.method='POST';f.enctype='multipart/form-data';f.action='./?share';
 for(const k in o){const i=document.createElement('input');i.name=k;i.value=o[k];f.append(i)}
 const fd=new FormData();for(const k in o)fd.append(k,o[k]);
 for(const x of F){let b;if(x.w){const c=document.createElement('canvas');c.width=x.w;c.height=x.h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,x.w,x.h);g.fillStyle='#123';for(let i=0;i<(x.k||60);i++)g.fillRect(Math.random()*x.w,Math.random()*x.h,40,9);if(x.noise){const d=g.getImageData(0,0,x.w,x.h);for(let i=0;i<d.data.length;i++)if(i%4<3)d.data[i]=Math.random()*255;g.putImageData(d,0,0)}b=await new Promise(r=>c.toBlob(r,x.type))}
  else if(x.wav){const n=8000*x.wav,a=new DataView(new ArrayBuffer(44+n)),s=(p,t)=>[...t].forEach((c,i)=>a.setUint8(p+i,c.charCodeAt(0)));s(0,'RIFF');a.setUint32(4,36+n,true);s(8,'WAVEfmt ');a.setUint32(16,16,true);a.setUint16(20,1,true);a.setUint16(22,1,true);a.setUint32(24,8000,true);a.setUint32(28,8000,true);a.setUint16(32,1,true);a.setUint16(34,8,true);s(36,'data');a.setUint32(40,n,true);b=new Blob([a],{type:x.type})}
  else b=new Blob([x.text],{type:x.type});fd.append('files',new File([b],x.name,{type:x.type}))}
 return fetch('./?share',{method:'POST',body:fd,redirect:'manual'}).then(r=>r.type)}"""
NOTES="new Promise(r=>{const o=indexedDB.open('leaves',1);o.onsuccess=()=>{const q=o.result.transaction('notes').objectStore('notes').getAll();q.onsuccess=()=>r(q.result.sort((a,b)=>a.at-b.at))}})"
MEDIA="new Promise(r=>{const o=indexedDB.open('leaves',1);o.onsuccess=()=>{const s=o.result.transaction('media').objectStore('media'),K=s.getAllKeys();K.onsuccess=()=>r(K.result.filter(k=>!/^small:/.test(k)))}})"
LEFT="caches.has('lv-shared').then(async h=>h?(await(await caches.open('lv-shared')).keys()).length:0)"
U='http://localhost:8821/'
with sync_playwright() as p:
  c=p.chromium.launch(executable_path=CHROME).new_context(viewport={'width':390,'height':780});g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto(U);g.wait_for_timeout(2500);W=g.wait_for_timeout
  def send(o,F=[],look=True):
    r=g.evaluate(SEND,[o,F,0])
    if look:g.goto(U+'?shared=1');W(1500)
    return r
  shut=lambda:g.evaluate("document.querySelector('#ed').open&&document.querySelector('[data-a=close]').click()")
  # The real way in: a form that leaves the page, as Android does it
  g.evaluate("()=>{history.replaceState(0,'','./');}")
  g.goto('http://localhost:8821/manifest.webmanifest');g.set_content('<form method=post enctype=multipart/form-data action="http://localhost:8821/?share"><input name=title value="A page"><input name=text value="https://example.com/a"><input name=url value=""><input type=file name=files multiple></form>')
  g.evaluate("document.querySelector('form').submit()");W(3000)
  L=g.evaluate(NOTES);ck('a shared page becomes a note',len(L)==1 and L[0]['t']=='A page' and L[0]['b']=='https://example.com/a',L);ck('the address is clean again',g.url==U,g.url);ck('its note is open',g.evaluate("document.querySelector('#ed').open"));ck('and it says so','Saved as a note' in g.inner_text('#toast'));ck('nothing stays behind',g.evaluate(LEFT)==0);shut()
  send({},[dict(name='Screenshot_1.png',type='image/png',w=1080,h=2400)]);n=g.evaluate(NOTES)[-1];ck('a screenshot becomes a photo note',n.get('img') and n['img']['n'].endswith('.png'),n);ck('it keeps every pixel',g.evaluate("document.querySelector('#em img').naturalWidth")==1080,g.evaluate("document.querySelector('#em img').naturalWidth"));g.screenshot(path='share.png')
  g.reload();W(1500);ck('opening again makes nothing twice',len(g.evaluate(NOTES))==2)
  send({'title':'Trip','text':'the best ones'},[dict(name=f'{i}.jpg',type='image/jpeg',w=500,h=400) for i in range(3)]);n=g.evaluate(NOTES)[-1];ck('several photos and words are one note',n['t']=='Trip' and n['b']=='the best ones' and len(n.get('im',[]))==2,n);ck('three pictures in it',g.locator('#em .shots img').count()==3,g.locator('#em .shots img').count());shut()
  send({},[dict(name='big.png',type='image/png',w=2600,h=2000,noise=1)]);n=g.evaluate(NOTES)[-1];ck('a very big photo is made smaller',n['img']['n'].endswith('.jpg') and g.evaluate("document.querySelector('#em img').naturalWidth")==2080,(n['img'],g.evaluate("document.querySelector('#em img').naturalWidth")));shut()
  send({},[dict(name='Meeting.wav',type='audio/wav',wav=3)]);n=g.evaluate(NOTES)[-1];ck('a recording becomes a voice note',n['t']=='Meeting' and n['audio']['n'].endswith('.wav') and n.get('sec')==3,n);shut()
  send({},[dict(name='Ideas.md',type='',text='---\ntags: [garden]\n---\nPlant the *beans*'),dict(name='plain.txt',type='text/plain',text='<img src=x onerror=alert(1)>')]);L=g.evaluate(NOTES)[-2:];ck('two text files are two notes',{x['b'] for x in L}=={'Plant the *beans*','<img src=x onerror=alert(1)>'} and any(x['g']==['garden'] for x in L),L);ck('it says how many','2 notes' in g.inner_text('#toast'))
  k=len(g.evaluate(NOTES));send({},[dict(name='x.zip',type='application/zip',text='zip')]);ck('another kind of file: it says so',"can't make a note" in g.inner_text('#toast') and len(g.evaluate(NOTES))==k and g.evaluate(LEFT)==0,g.inner_text('#toast'));send({});ck('nothing shared, nothing made',len(g.evaluate(NOTES))==k)
  # Offline, and closed before the app could open
  c.set_offline(True);r=send({'text':'Shared on a train'},[dict(name='t.png',type='image/png',w=300,h=300)],False);ck('kept without internet',g.evaluate(LEFT)==2,(r,g.evaluate(LEFT)));g.close();g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(e.stack[:300]));W=g.wait_for_timeout;g.goto(U);W(2000);n=g.evaluate(NOTES)[-1];ck('and a note at the next start',n['b']=='Shared on a train' and n.get('img'),n);c.set_offline(False);shut()
  # Stopped between saving and tidying up
  k=len(g.evaluate(NOTES));g.evaluate(SEND,[{'text':'Only once'},[dict(name='o.png',type='image/png',w=300,h=300)],0]);g.evaluate("""async()=>{const c=await caches.open('lv-shared');window.K=[];for(const k of await c.keys())K.push([k.url,await(await c.match(k)).blob()]);const b=await caches.open('kept');for(const[u,x]of K)await b.put(u,new Response(x))}""");g.goto(U);W(1800);m=len(g.evaluate(MEDIA));g.evaluate("""async()=>{const c=await caches.open('lv-shared'),b=await caches.open('kept');for(const k of await b.keys())await c.put(k,await b.match(k))}""");g.goto(U);W(1800)
  ck('done twice, there once',len(g.evaluate(NOTES))==k+1 and len(g.evaluate(MEDIA))==m and g.evaluate(LEFT)==0,(k,len(g.evaluate(NOTES)),m,len(g.evaluate(MEDIA)),g.evaluate(LEFT)))
  # The store is full: it stays until it can be saved
  k=len(g.evaluate(NOTES));g.evaluate(SEND,[{'text':'Wait for me'},[],0]);h=c.new_page();h.on('pageerror',lambda e:er.append(e.stack[:300]));g.close();h.add_init_script("const P=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...a){if(this.name=='notes')throw new DOMException('full','QuotaExceededError');return P.apply(this,a)}");h.goto(U);h.wait_for_timeout(1800);ck('when saving fails it stays put',h.evaluate(LEFT)==1 and "couldn't be saved yet" in h.inner_text('#toast'),(h.evaluate(LEFT),h.inner_text('#toast')));h.close();g=c.new_page();g.goto(U);g.wait_for_timeout(1800);ck('and is saved the next time',len(g.evaluate(NOTES))==k+1 and g.evaluate(LEFT)==0,(k,len(g.evaluate(NOTES))))
  g.goto(U+'?title=Old&text=way');g.wait_for_timeout(1500);ck('the way it was before still works',any(x['t']=='Old' and x['b']=='way' for x in g.evaluate(NOTES)))
print(er[:3],'FAILS',bad+len(er))
