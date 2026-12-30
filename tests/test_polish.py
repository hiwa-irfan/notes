import os;CHROME=os.environ.get('CHROME') or None;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
bad=0;er=[]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:300],flush=True);bad+=not c
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for w,h in((390,844),(1366,860)):
   for old in(0,1): # old: a browser that can't size the box by itself
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=w<500);g=c.new_page();g.set_default_timeout(8000);g.on('pageerror',lambda e:er.append(e.stack[:300]));W=g.wait_for_timeout;J=g.evaluate;k=f'{w}{" old browser" if old else ""}: '
    if old:g.add_init_script("CSS.supports=()=>false;addEventListener('DOMContentLoaded',()=>document.querySelector('#et').style.setProperty('field-sizing','fixed'))")
    g.goto('http://localhost:8821/');W(500);J("()=>{const b=document.createElement('button');b.dataset.a='new';document.body.append(b);b.click();b.remove()}");W(500)
    if not J("document.querySelector('#ed').open"):g.keyboard.press('n');W(400)
    H=lambda:J("(()=>{const e=document.querySelector('#et');return [e.offsetHeight,e.scrollHeight,parseFloat(getComputedStyle(e).lineHeight)]})()")
    g.fill('#et','Short');W(100);a=H();ck(k+'a short title is one line',a[0]<a[2]*1.5,a);g.fill('#et','A much longer title that has to go on below because it does not fit beside itself');W(100);a=H();ck(k+'a long title is all there',a[0]>=a[1]-1 and a[0]>a[2]*1.8,a)
    g.fill('#et','');g.focus('#et');g.keyboard.insert_text('Pasted\nin two');W(150);ck(k+'a pasted title stays one line of text',g.input_value('#et')=='Pasted in two',g.input_value('#et'))
    g.keyboard.press('Enter');W(300);ck(k+'Enter goes to the text',J("document.activeElement.id")=='ex' and g.input_value('#et')=='Pasted in two');g.keyboard.type('body');g.keyboard.press('Escape');W(500);ck(k+'saved','Pasted in two' in g.inner_text('#v'))
    ck(k+'nothing sticks out',J("document.documentElement.scrollWidth<=innerWidth"));c.close()
  # A thin edge belongs round a small window, not round one that fills the screen
  for w,h in((360,780),(820,1180),(1000,800)):
    g=b.new_context(viewport={'width':w,'height':h},service_workers='block').new_page();g.goto('http://localhost:8821/');g.wait_for_timeout(500)
    O=lambda d,full=False:g.evaluate("([i,f])=>{const d=document.querySelector(i);d.classList.toggle('full',f);d.showModal();const s=getComputedStyle(d),o=s.outlineStyle!='none'&&parseFloat(s.outlineWidth)>0;d.close();d.classList.remove('full');return o}",[d,full])
    ck(f'{w}: no frame round a full screen note',not O('#ed',True) and (w>820 or not O('#ed')));ck(f'{w}: no frame round the reading page',not O('#rd'));ck(f'{w}: small windows keep their edge',O('#so') and (w<=820 or O('#ed')));g.context.close()
  # The dot means the same in every theme
  g=b.new_context(service_workers='block').new_page();g.goto('http://localhost:8821/');g.wait_for_timeout(500);C=lambda t:g.evaluate("t=>{Look.set({theme:t});const s=getComputedStyle(document.documentElement);return ['--wait','--ok','--busy','--bad'].map(k=>s.getPropertyValue(k))}",t);ck('status colours are the same in Vine',C('snow')==C('vine') and all(C('vine')),C('vine'))
print(er[:3],'FAILS',bad+len(er))
