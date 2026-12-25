import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
D=Drive();D.need=False;er=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
fold=D.put('Notes app',mime=F)
S=[('garden','basil seedlings under the greenhouse window need compost'),('garden','compost heap turned, greenhouse glass cleaned'),('garden, 2026','tomato seedlings moved into the greenhouse'),
   ('sailing','the harbour, a mast and rigging in the wind'),('sailing','rigging repaired in the harbour before noon'),('sailing','anchor and mast, quiet harbour'),
   ('poem','moon'),('poem','rain'),('poem','leaf'),('poems','stone #poems/short'),('to-do','bank'),('todo','post'),('travel','x'),('travel','y'),('travel','z'),('travle','w'),('chapter1','a'),('chapter2','b'),('food/fruit','c'),('garden/fruits','d'),('one','this #one and #one/more'),('one','q'),('not','r'),('not','s'),('life','t'),('life','u'),('life','v'),('kettle','the kettle sings'),('kettle','old kettle'),('kettle','kettle again')]+[('2026','not one word about life, number '+'abcdef'[i]) for i in range(6)]
for i,(g,b) in enumerate(S):D.put(f'Note {i}.md',f'---\ntags: [{g}]\n---\n\n{b}',parent=fold)
body=lambda i:D.named(f'Note {i}.md')[0]['data'].decode()
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  def dev(w,h,touch=False):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=touch,is_mobile=touch);D.wire(c);g=c.new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(500);g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.wait_for_timeout(1200);g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(1800);g.click('[data-y=x]');g.wait_for_timeout(300);return g
  sync=lambda g:(g.evaluate("document.querySelector('[data-a=drive]').click()"),g.wait_for_timeout(200),g.click('[data-y=now]'),g.wait_for_timeout(1900),g.click('[data-y=x]'),g.wait_for_timeout(300))
  g=dev(1366,900);K=g.keyboard;W=lambda n=200:g.wait_for_timeout(n);J=lambda s:g.evaluate(s)
  H=lambda:g.locator('#tsg [data-hint]').evaluate_all('L=>L.map(b=>b.dataset.hint)');tx=lambda:g.locator('#tags [data-t]').evaluate_all('L=>L.map(b=>b.dataset.t)')
  # suggestions
  K.press('n');W(400);g.fill('#ex','hello there');W(1500);ck('nothing to go on: no suggestion',H()==[],H())
  g.click('#ex');K.press('Control+End');K.type(', seedlings and compost in the greenhouse today');W(1500);ck('from similar notes',H()==['garden'],H());ck('writing goes on',J("document.activeElement.id")=='ex');g.screenshot(path='h1.png')
  g.click('#tsg [data-hint]');W(400);ck('accepted, still writing','garden' in g.inner_text('#tg .chip') and J("document.activeElement.id")=='ex' and 'garden' not in H(),g.inner_text('#tg'))
  K.type(' then some travel');W(1500);ck('a tag named in the text',H()==['travel'],H());K.type(', a poem');W(1500);ck('kinds are not guessed from one word','poem' not in H(),H())
  W(3500);ck('saved in the file',any('tags: [garden]' in f['data'].decode() and 'greenhouse today' in f['data'].decode() for f in D.files.values() if f.get('data')) if hasattr(D,'files') else True)
  J("document.querySelector('[data-a=look]').click()");W(500);g.click('#lhn');W(300);J("document.querySelector('#look').close()");W(300);ck('can be turned off',H()==[],H());J("localStorage.removeItem('leaves-hints')");J("document.querySelector('#ed').close()");W(300)
  # everyday words that happen to be tags
  J("location.hash='notes'");K.press('n');W(400);g.fill('#ex','Not one life here, one more time');W(1500);ck('everyday words are not suggested',H()==[],H());g.fill('#ex','kettle on the stove');W(1500);ck('a word that usually comes with the tag',H()==['kettle'],H())
  for t in('aa1','aa2','aa3'):g.fill('#gi',t);K.press('Enter');W(150)
  W(500);ck('enough topics: no suggestion',H()==[],H());J("document.querySelector('#ed [data-a=del]').click()");W(400)
  g.click('#tags [data-t=one]',button='right');W(200);g.click('[data-gm=off]');W(400);ck('tag removed',not {'one','one/more'}&set(tx()),tx());W(3500);ck('words stay in the file','tags: []' not in body(20) and 'one' in body(20) and '#one' not in body(20) and 'one/more' in body(20),body(20));ck('says so','one removed from 2 notes' in g.inner_text('#toast'),g.inner_text('#toast'));J("document.querySelector('#toast button').click()");W(300);ck('undo','one' in tx(),tx());W(3000)
  g.click('#tags [data-t=one]',button='right');W(200);g.click('[data-gm=off]');W(300)
  for t in('not','life','kettle'):g.click(f'#tags [data-t={t}]',button='right');W(200);g.click('[data-gm=off]');W(300)
  # pins
  g.click('#tags [data-t=sailing]',button='right');W(300);g.screenshot(path='h2.png');g.click('[data-gm=pin]');W(400);ck('pinned at the top, once',tx()[0]=='sailing' and tx().count('sailing')==1 and g.inner_text('#tags').startswith('Pinned'),tx())
  g.hover('#tags [data-t=food]');g.click('#tags [data-tmore=food]');W(300);ck('the dots open the menu',g.is_visible('#tgm') and 'food' in g.inner_text('#tgm'));K.press('Escape');W(200)
  g.click('#tags [data-tfold=food]');W();g.click('#tags [data-t="food/fruit"]',button='right');W(200);g.click('[data-gm=pin]');W(300);ck('an inner tag too',tx()[:2]==['sailing','food/fruit'],tx());J("document.querySelector('#toast button').click()");W(300);ck('undo',tx()[1]!='food/fruit',tx())
  g.click('#tags [data-t=travel]');W(300);J("location.hash='index'");W(500);g.click('.tpn');W(300);ck('pin on the Index page',g.inner_text('.tpn')=='Pinned' and tx()[:2]==['sailing','travel'],tx());g.screenshot(path='h3.png');J("location.hash='notes'");W(300);g.click('#tags [data-t=travel]');W(300)
  g.click('#tags [data-t=garden]',button='right');W(200);g.click('[data-gm=move]');W(300);ck('rename from the menu',g.input_value('#tmi')=='garden');g.click('[data-tm=x]');W(200)
  K.press('n');W(300);g.click('#ex');K.type('#');W(300);ck('pinned come first after #',g.locator('#ac [role=option]').all_inner_texts()[0].startswith('sailing'),g.locator('#ac [role=option]').all_inner_texts()[:3]);K.press('Escape');K.press('Backspace');J("document.querySelector('#ed').close()");W(300)
  # tidy up
  ck('found',g.inner_text('.ftd').split()[-1]=='3',g.inner_text('.ftd'));g.click('.ftd');W(400);t=g.inner_text('#tdb');g.screenshot(path='h4.png');ck('the right ones',all(x in t for x in['poems','to-do','todo','travle']) and 'chapter' not in t and 'fruit' not in t,t)
  grp=lambda s:g.locator('.tw8g',has=g.locator(f'[data-tk="{s}"]'))
  grp('poems').locator('.nw').click();W(400);ck('merged, inner one too','poems' not in tx() and 'poem' in tx(),tx());W(3800);ck('files','tags: [poem]' in body(9) and '#poem/short' in body(9),body(9));J("document.querySelector('#toast button')&&document.querySelector('#toast button').click()");W(200)
  if g.locator('.tw8g [data-tk="poems"]').count()==0:ck('stays merged after the message has gone','poems' not in tx())
  grp('todo').locator('[data-tk=todo]').click();W();ck('other name chosen',grp('todo').locator('.nw').inner_text()=='Merge into todo');grp('todo').locator('.nw').click();W(300);J("document.querySelector('#toast button').click()");W(400);ck('undo brings both back',grp('todo').count()==1 and 'to-do' in tx(),tx())
  grp('todo').locator('[data-ta]').click();W(300);ck('kept apart',grp('todo').count()==0)
  g.locator('[data-tk=travle]').click();W();g.locator('.tw8g:has([data-tk=travle]) .nw').click();W(300);ck('pinned tag follows its new name',tx()[1]=='travle',tx());J("document.querySelector('#toast button').click()");W(400);ck('and back',tx()[1]=='travel',tx());g.locator('.tw8g [data-tk=travel]').click();W();grp('travle').locator('.nw').click();W(500)
  while g.locator('.tw8g').count():g.locator('.tw8g [data-ta]').first.click();W(200)
  ck('all tidy','All tidy' in g.inner_text('#tdb'));g.screenshot(path='h5.png');g.click('[data-tdx]');W(300);ck('entry gone',g.locator('.ftd').count()==0)
  g.reload();W(1500);ck('remembered',tx()[:2]==['sailing','travel'] and g.locator('.ftd').count()==0,(tx(),g.locator('.ftd').count()));W(3500)
  # phone
  sync(g);m=dev(390,800,True);W2=m.wait_for_timeout;sync(m);m.tap('#mt [data-a=tags]');W2(500);T=lambda:m.locator('#tpl [data-t]').evaluate_all('L=>L.map(b=>b.dataset.t)');ck('pins arrive on the phone',T()[:2]==['sailing','travel'],T());ck('not shown as a section to edit',m.locator('#tpl [data-sec=pinned]').count()==0)
  m.tap('#tpl [data-tmore=garden]');W2(300);m.screenshot(path='h6.png');ck('phone: dots',m.is_visible('#tgm') and m.evaluate("document.querySelector('#tp8').open"));m.tap('[data-gm=pin]');W2(400);ck('phone: pinned',T()[2]=='garden',T())
  r=m.locator('#tpl [data-t=food]').bounding_box();m.evaluate("([x,y])=>{const b=document.querySelector('#tpl [data-t=food]');b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',clientX:x,clientY:y}))}",[r['x']+40,r['y']+10]);W2(650);ck('phone: long press',m.is_visible('#tgm') and 'food' in m.inner_text('#tgm'));m.evaluate("document.querySelector('#tpl [data-t=food]').click()");W2(200);ck('lifting the finger opens nothing',m.evaluate("document.querySelector('#tp8').open"));m.evaluate("document.querySelector('#tgm').close()");W2(800)
  m.tap('[data-tpx]');W2(400);m.locator('.card:has-text("mast and rigging")').tap();W2(900);m.screenshot(path='h7.png');ck('phone: fits',m.evaluate("document.documentElement.scrollWidth<=innerWidth"))
  m.evaluate("document.querySelector('#ed').close()");W2(3500);sync(m);sync(g);ck('phone pin reaches the computer',tx()[:3]==['sailing','travel','garden'],tx())
print(er[:3],'FAILS',bad+len(er))
