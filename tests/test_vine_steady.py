import os,random,datetime;CHROME=os.environ.get('CHROME') or None;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
# While notes keep coming in, the vine stays: every frame, every note on the screen has its leaf, fully visible
bad=0;er=[]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
SRC=open(ROOT+'/app.js').read().rstrip();SRC=SRC[:-1]+";window.T={get N(){return N},set N(x){N=x},draw};}"
def notes(n):
  R=random.Random(4);W='quiet harbour lantern orange winter ladder river the and slowly again window paper bird'.split();now=datetime.datetime(2026,12,25,20);L=[]
  for i in range(n):
    d=(now-datetime.timedelta(hours=i*9)).timestamp()*1000;L.append(dict(id=f'n{i}',t=' '.join(R.choices(W,k=3))+f' {i}',b=' '.join(R.choices(W,k=R.randint(4,50))),g=R.choice([['poem','sea'],['thought','time'],['story'],[]]),at=d,made=d,**({'pin':1} if i in(3,9) else {})))
  return L
WATCH="""()=>{window.F=[];const f=()=>{
 let op=1,far=0,none=0,n=0;const S=[...document.querySelectorAll('.vine')];S.forEach(s=>op=Math.min(op,+getComputedStyle(s).opacity));
 const L=[...document.querySelectorAll('.vine g[transform]')].map(g=>g.getScreenCTM()).filter(m=>m.f>-60&&m.f<innerHeight+60).map(m=>[m.e,m.f]);
 for(const e of document.querySelectorAll('.wall .card')){const r=e.getBoundingClientRect();if(r.top<90||r.top>innerHeight-60||+getComputedStyle(e).opacity<.99)continue;n++;
  const d=Math.min(999,...L.filter(([x,y])=>y>r.top-2&&y<r.top+60).map(([x])=>Math.min(Math.abs(x-r.left),Math.abs(x-r.right))));if(d===999)none++;else if(d>8)far++}
 F.push([S.length?op:0,none,far,n]);window.RAF=requestAnimationFrame(f)};f()}"""
def sum_(g):
  F=g.evaluate("(cancelAnimationFrame(RAF),F)");return len(F),min(f[0] for f in F),max(f[1] for f in F),max(f[2] for f in F),max(f[3] for f in F)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for w,h in((390,844),(1366,860)):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=w<500);c.route('**/app.js',lambda r:r.fulfill(body=SRC,content_type='text/javascript'));c.add_init_script("localStorage.setItem('leaves-look',JSON.stringify({mode:'light',theme:'vine',font:'google',mine:[]}))")
    g=c.new_page();g.on('pageerror',lambda e:er.append(e.stack[:300]));W=g.wait_for_timeout;g.goto('http://localhost:8821/');W(600);g.evaluate("L=>{window.ALL=L.map((n,i)=>[(i*379)%L.length,n]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);L=ALL;T.N=L.slice(0,40);T.draw()}",notes(700));W(1200)
    k=f'{w}: ';g.evaluate(WATCH)
    # as while Drive is read: 40 more, newest and oldest mixed, and the page is drawn again
    for i in range(10):g.evaluate("i=>{T.N=[...T.N,...ALL.slice(40+i*40,80+i*40)];T.draw()}",i);W(260)
    W(500);r=sum_(g);ck(k+f'never fades while notes come in ({r[0]} frames)',r[1]>.98,r);ck(k+'no note without a leaf',r[2]==0,r);ck(k+'leaves move with their notes',r[3]==0,r);ck(k+'something was watched',r[4]>1,r)
    # scrolling down right after opening, faster than the page fills up
    g.evaluate("()=>{T.N=ALL.slice();T.draw()}");g.evaluate(WATCH)
    for i in range(45):g.evaluate(f"scrollBy(0,{h*.45})");W(45)
    W(400);r=sum_(g);ck(k+'the vine keeps up with fast scrolling',r[2]==0 and r[1]>.98,r);W(2500);g.evaluate(WATCH);g.evaluate("scrollTo(0,0)");W(300);r=sum_(g);ck(k+'and back at the top',r[2]==0,r);c.close()
print(er[:3],'FAILS',bad+len(er))
