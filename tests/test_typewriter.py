import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
er=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:300]);bad+=not c
# Where the cursor stands, against where the browser itself would put its own in the same text
WHERE="()=>{const u=document.querySelector('#zu i').getBoundingClientRect(),m=document.querySelector('#zm span').getBoundingClientRect();return [Math.round(u.left),Math.round(u.right),Math.round(m.left),getComputedStyle(document.querySelector('#zu')).display]}"
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for w,h in((1280,800),(390,700)):
    g=b.new_page(viewport={'width':w,'height':h});g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8821/#type');g.wait_for_timeout(1200);t=lambda s:(g.keyboard.insert_text(s),g.wait_for_timeout(900))
    t('Morning');a=g.evaluate(WHERE);ck(f'{w}: stands after the last letter',abs(a[0]-a[2])<2 and a[3]=='block',a)
    L=g.evaluate("()=>{const c=getComputedStyle(document.querySelector('#zen')),r=document.querySelector('#zu i').getBoundingClientRect();return [parseFloat(c.getPropertyValue('--cx')),r.left+r.width/2,parseFloat(c.getPropertyValue('--cy')),r.top]}");ck('the light starts at the cursor',abs(L[0]-L[1])<2 and abs(L[2]-L[3])<9,L)
    t('\n\nئەم بەیانییە');a=g.evaluate(WHERE);ck('left of a Kurdish line',abs(a[1]-a[2])<2 and a[2]>w*.4,a)
    t('\nend');g.evaluate("document.querySelector('#zt').setSelectionRange(3,3)");g.wait_for_timeout(500);a=g.evaluate(WHERE);ck('in the middle: small',abs(a[0]-a[2])<2 and g.locator('#zen.mid').count()==1,a)
    g.evaluate("document.querySelector('#zt').select()");g.wait_for_timeout(300);ck('selected text: no cursor',g.evaluate(WHERE)[3]=='none')
    g.focus('#zn');g.wait_for_timeout(300);ck('in the title: the normal cursor',g.evaluate(WHERE)[3]=='none');g.focus('#zt');g.keyboard.press('Control+End');t('\nline'*60)
    q="document.querySelector('#zu i').getBoundingClientRect().top";last=None
    for _ in range(60):
      now=g.evaluate(q)
      if last is not None and abs(now-last)<.5:break
      last=now;g.wait_for_timeout(250)
    a=g.evaluate("()=>document.querySelector('#zu i').getBoundingClientRect().top/innerHeight");ck('long text stays on screen',.4<a<.75,a)
    for _ in range(12):g.keyboard.press('a')
    g.wait_for_timeout(300);ck('what was typed is what was saved',g.input_value('#zt').endswith('line'+'a'*12))
    if w>1000:g.screenshot(path='typewriter.png');g.click('#zx');g.wait_for_timeout(300);g.evaluate("[...document.querySelectorAll('#zk button')].find(b=>/Paper/.test(b.textContent)).click()");g.click('#zx');g.wait_for_timeout(1500);ck('cursor is back after the colours',g.evaluate(WHERE)[3]=='block');g.screenshot(path='paper.png')
print(er,'FAILS',bad)
