import os;CHROME=os.environ.get('CHROME') or None;SHOT=os.environ.get('SHOTS')
from playwright.sync_api import sync_playwright
from fake_drive import *
er=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:500],flush=True);bad+=not c
# Reads the real colours on the page and works out the contrast of the text on each card
MEAS="""()=>{const v=k=>getComputedStyle(document.documentElement).getPropertyValue('--'+k).trim(),hx=c=>{const x=document.createElement('canvas').getContext('2d');x.fillStyle=c;return x.fillStyle},C=['card','k0','k1','k2','k3','k4','k5','k6'].map(k=>hx(v(k))),bg=hx(v('bg'));
const low=(k,B,m)=>B.filter(b=>Look.con(hx(v(k)),b)<m).map(b=>k+' on '+b+' '+Look.con(hx(v(k)),b).toFixed(2));
return [...low('ink',[bg,...C],7),...low('body',[bg,...C],6.9),...low('soft',[bg,...C],4.5),...low('go',C,3),...low('say',['#ffffff'],4.5),...low('on',[hx(v('go'))],4.5)]}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  def dev(w,h):
    g=b.new_context(viewport={'width':w,'height':h},service_workers='block').new_page();g.on('pageerror',lambda e:er.append(e.message+e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(900);return g
  g=dev(1366,860);ids=g.evaluate("Look.BASE.map(t=>[t.id,!!t.m])");ck('all names differ',len({i for i,_ in ids})==len(ids) and len(ids)>=28,ids)
  low={}
  for i,_ in ids:
    for m in('light','dark'):
      g.evaluate("([t,m])=>Look.set({theme:t,mode:m})",[i,m]);g.wait_for_timeout(520);x=g.evaluate(MEAS)
      if x:low[i+' '+m]=x
  ck('text is easy to read in every theme',not low,low)
  # Made-up notes from different days, on a phone and a computer that share one Drive
  D=Drive();D.need=False;f=D.put('Notes app',mime=F);seen=[]
  for i,x in enumerate(['Buy bread and lamp oil','The sea was quiet all night','- [ ] stamps\n- [x] tea','Ask about the train','Rain again. A good day to stay in and read by the window','Names for the boat','He never looked back','Soup, then sleep','Letters to answer','A room with two doors and no key','- [ ] garden\n- [ ] paint the gate','Winter began like this']):
    D.put(f'Made up {i}.md',f'---\n{'tags: ['+['home','travel','story'][i%3]+']' if i<11 else 'x: y'}\ncreated: 2026-0{i%9+1}-{i+10}T08:{i*4+10}:00Z\n---\n\n{x}\n',parent=f)
  for w,h in((390,844),(1366,860)):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block');D.wire(c);g=c.new_page();g.on('pageerror',lambda e:er.append(e.message+e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(500);g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.wait_for_selector('[data-fo]');g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(2500);g.click('[data-y=x]');g.wait_for_timeout(500);g.evaluate("Look.set({theme:'snow',mode:'light'})");g.wait_for_timeout(600)
    hues=lambda:g.evaluate("[...document.querySelectorAll('#v .card')].map(c=>[c.dataset.n,c.dataset.hue]).sort()");bgs=lambda:g.evaluate("[...document.querySelectorAll('#v .card')].map(c=>getComputedStyle(c).backgroundColor)")
    pick=lambda t:(g.evaluate("document.querySelector('#look').open||document.querySelector('[data-a=look]').click()"),g.wait_for_timeout(450),g.click(f'[data-lt={t}]'),g.wait_for_timeout(700))
    ck('one card colour in Snow',len(set(bgs()))==1,bgs());before=hues();seen.append(sorted(x[1] for x in before))
    pick('confetti');
    if SHOT:g.screenshot(path=f'{SHOT}/pickb{w}.png')
    ck('groups',g.evaluate("[...document.querySelectorAll('#lb h5')].map(x=>x.textContent)")==['Calm','Easy on the eyes','For writing','Colourful','A colour for each note','A colour for each topic','Yours']);ck('nothing sticks out',g.evaluate("document.querySelector('#lb').scrollWidth<=document.querySelector('#lb').clientWidth"))
    for t in('confetti','fruit','reef','festival','tangerine','lagoon','flamingo','lime','violet','sky'):
      pick(t);g.click('[data-la=x]');g.wait_for_timeout(500);ck(t+': notes keep their place in the colours',hues()==before);n=len(set(bgs()));ck(t+' card colours',n==(len({x[1] for x in before}) if t in('confetti','fruit','reef','festival') else 1),n);g.wait_for_timeout(450)
      if SHOT:
        g.screenshot(path=f'{SHOT}/{t}{w}.png');g.evaluate("Look.set({mode:'dark'})");g.wait_for_timeout(600);g.screenshot(path=f'{SHOT}/{t}{w}d.png');g.evaluate("Look.set({mode:'light'})")
    pick('reef');g.click('[data-la=x]');g.wait_for_timeout(400);g.locator('#v .card').first.click();g.wait_for_timeout(800);ck('an open note has the colour of its card',g.evaluate("getComputedStyle(document.querySelector('#ed')).backgroundColor===getComputedStyle(document.querySelector('#v .card')).backgroundColor"),g.evaluate("getComputedStyle(document.querySelector('#ed')).backgroundColor"));g.evaluate("document.querySelector('[data-a=close]').click()");g.wait_for_timeout(400)
    # Colours that go by topic
    for t in('cards','shelf','garden'):
      pick(t);g.click('[data-la=x]');g.wait_for_timeout(900);k=g.evaluate("[...document.querySelectorAll('#v .card')].map(c=>[c.querySelector('.tl1')?.textContent||'',getComputedStyle(c).backgroundColor])");by={}
      for a,z in k:by.setdefault(a,set()).add(z)
      ck(t+': one colour for each topic',len(by)==4 and all(len(v)==1 for v in by.values()) and len(set.union(*by.values()))==4,by);ck(t+': a note without a topic is plain',by.get('')=={g.evaluate("getComputedStyle(document.querySelector('#bar')||document.body).getPropertyValue('--card')")} or g.evaluate("(()=>{const c=[...document.querySelectorAll('#v .card')].find(c=>!c.querySelector('.tl1'));return getComputedStyle(c).getPropertyValue('--card')===getComputedStyle(document.documentElement).getPropertyValue('--card')})()"),by)
      if SHOT:g.screenshot(path=f'{SHOT}/{t}{w}.png');g.evaluate("Look.set({mode:'dark'})");g.wait_for_timeout(600);g.screenshot(path=f'{SHOT}/{t}{w}d.png');g.evaluate("Look.set({mode:'light'})")
    for t in('paper','peach','mist','candle','fern','hour','redpen'):
      pick(t);ck(t+' says what it is for',len(g.inner_text('.why'))>15)
      if t=='fern' and SHOT:g.evaluate("document.querySelector('#lb').scrollTop=0");g.wait_for_timeout(200);g.screenshot(path=f'{SHOT}/pick{w}.png')
      if SHOT:
        g.click('[data-la=x]');g.wait_for_timeout(500);g.screenshot(path=f'{SHOT}/{t}{w}.png');g.evaluate("Look.set({mode:'dark'})");g.wait_for_timeout(600);g.screenshot(path=f'{SHOT}/{t}{w}d.png');g.evaluate("Look.set({mode:'light'})")
    # Your own
    pick('butter');g.click('[data-la=new]');g.wait_for_timeout(300);ck('own theme from a calm one: one colour',g.get_attribute('[data-lb=one]','aria-pressed')=='true');g.click('[data-lb=topic]');g.wait_for_timeout(600);ck('own theme by topic',g.evaluate("[document.documentElement.dataset.by,Look.many(Look.now()).length]")==['topic',7] and not g.evaluate(MEAS),g.evaluate(MEAS));g.click('[data-lb=note]');g.wait_for_timeout(600);g.click('[data-la=done]');g.wait_for_timeout(200);ck('own theme with many colours',g.evaluate("Look.many(Look.now()).length")==6 and not g.evaluate(MEAS),g.evaluate(MEAS));g.reload();g.wait_for_timeout(900);ck('kept after a restart',g.evaluate("Look.now().m")==True);g.context.close()
  ck('same colours on both devices',seen[0]==seen[1] and len(set(seen[0]))>=5,seen)
print(er[:3],'FAILS',bad+len(er))
