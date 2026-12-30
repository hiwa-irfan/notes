"""An iPad has three hidden pixels beside the words in a text box. The cursor must still stand where the letters are."""
import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
er=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:300]);bad+=not c
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for pad in(0,3):
   for w,h in((1194,834),(834,560),(390,420)):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block');g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)))
    g.route('**/',lambda r:(lambda q:r.fulfill(response=q,body=q.text().replace('</head>','<style>.zw textarea{padding:0 %dpx!important}</style></head>'%pad)))(r.fetch()))
    g.goto('http://localhost:8821/#type');g.wait_for_timeout(1200)
    n=g.evaluate("parseFloat(getComputedStyle(document.querySelector('#zm')).paddingLeft)");ck(f'{w}, {pad} pixels: noticed',n==pad,n)
    # Many lengths, because a wrong width only shows where a line is just full
    miss=[]
    for k in range(12):
      g.keyboard.insert_text('and the rain '[:3+k%9]+' word'*(k*3+1));g.wait_for_timeout(30)
      x=g.evaluate("()=>{const t=document.querySelector('#zt'),h=t.style.height;t.style.height='0px';const s=t.scrollHeight;t.style.height=h;return [s,document.querySelector('#zm').offsetHeight]}")
      if abs(x[0]-x[1])>1:miss.append(x)
    ck('the copy has the same lines',not miss,miss)
    g.wait_for_timeout(900);y=g.evaluate("()=>{const u=document.querySelector('#zu i').getBoundingClientRect(),m=document.querySelector('#zm span').getBoundingClientRect(),l=document.querySelector('#zlc').getBoundingClientRect();return [u.left-m.left,l.left+l.width/2-u.left-u.width/2]}");ck('cursor and light are at the next letter',abs(y[0])<1.5 and abs(y[1])<1.5,y)
    before=g.evaluate("performance.now()");n=g.evaluate("()=>new Promise(r=>{let n=0;const o=new MutationObserver(l=>n+=l.length);o.observe(document.querySelector('#zen'),{attributes:true,attributeFilter:['style']});document.execCommand('insertText',false,'x');setTimeout(()=>r(n),700)})");ck('the page itself is not restyled while it moves',n==0,n)
    c.close()
print(er,'FAILS',bad)
