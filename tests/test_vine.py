import os,random,datetime;CHROME=os.environ.get('CHROME') or None;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
bad=0;er=[]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
SRC=open(ROOT+'/app.js').read().rstrip();assert SRC.endswith('}');SRC=SRC[:-1]+";window.T={get N(){return N},put(L){N=L;saveNow();draw()},draw,save,vine};}"
def notes(n):
  R=random.Random(4);W='quiet harbour lantern orange winter ladder river the and slowly again window paper bird'.split();now=datetime.datetime(2026,12,25,20);L=[]
  for i in range(n):
    d=(now-datetime.timedelta(hours=i*9)).timestamp()*1000;L.append(dict(id=f'n{i}',t='' if i%4==0 else ' '.join(R.choices(W,k=3)).capitalize()+f' {i}',b=' '.join(R.choices(W,k=R.randint(4,60)))+(f' [[{L[-1]["t"]}]]' if i%7==2 and L[-1]['t'] else ''),g=R.choice([['poem','sea'],['thought','time','2026'],['story'],[],['journal','family','food']]),at=d,made=d,**({'pin':1} if i in(3,9) else {})))
  return L
# Every leaf lies on the edge of its own note, whatever moved
ON="""()=>{const L=[...document.querySelectorAll('.vine g[transform]')].map(g=>{const r=g.getBoundingClientRect(),m=g.getScreenCTM();return [m.e,m.f,r.width]}).filter(x=>x[2]>7&&x[2]<24);
const C=[...document.querySelectorAll('.wall .card,.tm .tl2')].map(e=>e.getBoundingClientRect());return {cards:C.length,leaves:L.length,miss:C.filter(r=>!L.some(([x,y])=>(Math.abs(x-r.left)<6||Math.abs(x-r.right)<6)&&y>r.top-1&&y<r.bottom+1)).length}}"""
# Only the notes near the screen are drawn. Going down to the end brings the rest.
def every(g,n,s='.card'):
  while g.locator(s).count()<n:g.evaluate('scrollTo(0,1e9)');g.wait_for_timeout(30)
  g.evaluate('scrollTo(0,0)');g.wait_for_timeout(500)
def full(g,t,n):
  g.evaluate("t=>{Look.set({theme:t});window.t0=performance.now();T.draw()}",t)
  every(g,n);return g.evaluate('performance.now()-t0')
# Is a colour of the vine really on the screen?
def seen(g,sel):
  from PIL import Image;import io
  r=g.evaluate("s=>{const a=document.querySelector(s).getBoundingClientRect();return [a.left,a.right,a.top]}",sel);im=Image.open(io.BytesIO(g.screenshot())).convert('RGB');W,H=im.size;n=0
  for x in range(0,W):
    for y in range(max(0,int(r[2])),min(H,int(r[2])+120)):
      c=im.getpixel((x,y));n+=all(abs(a-b)<8 for a,b in zip(c,(179,165,143)))
  return n
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for w,h,n in((390,844,70),(360,740,70),(820,1100,70),(1366,860,70),(1366,860,2000)):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=w<500,color_scheme='light');c.route('**/app.js',lambda r:r.fulfill(body=SRC,content_type='text/javascript'));g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(e.stack[:300]));W=g.wait_for_timeout;k=f'{w}/{n}: '
    g.goto('http://localhost:8821/');g.wait_for_function('window.T');g.evaluate('L=>T.put(L)',notes(n));W(900+n)
    ck(k+'nothing in Snow',g.locator('.vine').count()==0);snow=g.evaluate("getComputedStyle(document.querySelector('.wall')).gap+getComputedStyle(document.documentElement).getPropertyValue('--c0')")
    g.evaluate("document.querySelector('[data-a=look]').click()");W(400);g.click('[data-lt=vine]');W(300);g.click('[data-la=x]');W(900+n*2)
    if n>99:
      a=full(g,'snow',n);W(500);z=full(g,'vine',n);print(f'     2,000 notes all on the page: Snow {a/1000:.1f} s, Vine {z/1000:.1f} s');ck(k+'loads about as fast',z<a*1.5+500);W(1500)
    every(g,n);x=g.evaluate(ON);ck(k+'a leaf on every note',x['cards']==n and x['miss']==0,x);ck(k+'you can see it',seen(g,'#w2')>80,seen(g,'#w2'));ck(k+'nothing sticks out',g.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    if n<100:
      # a note grows, the page gets another width, a search
      g.evaluate("document.querySelector('.wall .card .t').style.minHeight='420px'");W(500);x=g.evaluate(ON);ck(k+'follows a note that grows',x['miss']==0,x)
      g.set_viewport_size({'width':w+30,'height':h});W(1500);x=g.evaluate(ON);ck(k+'follows the width',x['miss']==0,x);g.set_viewport_size({'width':w,'height':h});W(400)
      g.locator('.wall .card').nth(1).click(position={'x':3,'y':34});W(600);ck(k+'a tap on a leaf opens the note',g.evaluate("document.querySelector('#ed').open"));g.evaluate("document.querySelector('[data-a=close]').click()");W(900);x=g.evaluate(ON);ck(k+'right after closing',x['miss']==0,x)
      g.fill('#q','harbour');W(1100);x=g.evaluate(ON);ck(k+'in a search',0<x['cards']<n and x['miss']==0,x);g.fill('#q','');W(700)
      g.evaluate("window.v0=document.querySelector('.vine');T.draw()");ck(k+'no gap when drawn again',g.locator('.vine').count()>0)
    else:
      t=g.evaluate("()=>{const e=document.querySelector('#w2'),t=performance.now();T.vine(e);return performance.now()-t}");d=g.evaluate("()=>{const t=performance.now();T.draw();return performance.now()-t}");Look="Look.set({theme:'%s'})";g.evaluate(Look%'snow');W(300);d0=g.evaluate("()=>{const t=performance.now();T.draw();return performance.now()-t}");print(f'     2,000 notes: all of the vine {t:.0f} ms, a redraw {d:.0f} ms, in Snow {d0:.0f} ms');ck(k+'quick',t<150 and d<d0+60,(t,d,d0));g.evaluate(Look%'vine');g.evaluate('T.draw()');W(4000)
    g.evaluate("document.querySelector('[data-v=index]').click()");W(500);g.evaluate("document.querySelector('[data-gb=date]').click()");W(900);every(g,n,'.tl2');W(300);x=g.evaluate(ON);ck(k+'timeline',x['cards']==n and x['miss']==0,x);ck(k+'you can see it there',seen(g,'.tm')>40,seen(g,'.tm'));ck(k+'no empty space below',g.evaluate("()=>{const h=()=>document.documentElement.scrollHeight,a=h();document.querySelectorAll('.vine').forEach(x=>x.style.display='none');const b=h();document.querySelectorAll('.vine').forEach(x=>x.style.display='');return a-b}")<2);ck(k+'timeline fits',g.evaluate("document.documentElement.scrollWidth<=innerWidth"));g.screenshot(path=f'vt{w}_{n}.png')
    g.evaluate("scrollTo(0,99999999)");W(500);g.screenshot(path=f'vb{w}_{n}.png');g.evaluate("scrollTo(0,0)");g.evaluate("document.querySelector('[data-v=notes]').click()");W(900+n*2);g.screenshot(path=f'vn{w}_{n}.png')
    if n<100:
      g.evaluate("document.querySelector('[data-a=look]').click()");W(400);g.screenshot(path=f'vl{w}.png');g.click('[data-la=x]')
      g.evaluate("Look.set({theme:'snow'})");g.evaluate('T.draw()');W(700);ck(k+'Snow is as it was',g.locator('.vine').count()==0 and g.evaluate("getComputedStyle(document.querySelector('.wall')).gap+getComputedStyle(document.documentElement).getPropertyValue('--c0')")==snow)
    c.close()
  # Your own theme made from Vine keeps the vine
  g=b.new_context(service_workers='block').new_page();g.goto('http://localhost:8821/');g.wait_for_timeout(500);g.evaluate("Look.set({theme:'vine'});document.querySelector('[data-a=look]').click()");g.wait_for_timeout(300);g.click('[data-la=new]');g.wait_for_timeout(300);ck('your own copy keeps the vine',g.evaluate("!!Look.now().vine&&Look.now().id!=='vine'&&document.documentElement.hasAttribute('data-vine')"))
print(er[:3],'FAILS',bad+len(er))
