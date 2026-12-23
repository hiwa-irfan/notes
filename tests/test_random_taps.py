'''Presses everything it can find, in a random order, on a phone, a tablet and a computer. Nothing may break and no note may get lost.
   More rounds: python3 test_random_taps.py 5 9   (seeds 5 to 8)'''
import os,sys,random;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
A,B=(int(x) for x in(sys.argv[1:3] or(0,3)));fails=0
PICK="""()=>{const top=[...document.querySelectorAll('dialog:modal')].filter(d=>d.id!=='toast').pop()||document;const L=[];
for(const e of top.querySelectorAll('button,[role=button],[role=checkbox],[role=menuitem],[role=menuitemcheckbox],input:not([type=file]):not([type=color]),textarea,select,[data-t],[data-n]')){const r=e.getBoundingClientRect();if(r.width<4||r.height<4||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth||e.disabled||getComputedStyle(e).visibility==='hidden')continue;const x=Math.min(innerWidth-2,Math.max(1,r.left+r.width/2)),y=Math.min(innerHeight-2,Math.max(1,r.top+r.height/2)),h=document.elementFromPoint(x,y);if(!h||!(e.contains(h)||h.contains(e)))continue;const t=(e.dataset.y||'');if(['out','pick','keys','in','inst'].includes(t)||e.dataset.x==='gdoc')continue;L.push([x,y,e.tagName,(e.id||'')+' '+JSON.stringify(e.dataset)+' '+(e.innerText||'').slice(0,20)])}
return L}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for seed in range(A,B):
    w,h=((375,700),(820,1100),(1366,820))[seed%3];R=random.Random(seed);D=Drive();D.need=False;D.ocr='read text';f=D.put('N',mime=F);M=[]
    for i in range(12):D.put(f'Note {i}.md',f'---\ntags: [{R.choice(["poem","story","list"])}, t{i%4}]\n---\n\nKEEP{i} words\n- [ ] one\n[[Note {(i+1)%12}]] https://example.com',parent=f)
    er=[];last=[];c=b.new_context(viewport={'width':w,'height':h},service_workers='block',accept_downloads=True);D.wire(c);c.route('https://example.com/**',lambda r:r.fulfill(body='x'));g=c.new_page();g.set_default_timeout(4000);g.on('pageerror',lambda e:er.append((e.stack[:300],last[-3:])));g.on('dialog',lambda d:d.dismiss());c.on('page',lambda q:q!=g and q.close())
    g.goto('http://localhost:8821/');g.evaluate("window.print=()=>{}");g.wait_for_timeout(500);g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.wait_for_selector('[data-fo]');g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(1800);g.evaluate("window.print=()=>{};document.querySelector('#sy').close()")
    stuck=0
    for n in range(260):
      try:L=g.evaluate(PICK)
      except Exception as e:er.append(('PICK '+str(e)[:150],last[-3:]));break
      if not L or R.random()<.08:g.keyboard.press(R.choice(['Escape','Escape','Tab','n','/','q','x','Enter']));last.append('key');g.wait_for_timeout(60);stuck+=not L;continue
      x,y,t,i=R.choice(L);last.append(i)
      if '"as":"' in i or 'alnow' in i or 'data-lk' in i:pass
      try:
        g.mouse.click(x,y)
        if t in('INPUT','TEXTAREA') and R.random()<.7:g.keyboard.type(R.choice(['sea','#boat ','[[No','- [ ] a','گۆ','482913','  ']))
        if R.random()<.05:g.mouse.wheel(0,R.choice([300,-300]))
      except Exception as e:er.append(('CLICK '+str(e)[:120],last[-2:]))
      g.wait_for_timeout(R.choice([20,60,180]))
    g.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.id!=='al'&&d.close())");g.wait_for_timeout(4500)
    text=' '.join(x['data'].decode('utf8','ignore') for x in D.f.values() if x['name'].endswith('.md'));lost=[i for i in range(12) if f'KEEP{i} ' not in text and not any(f.get('trashed') for f in D.f.values() if f['name']==f'Note {i}.md')]
    locked=g.evaluate("document.documentElement.classList.contains('al8')");ok=not er and not lost;fails+=not ok
    print('ok  ' if ok else 'FAIL',f'seed {seed} {w}x{h}, app locked at the end: {locked}',er[:3],'lost',lost,flush=True);c.close()
print('FAILS',fails)
