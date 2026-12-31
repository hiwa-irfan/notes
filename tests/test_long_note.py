import os,random;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
# A long note stays still: when a sync runs, when you touch the text to write, while you write, and when you are done
bad=0;er=[]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
R=random.Random(3);W='quiet harbour lantern orange winter ladder river the and slowly again window paper bird'.split();P=lambda n:' '.join(R.choices(W,k=n)).capitalize()+'.'
long='\n\n'.join((f'## Part {i//6}\n\n' if i%6==0 else '')+P(R.randint(20,50))+f' **bold {i}** and [[Note 3]] marker{i}x '+P(15) for i in range(60))+'\n\nThe zeppelin carried marzipan and a cartographer to the observatory.'
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for w,h,old in((390,780,0),(1366,860,0),(390,780,1)):
    D=Drive();D.need=False;fold=D.put('Notes app',mime=F);me=D.put('Long.md',f'---\ntags: [story, sea]\ncreated: 2026-12-26T10:15:00Z\n---\n\n{long}',parent=fold,m='2026-12-26T10:15:00.000Z')
    for i in range(30):D.put(f'Note {i}.md',f'---\ntags: [poem, sea]\ncreated: 2026-11-04T10:15:00Z\n---\n\n{P(12)+" The cartographer kept marzipan in the zeppelin observatory." if i<3 else P(40)}',parent=fold,m='2026-11-05T10:15:00.000Z')
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=w<500);D.wire(c)
    if old:c.add_init_script("CSS.supports=()=>false;addEventListener('DOMContentLoaded',()=>{for(const i of['et','ex'])document.getElementById(i).style.setProperty('field-sizing','fixed')})")
    g=c.new_page();g.set_default_timeout(8000);g.on('pageerror',lambda e:er.append(e.stack[:300]));Z=g.wait_for_timeout;J=g.evaluate;k=f'{w}{" old browser" if old else ""}: '
    g.goto('http://localhost:8821/');Z(500);J("document.querySelector('[data-a=drive]').click()");Z(300);g.click('[data-y=in]');Z(1200);g.click('[data-fo]');Z(300);g.click('[data-y=use]');Z(3500);J("document.querySelector('[data-y=x]').click()");Z(400)
    g.locator('.card',has_text='Long').first.click(position={'x':40,'y':12});Z(900);top=lambda:J("Math.round(document.querySelector('.eb').scrollTop)")
    Y=lambda s:J("s=>{const w=document.createTreeWalker(document.querySelector('#ep'),4);let t;while(t=w.nextNode()){const i=t.data.indexOf(s);if(i>=0){const r=document.createRange();r.setStart(t,i);r.setEnd(t,i+s.length);const q=r.getBoundingClientRect();return [q.left,q.top,q.height]}}}",s)
    # a sync while you scroll
    J("()=>{window.MU=0;new MutationObserver(m=>{MU+=m.length;(window.MT=window.MT||[]).push(...m.map(x=>x.target.id+x.target.className+':'+[...x.addedNodes].map(y=>y.outerHTML||y.data).join('').slice(0,150)))}).observe(document.querySelector('.eb'),{childList:true,subtree:true});new MutationObserver(m=>MU+=m.length).observe(document.querySelector('#tg'),{childList:true})}")
    J("document.querySelector('.eb').scrollTop=3000");a=top()
    D.put('Another.md','new one',parent=fold);J("document.querySelector('[data-a=drive]').click()");Z(200);g.click('[data-y=now]');Z(2500);g.click('[data-y=x]');Z(300);ck(k+'a sync leaves the open note alone',J('MU')==0 and top()==a,(J('MU'),J('window.MT'),top(),a));ck(k+'and it did run',J("+document.querySelector('#navs [data-v=notes] span').textContent")>=31,J("document.querySelector('#navs [data-v=notes] span').textContent"))
    # touch a word in the middle
    for m in('marker20x','marker47x'):
      J("y=>document.querySelector('.eb').scrollTop+=y-330",Y(m)[1]);x,y,_=Y(m);g.mouse.click(x+3,y+8);Z(450)
      s=J("()=>{const x=document.querySelector('#ex');return [x.value.slice(x.selectionStart-2,x.selectionStart+12),x.hidden,x.scrollHeight-x.clientHeight,document.activeElement===x]}");ck(k+m+': the cursor is where you touched',m[2:] in s[0] or m in s[0],s);ck(k+'no box inside the box',not s[1] and s[2]<=1 and s[3],s)
      at=lambda:J("Math.round(document.querySelector('#ex').getBoundingClientRect().top)");t=at();
      # where is that word now? typing must show up there
      g.keyboard.type('zq'+m[6:8]);Z(80);ck(k+'the page stays while you type',abs(at()-t)<=2,(t,at()));g.screenshot(path=f'ln{w}{old}.png')
      J("document.querySelector('#ex').blur()");Z(500);q=J("s=>{const w=document.createTreeWalker(document.querySelector('#ep'),4);let t;while(t=w.nextNode()){const i=t.data.search(s);if(i>=0){const r=document.createRange();r.setStart(t,i);r.setEnd(t,i+3);return r.getBoundingClientRect().top}}}",'zq'+m[6:8]);ck(k+'back to reading: the words stay where they are',q and abs(q-y)<=30,(q,y))
    # Similar notes at the end: they stay while a sync runs, when a tag changes and when you stop writing
    J("document.querySelector('.eb').scrollTop=1e6");Z(700);ck(k+'similar notes are there',g.locator('#el8 .mr').count()>0)
    J("()=>{window.H=[];const b=document.querySelector('.eb'),f=()=>{if(document.querySelector('#ex').hidden)H.push([document.querySelectorAll('#el8 .mr').length,b.scrollTop]);window.RH=requestAnimationFrame(f)};f()}")
    D.put('More.md','another new one',parent=fold);J("document.querySelector('[data-a=drive]').click()");Z(200);g.click('[data-y=now]');Z(2500);g.click('[data-y=x]');Z(300);V=J('H.splice(0)');ck(k+'they stay during a sync',min(v[0] for v in V)>0 and max(v[1] for v in V)-min(v[1] for v in V)<=1,(min(v[0] for v in V),min(v[1] for v in V),max(v[1] for v in V)))
    D.edit(me,D.f[me]['data'].decode().replace('## Part 1','## Part one'));J("document.querySelector('[data-a=drive]').click()");Z(200);g.click('[data-y=now]');Z(2500);g.click('[data-y=x]');Z(300);V=J('H.splice(0)');ck(k+'also when the text changed elsewhere','Part one' in g.inner_text('#ep') and min(v[0] for v in V)>0 and max(v[1] for v in V)-min(v[1] for v in V)<=2,(min(v[0] for v in V),min(v[1] for v in V),max(v[1] for v in V)))
    r=J("()=>{const r=document.querySelector('#ep').lastElementChild.getBoundingClientRect();return [r.left+5,Math.max(r.top+8,r.bottom-12)]}");g.mouse.click(*r);Z(400);J("document.querySelector('#ex').blur()");Z(700);V=J('(cancelAnimationFrame(RH),H)');ck(k+'and when you stop writing',V and min(v[0] for v in V)>0,min(v[0] for v in V))
    # writing at the end goes along
    J("document.querySelector('.eb').scrollTop=1e6");Z(100);r=J("()=>{const r=document.querySelector('#ep').lastElementChild.getBoundingClientRect();return [r.left+5,Math.min(r.top+8,innerHeight-60)]}");g.mouse.click(*r);Z(300);g.keyboard.press('Control+End');g.keyboard.type('\nlast line\nand one more\nand the end');Z(300);ck(k+'the page follows new lines',J("()=>{const b=document.querySelector('.eb'),z=document.querySelector('#ex').getBoundingClientRect();return z.bottom<=b.getBoundingClientRect().bottom+320&&b.scrollTop>4000}"));Z(3800);ck(k+'saved','and the end' in D.f[me]['data'].decode() and D.f[me]['data'].decode().count('zq')==2)
    # changed on another device: that must still show
    J("document.querySelector('#ex').blur()");Z(400);D.edit(me,D.f[me]['data'].decode()+'\n\nfrom elsewhere');J("document.querySelector('[data-a=drive]').click()");Z(200);g.click('[data-y=now]');Z(2500);ck(k+'a real change is shown','from elsewhere' in g.inner_text('#ep'));c.close()
print(er[:3],'FAILS',bad+len(er))
