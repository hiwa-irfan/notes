import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
D=Drive();D.need=False;er=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
fold=D.put('Notes app',mime=F)
for i,(g,b) in enumerate([('poem, sea','one'),('poem/short, rain','two'),('sea','three #thought here'),('recipe, bread','four'),('recipe','five'),('journal, 2026','six'),('sea, rain','seven')]):D.put(f'Note {i}.md',f'---\ntags: [{g}]\n---\n\n{b}',parent=fold)
body=lambda i:D.named(f'Note {i}.md')[0]['data'].decode()
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  def dev(w,h,touch=False):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=touch,is_mobile=touch);D.wire(c);g=c.new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(500);g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.wait_for_timeout(1200);g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(1800);g.click('[data-y=x]');g.wait_for_timeout(300);return g
  sync=lambda g:(g.evaluate("document.querySelector('[data-a=drive]').click()"),g.wait_for_timeout(200),g.click('[data-y=now]'),g.wait_for_timeout(1900),g.click('[data-y=x]'),g.wait_for_timeout(300))
  g=dev(1366,900);K=g.keyboard;W=lambda n=300:g.wait_for_timeout(n);J=lambda s:g.evaluate(s)
  side=lambda:g.inner_text('#tags').replace('\n',' ');slot=lambda:g.locator('#tg [data-kd]').all_inner_texts();tags=lambda:g.locator('#tg .tgc8 [data-gt]').all_inner_texts()
  op=lambda i:(g.click(f'.card:has-text("Note {i}") footer time'),W(500))
  s=side();ck('kinds in their own group',s.index('Kinds')<s.index('poem')<s.index('Tags')<s.index('sea') and s.index('recipe')>s.index('Tags') and s.index('2026')>s.index('Tags'),s);g.screenshot(path='k1.png')
  op(0);ck('kind has its own place',slot()==['Poem'] and tags()==['sea'],(slot(),tags()))
  g.click('#tg [data-kd]');W();g.screenshot(path='k2.png');ck('menu: all kinds, this one marked',g.locator('#kdm [data-kp]').count()==18 and g.get_attribute('#kdm [aria-pressed=true]','data-kp')=='poem',g.locator('#kdm [data-kp]').count());g.click('#kdm [data-kp=story]');W();ck('changed',slot()==['Story'] and tags()==['sea'],slot());W(3500);ck('a plain tag in the file','tags: [story, sea]' in body(0),body(0))
  g.click('#tg [data-kd]');W(200);g.click('#kdm [data-kp=""]');W();ck('no kind',slot()==['Kind'] and tags()==['sea'],slot());g.click('#tg [data-kd]');W(200);g.click('#kdm [data-kp=poem]');W();ck('chosen again',slot()==['Poem'],slot())
  op(1);ck('an inner one counts',slot()==['Short'] and tags()==['rain'],(slot(),tags()));op(2);ck('one from the text',slot()==['Thought'],slot());g.click('#tg [data-kd]');W(200);g.click('#kdm [data-kp=letter]');W();ck('changes in the text','#letter here' in g.input_value('#ex') and slot()==['Letter'],g.input_value('#ex'))
  K.press('Escape');W();K.press('n');W(400);g.click('#ex');K.type('half a line');g.click('#tg [data-kd]');W(400);g.click('#kdm [data-kp=poem]');W(400);K.type(' more');ck('writing goes on after choosing',g.input_value('#ex')=='half a line more' and slot()==['Poem'] and g.is_visible('#ex'),(g.input_value('#ex'),slot()))
  g.click('#tg [data-kd]');W(200);K.press('Escape');W();ck('Escape closes only the menu',J("document.querySelector('#ed').open") and not J("document.querySelector('#kdm').open"))
  # the list
  g.click('#tg [data-kd]');W(200);g.click('[data-ke]');W(400);g.screenshot(path='k3.png');names=lambda:g.locator('#kdb input').evaluate_all('L=>L.map(x=>x.value)')
  g.fill('#kda','rec');W(100);ck('offers a tag you have',g.locator('#kds [data-kq=recipe]').count()==1);g.click('#kds [data-kq=recipe]');W();ck('a tag became a kind',names()[-1]=='recipe',names());g.fill('#kda','Field Notes');K.press('Enter');W();ck('a new one',names()[-1]=='field-notes',names());g.focus('[data-kg=recipe]');K.press('ArrowUp');W(200);ck('moved up with the keys',names().index('recipe')==16 and J("document.activeElement.dataset.kg")=='recipe',names())
  g.fill('[data-kn=poem]','verse');K.press('Enter');W(500);ck('renamed in the list and note',names()[0]=='verse' and slot()==['Verse'],(names()[:3],slot()));W(3500);ck('and in the files','tags: [verse, sea]' in body(0) and 'tags: [verse/short, rain]' in body(1),body(0)+body(1));g.click('#toast button') if g.is_visible('#toast button') else None;W(400);und=names()[0]=='poem'
  if not und:g.fill('[data-kn=verse]','poem');K.press('Enter');W(500)
  g.fill('[data-kn=story]','');K.press('Enter');W(200);ck('an empty name changes nothing','story' in names());g.click('[data-kx=scrap]');W();ck('taken off','scrap' not in names());J("document.querySelector('#toast button').click()");W();ck('undo','scrap' in names(),names());g.click('[data-kx=codes]');W(200);g.click('[data-kc]');W();s=side();ck('sidebar follows',s.index('recipe')<s.index('Tags'),s)
  J("document.querySelector('#ed').close()");W()
  g.click('#tags [data-t=bread]',button='right');W(200);g.click('[data-gm=kind]');W();s=side();ck('from the menu of a tag',s.index('bread')<s.index('Tags'),s);g.click('#tags [data-t=bread]',button='right');W(200);ck('and back',g.inner_text('[data-gm=kind]')=='Make it an ordinary tag');g.click('[data-gm=kind]');W()
  g.click('#tags [data-t=recipe]',button='right');W(200);g.click('[data-gm=off]');W();J("document.querySelector('#toast button').click()");W()
  J("location.hash='index'");W(500);g.screenshot(path='k4.png',full_page=True);ck('Index: tags, then kinds',g.locator('.ish h3').all_inner_texts()[-1]=='Kinds' and 'Topics' not in g.inner_text('#v'),g.locator('.ish h3').all_inner_texts());J("location.hash='stats'");W(500);ck('no topics left in Stats','Topics' not in g.inner_text('#v'));J("location.hash='map'");W(1200);ck('or on the map','opics' not in g.inner_text('#v'));J("location.hash='notes'");W()
  g.click('#q');W(200);ck('search knows your kinds','Recipe' in g.inner_text('#fks'),g.inner_text('#fks'));g.select_option('#fks','recipe');W(400);ck('filters',g.locator('.wall .card').count()==2,g.locator('.wall .card').count());g.click('#fxc');W(3500)
  sync(g);m=dev(390,800,True);W2=m.wait_for_timeout;sync(m);m.locator('.card:has-text("Note 3") footer time').tap();W2(700);m.tap('#tg [data-kd]');W2(400);m.screenshot(path='k5.png');ks=m.locator('#kdm [data-kp]').evaluate_all('L=>L.map(x=>x.dataset.kp)');ck('your list on the phone','recipe' in ks and 'field-notes' in ks and 'codes' not in ks,ks);r=m.locator('#kdm').bounding_box();ck('menu fits',r['x']>=0 and r['y']>=0 and r['x']+r['width']<=390 and r['y']+r['height']<=800,r);m.tap('[data-ke]');W2(500);m.screenshot(path='k6.png');ck('phone: nothing sticks out',m.evaluate("document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#kd8').scrollWidth<=innerWidth"));m.tap('[data-kc]');W2(300);m.evaluate("document.querySelector('#ed').close()");W2(400);m.screenshot(path='k7.png');m.tap('#mt [data-a=tags]');W2(400);m.screenshot(path='k8.png')
print(er[:3],'FAILS',bad+len(er))
