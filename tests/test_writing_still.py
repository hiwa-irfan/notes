import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
# The page must stay still while you type on one line, in both writing pages, in a short and a long note
bad=0;er=[]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:300],flush=True);bad+=not c
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for w,h in((392,490),(1280,800)):
    for lines in(3,10,60):
      for mode in('focus','type'):
        c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=w<500);c.add_init_script(f"localStorage.setItem('leaves-write','{mode}');localStorage.setItem('leaves-keys','off')");g=c.new_page();g.set_default_timeout(8000);g.on('pageerror',lambda e:er.append(e.stack[:300]));W=g.wait_for_timeout;k=f'{w} {mode} {lines} lines: '
        g.goto('http://localhost:8821/');W(500);g.evaluate("m=>{const b=document.createElement('button');b.dataset.a='new'+m;document.body.append(b);b.click();b.remove()}",mode);W(900)
        if not g.evaluate("document.querySelector('#zen').open"):ck(k+'opens',False);continue
        g.focus('#zt');g.keyboard.insert_text('\n'.join(f'made up line {i}' for i in range(lines))+'\n');W(3500)
        g.evaluate("""()=>{const s=document.querySelector('#zs'),z=document.querySelector('#zt');window.P=[];z.addEventListener('input',()=>P.push(Math.round(s.scrollTop)));const f=()=>{P.push(Math.round(s.scrollTop));requestAnimationFrame(f)};f()}""")
        for ch in 'some words':g.keyboard.type(ch);W(50)
        W(300);P=g.evaluate('P');ck(k+'stays still',max(P)-min(P)<=2,(min(P),max(P)));H=g.evaluate("[document.querySelector('#zt').offsetHeight,document.querySelector('#zt').scrollHeight]");ck(k+'box fits the text',H[0]>=H[1],H)
        # new lines and taking text away still work
        a=P[-1];g.keyboard.insert_text('\n\n\n');W(900);d=g.evaluate("document.querySelector('#zs').scrollTop");ck(k+'follows new lines',d>=a and (lines<10 or d>a+60),(a,d));g.keyboard.press('Control+a');g.keyboard.press('Backspace');W(900);ck(k+'shrinks again',g.evaluate("document.querySelector('#zt').offsetHeight")<=80);c.close()
print(er[:3],'FAILS',bad+len(er))
