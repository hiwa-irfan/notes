import os,random;CHROME=os.environ.get('CHROME') or None;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
# The wall draws only what is near the screen, and uses cards again. It must look the same as one drawn from nothing.
bad=0;er=[]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
SRC=open(ROOT+'/app.js').read().rstrip();SRC=SRC[:-1]+";window.T={get N(){return N},set N(x){N=x},get W(){return WALLS},draw,save,saveNow,SEL,selPaint,selEnd,SMALL,hits,mPut,mGet,toBin};}"
def notes(n):
  R=random.Random(4);W='quiet harbour lantern orange winter ladder river the and slowly again window paper bird'.split();L=[];t=1780000000000
  for i in range(n):
    d=t-i*3400000;L.append(dict(id=f'n{i}',t='' if i%4==0 else ' '.join(R.choices(W,k=3))+f' {i}',b=' '.join(R.choices(W,k=R.randint(2,90)))+f' {i}',g=R.choice([['poem','sea'],['thought','time'],['story'],[]]),at=d,made=d,**({'pin':1} if i in(3,9) else {})))
  return L
SEE="""()=>[...document.querySelectorAll('#v .wall')].map(w=>[...w.children].filter(c=>c.tagName=='DIV').map(c=>[...c.children].map(e=>e.outerHTML)))"""
FRESH="()=>{T.W.length=0;const v=document.querySelector('#v');v.innerHTML='';T.draw()}"
def same(a,b):
  if len(a)!=len(b):return f'walls {len(a)} {len(b)}'
  for w,z in zip(a,b):
    if len(w)!=len(z):return 'columns'
    for i,(c,d) in enumerate(zip(w,z)):
      k=min(len(c),len(d))
      for j in range(k):
        if c[j]!=d[j]:return f'column {i} place {j}: {c[j][:160]} <> {d[j][:160]}'
      if not k and (c or d):return 'one is empty'
  return ''
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for w,h in((390,844),(1366,860)):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=w<500);c.route('**/app.js',lambda r:r.fulfill(body=SRC,content_type='text/javascript'));g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(e.stack[:300]));W=g.wait_for_timeout;J=g.evaluate;k=f'{w}: '
    g.goto('http://localhost:8821/');W(500);L=notes(2000);J("L=>{T.N=L;T.draw();return T.saveNow()}",L);W(2500)
    n=g.locator('#v .card').count();ck(k+f'only what is near is on the page ({n})',10<n<140,n);H0=J('document.documentElement.scrollHeight')
    # Down in steps, faster than a thumb: nothing missing on the way
    gap=J("""async()=>{let bad=0;for(let i=0;i<60;i++){scrollBy(0,innerHeight*.8);await new Promise(r=>setTimeout(r,40));const c=[...document.querySelectorAll('#w2>div:not(.vine)')].map(x=>x.getBoundingClientRect().bottom);if(Math.min(...c)<innerHeight)bad++}return bad}""");ck(k+'no empty screen while scrolling',gap<3,gap)
    # Its place is kept when a note is opened and closed
    y=J('scrollY');id=J("()=>{const e=document.elementsFromPoint(innerWidth/4*(innerWidth>900?2.2:1),innerHeight/2).map(x=>x.closest('.card')).find(Boolean);window.E8=e;window.Y8=e.getBoundingClientRect().top;e.click();return e.dataset.n}");W(700);ck(k+'opens',J("document.querySelector('#ed').open"));J("document.querySelector('[data-a=close]').click()");W(700)
    z=J("[scrollY,E8.isConnected,[...document.querySelectorAll('#v .card')].find(e=>e.dataset.n==E8.dataset.n).getBoundingClientRect().top-Y8]");ck(k+'back at the same place, with the same card',abs(z[0]-y)<2 and (z[1] or w>1179) and abs(z[2])<2,(y,z))
    # To the very end at once
    t=J("async()=>{const t=performance.now();for(;;){scrollTo(0,1e9);await new Promise(r=>setTimeout(r,60));if(document.querySelectorAll('#v .card').length>=2000||performance.now()-t>40000)return performance.now()-t}}");W(400)
    ids=J("[...document.querySelectorAll('#v .card')].map(e=>e.dataset.n)");ck(k+f'every note is there at the end, once ({t/1000:.1f} s)',len(ids)==2000 and len(set(ids))==2000,(len(ids),len(set(ids))));H1=J('document.documentElement.scrollHeight');ck(k+'the scroll bar told the truth',.7<H0/H1<1.4,(H0,H1));ck(k+'no empty space below',J("getComputedStyle(document.querySelector('#w2')).marginBottom")=='24px')
    J("scrollTo(0,0)");W(300);J("T.draw()");W(300);n=g.locator('#v .card').count();ck(k+'back at the top it is light again',n<140,n)
    # Anything can happen between two drawings. Used again or made new, the page is the same.
    R=random.Random(w);wrong='';J("T.N=T.N.slice(0,160);T.draw()");W(500)
    for i in range(70):
      a=R.choice(['edit','edit','add','cut','pin','tag','find','all','pick','unpick','scroll','at']);x=R.random()
      J("""([a,x,i])=>{const L=T.hits(),n=L[Math.floor(x*x*L.length)]||T.N[0];
        if(a=='edit'){n.b+=' more words here '+i;n.at=Date.now()-1e5+i}else if(a=='add')T.N.push({id:'x'+i,t:'New '+i,b:'text '.repeat(1+Math.floor(x*50)),g:[],at:1780000000000-Math.floor(x*4e8),made:1780000000000});
        else if(a=='cut'&&T.N.length>20)T.N=T.N.filter(o=>o!==n);else if(a=='pin')n.pin=n.pin?0:1;else if(a=='tag')n.g=x<.5?['sea']:['story','time'];else if(a=='at')n.at-=36e5*30;
        else if(a=='find'){const q=document.querySelector('#q');q.value=['river','harbour','window 1','zzz'][Math.floor(x*4)];q.oninput()}else if(a=='all'){const q=document.querySelector('#q');q.value='';q.oninput()}
        else if(a=='pick'){T.SEL.add(n.id);T.selPaint()}else if(a=='unpick')T.selEnd();else if(a=='scroll')scrollTo(0,x*4000)}""",[a,x,i]);W(12)
      J('T.draw()');W(8);s=J(SEE);J(FRESH);r=same(s,J(SEE))
      if r:wrong=f'after {a} ({i}): {r}';break
    ck(k+'70 changes: the same as drawn from nothing',not wrong,wrong);J("T.selEnd();document.querySelector('#q').value='';document.querySelector('#q').oninput();scrollTo(0,0)");W(300)
    # Select all reaches the notes that are not drawn yet
    J("L=>{T.N=L;T.draw()}",L);W(300);J("T.SEL.add('n5');T.selPaint()");g.click('[data-sb=all]');W(200);ck(k+'select all means all','2000 selected' in g.inner_text('#sbar'),g.inner_text('#sbar'));J("scrollTo(0,3000)");W(900);ck(k+'cards that join are marked too',J("[...document.querySelectorAll('#v .card')].every(e=>e.classList.contains('pkd'))"));J("T.selEnd();scrollTo(0,0)");W(300);ck(k+'and let go',J("document.querySelectorAll('.pkd').length")==0)
    # Photos: a small copy, the card stays, the page is not drawn again
    J("""async()=>{const c=document.createElement('canvas');c.width=1600;c.height=1200;const x=c.getContext('2d');for(let i=0;i<900;i++){x.fillStyle=`hsl(${i*37%360} 60% 50%)`;x.fillRect(i*97%1600,i*61%1200,130,130)}const B=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));for(let i=0;i<40;i++)await T.mPut('P'+i+'.jpg',B);T.N=T.N.slice(0,400).map((n,i)=>i%10==4?{...n,img:{n:'P'+i/10+'.jpg'.replace('','')} }:n)}""")
    J("()=>{T.N.forEach((n,i)=>{if(n.img)n.img={n:'P'+Math.floor(i/10)+'.jpg'}});T.draw();window.PC=document.querySelector('.card.photo');window.CC=[...document.querySelectorAll('#v .card')]}");W(1800)
    z=J("""async()=>{const i=PC.querySelector('img');const s=await T.mGet('small:'+i.dataset.ph);return [PC.isConnected,i.src.startsWith('blob:'),i.naturalWidth,s&&s.size,CC.every(e=>e.isConnected),T.SMALL.size]}""");ck(k+'photo: small copy, same card',z[0] and z[1] and z[2]==640 and z[3] and z[4],z);ck(k+'photo: only the ones near the screen are read',0<z[5]<25,z[5]);s=J(SEE);J('T.draw()');ck(k+'photo: drawn again without a change',J("CC.every(e=>e.isConnected)") and not same(s,J(SEE)));J("PC.click()");W(1200);ck(k+'photo: the real one in its note',J("document.querySelector('#em img').naturalWidth")==1600,J("document.querySelector('#em img').naturalWidth"));g.screenshot(path=f'wall{w}.png');c.close()
print(er[:3],'FAILS',bad+len(er))
