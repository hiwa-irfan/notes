import os,json,time;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
D=Drive();D.need=False;er=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
fold=D.put('Notes app',mime=F);ids=[]
for i in range(300):ids.append(D.put(f'Note {i}.md',f'---\ntags: [thought, god, 2024]\ncreated: 2024-03-04T10:15:00Z\nedited: 2024-03-05T10:15:00Z\n---\n\nbody {i} **as it is**\n\nsecond line',parent=fold,m='2024-03-05T10:15:00.000Z',c='2024-03-04T10:15:00.000Z'))
body=lambda i:D.f[ids[i]]['data'].decode();old=[body(i) for i in range(300)]
open('plan.json','w').write(json.dumps({'leaves':'tags','notes':[[x,['thought','god','2024'],['poem','Faith Life','2024']] for x in ids]+[['nope',['a'],['b']],['bad'],5]}));open('no.json','w').write('{"a":1}');open('broken.json','w').write('{')
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME);c=b.new_context(viewport={'width':390,'height':800},service_workers='block',has_touch=True,is_mobile=True);D.wire(c);g=c.new_page();g.set_default_timeout(8000);g.on('pageerror',lambda e:er.append(e.stack[:300]));W=g.wait_for_timeout;dr="document.querySelector('[data-a=drive]').click()"
  g.goto('http://localhost:8821/');W(500);g.evaluate(dr);W(300);g.click('[data-y=in]');W(1200);g.click('[data-fo]');W(300);g.click('[data-y=use]');W(5000);g.click('[data-y=x]');W(300)
  g.locator('.card').first.locator('footer time').first.tap();W(700);g.fill('#gi','mine');g.keyboard.press('Enter');W(300);mine=int(g.input_value('#et').split()[1]);g.evaluate("document.querySelector('#ed').close()");W(3800);before=body(mine)
  g.evaluate(dr);W(300)
  for f in('no.json','broken.json'):g.set_input_files('#yin',f);W(400);ck(f+' changes nothing','could not be read' in g.inner_text('#toast'),g.inner_text('#toast'))
  g.set_input_files('#yin','plan.json');W(500);g.screenshot(path='pl1.png');t=g.inner_text('#cf');ck('asks first, with the right numbers','299 notes' in t and '1 note you changed yourself' in t,t);g.click('#cfn');W(300);ck('Keep changes nothing',body((mine+1)%300)==old[0].replace('body 0',f'body {(mine+1)%300}'))
  g.set_input_files('#yin','plan.json');W(400);g.click('#cfb');t0=time.time()
  while time.time()-t0<240 and sum('faith-life' in body(i) for i in range(300))<299:W(1000)
  print('     300 notes in',round(time.time()-t0),'s');ck('all in Drive',sum('tags: [poem, faith-life, 2024]' in body(i) for i in range(300))==299);ck('only the tags line changed',all(body(i).replace('[poem, faith-life, 2024]','[thought, god, 2024]').split('---',2)[2].strip()==old[i].split('---',2)[2].strip() and 'edited: 2024-03-05' in body(i) for i in range(300) if i!=mine),body(1));ck('yours is left alone',body(mine)==before)
  W(3000);g.reload();W(1500);g.evaluate(dr);W(300);ck('can still go back later',g.locator('[data-y=tback]').count()==1);g.locator('[data-y=tback]').scroll_into_view_if_needed();g.screenshot(path='pl2.png');g.click('[data-y=tback]');t0=time.time();W(1000)
  while time.time()-t0<240 and sum('faith-life' in body(i) for i in range(300)):W(1000)
  ck('old tags back',all('tags: [thought, god, 2024]' in body(i) for i in range(300) if i!=mine),body(1));ck('once',g.locator('[data-y=tback]').count()==0);ck('no copies made',len([f for f in D.f.values() if f['name'].endswith('.md') and not f['trashed']])==300)
print(er[:3],'FAILS',bad+len(er))
