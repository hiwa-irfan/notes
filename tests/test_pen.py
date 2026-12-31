import os;CHROME=os.environ.get('CHROME') or None;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
# Writing with a pen: every part of a line is there, the other hand undoes and erases, and a resting hand does nothing
bad=0;er=[]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:300],flush=True);bad+=not c
SRC=open(ROOT+'/app.js').read().rstrip()[:-1]+";window.T={K,inkView,kc,kl};}"
JS="""()=>{const l=T.kl;window.ev=(t,id,type,x,y,q,o={})=>{const r=l.getBoundingClientRect();l.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:id,pointerType:type,isPrimary:true,button:0,buttons:t==='pointerup'?0:1,clientX:r.left+x,clientY:r.top+y,pressure:q??(type==='pen'?.5:0),width:20,height:20,...o}))};
window.fr=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));let id=100;
window.line=async(P,type='pen')=>{const i=id++;ev('pointerdown',i,type,...P[0]);for(const p of P.slice(1)){ev('pointermove',i,type,...p);if(Math.random()<.4)await fr()}ev('pointerup',i,type,...P.at(-1));await fr()};
window.tap=async(P,o)=>{const I=P.map(()=>id++);P.forEach((p,k)=>ev('pointerdown',I[k],'touch',...p,0,o));await fr();P.forEach((p,k)=>ev('pointerup',I[k],'touch',...p,0,o));await fr()};
window.wave=(x,y,w=200,n=60)=>Array.from({length:n},(_,i)=>[x+i*w/n,y+18*Math.sin(i/4),.3+.3*Math.abs(Math.sin(i/7))]);
window.diff=()=>{const g=T.kc.getContext('2d'),W=T.kc.width,H=T.kc.height,a=g.getImageData(0,0,W,H).data;T.K.L.clear();T.inkView();const b=g.getImageData(0,0,W,H).data;let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])>90)n++;return n};
window.S=()=>[T.K.S.length,T.K.tool,T.K.T.size,Math.round(T.K.top)]}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for w,h,d in((820,1180,2),(1180,820,2),(390,800,3)):
    c=b.new_context(service_workers='block',viewport={'width':w,'height':h},device_scale_factor=d);c.route('**/app.js',lambda r:r.fulfill(body=SRC,content_type='text/javascript'));g=c.new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(400);g.evaluate("location.hash='ink'");g.wait_for_timeout(500);g.evaluate(JS);e=g.evaluate
    e("async()=>{for(let i=0;i<3;i++)await line(wave(40,60+i*60),'touch')}");ck(f'{w}: a finger can write more than one line',e('S()')[0]==3,e('S()'))
    e("tap([[60,300],[160,300]])");ck('two fingers undo',e('S()')[0]==2,e('S()'));e("tap([[60,300],[160,300],[240,300]])");ck('three redo',e('S()')[0]==3,e('S()'))
    e("async()=>{for(let i=0;i<4;i++)await line(wave(40,250+i*50,280,90));await line([[300,60,.2],[300.4,60.2,.3]])}");ck('pen lines and a dot',e('S()')[0]==8,e('S()'));ck('what you saw while writing is what is kept',e('diff()')<60,e('diff()'))
    e("async()=>{ev('pointerdown',50,'pen',40,480,.5);for(const q of wave(40,480,300,80))ev('pointermove',50,'pen',...q);await fr();T.inkView();for(const q of wave(340,480,-200,50))ev('pointermove',50,'pen',...q);ev('pointerup',50,'pen',140,470);await fr()}");ck('also when the page is drawn again halfway',e('S()')[0]==9 and e('diff()')<60,(e('S()'),e('diff()')))
    g.wait_for_timeout(600);e("tap([[60,300]])");e("tap([[62,303]])");ck('double tap: eraser',e('S()')[1]=='rub' and g.inner_text('#ksay')=='Eraser',(e('S()'),g.inner_text('#ksay')));g.wait_for_timeout(500);e("tap([[60,300]])");e("tap([[62,303]])");ck('and back to the pen',e('S()')[1]=='pen',e('S()'))
    g.wait_for_timeout(500);e("tap([[60,300]],{width:90,height:120})");e("tap([[62,303]],{width:90,height:120})");ck('a resting hand is not a tap',e('S()')[1]=='pen',e('S()'));t=e('S()')
    e("async()=>{ev('pointerdown',70,'touch',200,300);for(let i=0;i<5;i++)ev('pointermove',70,'touch',200,300-i);ev('pointerup',70,'touch',200,296);await fr()}");ck('a hand that shifts a little does not move the page',e('S()')==t,(t,e('S()')))
    if h<900:
      e("async()=>{await line(wave(40,h=T.K.top*T.K.k+T.kc.clientHeight-40));ev('pointerdown',999,'mouse',0,0);ev('pointerup',999,'mouse',0,0)}".replace('h=',''));g.wait_for_timeout(600);e("async()=>{ev('pointerdown',71,'touch',200,300);for(let i=0;i<30;i++){ev('pointermove',71,'touch',200,300-i*5);await fr()}ev('pointerup',71,'touch',200,150)}");g.wait_for_timeout(900);ck('a finger still scrolls',e('S()')[3]>40,e('S()'))
    e("ev('pointermove',80,'pen',200,200,0,{buttons:0})");ck('hover shows where the pen will write',not e("document.querySelector('#kh').hidden"));e("ev('pointerdown',80,'pen',200,200)");ck('and goes when it writes',e("document.querySelector('#kh').hidden"));e("ev('pointerup',80,'pen',200,200)")
    n=e('S()')[0];g.click('[data-kx=undo]');ck('undo button',e('S()')[0]==n-1);g.click('[data-kx=more]');g.wait_for_timeout(200);g.screenshot(path=f'pen{w}.png');c.close()
print(er[:3]);bad+=len(er);print('FAILS',bad)
