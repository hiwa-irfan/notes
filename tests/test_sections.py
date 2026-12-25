import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
D=Drive();D.need=False;er=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:300]);bad+=not c
fold=D.put('Notes app',mime=F)
for i,g in enumerate(['story, dragons','story, castle','poem, love','thought, dragons','poem, rain','journal, 2024','thought, castle, love']):D.put(f'Note {i}.md',f'---\ntags: [{g}]\n---\n\nbody {i}',parent=fold)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  def dev(w,h):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=w<500);D.wire(c);g=c.new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(500);g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.wait_for_timeout(1200);g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(1500);g.click('[data-y=x]');g.wait_for_timeout(300);w<500 or g.select_option('nav .tf8 select','grp');return g
  sync=lambda g:(g.evaluate("document.querySelector('[data-a=drive]').click()"),g.wait_for_timeout(200),g.click('[data-y=now]'),g.wait_for_timeout(1700),g.click('[data-y=x]'),g.wait_for_timeout(300))
  g=dev(1366,900);m=dev(390,800)
  g.click('.fnew');g.fill('#scn','Novel');g.click('[data-st=dragons]');g.click('[data-st=story]');g.wait_for_timeout(200);g.screenshot(path='q1.png');g.click('[data-sx=ok]');g.wait_for_timeout(300);tx=lambda:g.inner_text('#tags').replace('\n',' ');ck('section with 2 tags',tx().startswith('Novel') and tx().index('dragons')<tx().index('Kinds'),tx())
  g.drag_and_drop('#tags [data-t=castle]','.fh[data-in^=s]');g.wait_for_timeout(300);ck('dragged in',tx().index('castle')<tx().index('Kinds'),tx());ck('outlines gone',g.locator('nav.dgn,.dov').count()==0);g.hover('.fh[data-in^=s]');g.screenshot(path='q2.png',clip={'x':0,'y':0,'width':330,'height':900})
  g.drag_and_drop('#tags [data-t=castle]','.fh[data-in=x]:has([data-fold=topic])');g.wait_for_timeout(300);ck('dragged out',tx().index('castle')>tx().index('Kinds'),tx())
  g.wait_for_timeout(3500);sync(m);m.evaluate("location.hash='index'");m.wait_for_timeout(500);ck('on the phone','Novel' in m.inner_text('#v') and 'Everything else' in m.inner_text('#v'),m.inner_text('#v')[:200]);m.screenshot(path='q3.png')
  m.click('.ish [data-sec]');m.wait_for_timeout(300);m.fill('#scn','Big novel');m.click('[data-st=castle]');m.screenshot(path='q4.png');m.click('[data-sx=ok]');m.wait_for_timeout(3800);sync(g);ck('phone change arrives','Big novel' in tx() and tx().index('castle')<tx().index('Kinds'),tx())
  g.click('.fnew');g.fill('#scn','Feelings');g.click('[data-st=love]');g.click('[data-sx=ok]');g.wait_for_timeout(300);g.hover('.fh:has-text("Feelings")');g.click('.fh:has-text("Feelings") .fed');g.click('[data-sx=up]');g.click('[data-sx=ok]');g.wait_for_timeout(300);ck('moved up',tx().startswith('Feelings'),tx())
  g.hover('.fh:has-text("Feelings")');g.click('.fh:has-text("Feelings") .fed');g.click('[data-sx=del]');g.wait_for_timeout(300);ck('deleted, tag back',not tx().startswith('Feelings') and tx().index('love')>tx().index('Kinds'),tx());g.click('#toast button');g.wait_for_timeout(300);ck('undo',tx().startswith('Feelings'));g.reload();g.wait_for_timeout(1500);ck('kept after reload',tx().startswith('Feelings') and 'Big novel' in tx(),tx())
  g.click('.fnew');g.wait_for_timeout(200);g.keyboard.press('Escape');g.wait_for_timeout(300);ck('cancel leaves nothing','Section ' not in tx(),tx())
print(er[:3],'FAILS',bad)
