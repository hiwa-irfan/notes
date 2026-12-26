# The browser below runs on UTC, so the dates of the made-up notes must too
import os,time;os.environ["TZ"]="UTC";time.tzset()
import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
import sample_notes as mk,re,datetime
D=Drive();D.need=False;er=[];bad=0;fold=D.put('Leaves',mime=F)
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
mk.make('m.zip',n=300)
import zipfile
z=zipfile.ZipFile('m.zip');[D.put(x.split('/')[-1],z.read(x),parent=fold) for x in z.namelist() if x.endswith('.md')]
TOTAL=sum(f['name'].endswith('.md') for f in D.f.values())+4;now=datetime.datetime.now().replace(microsecond=0)
for i,(dd,w) in enumerate([(0,10),(1,20),(1,5),(40,1000)]):
  t=(now-datetime.timedelta(days=dd)).replace(hour=0,minute=0,second=1).isoformat()+'+00:00';D.put(f'Mine {i}.md',f'---\ntags: [mine, thought]\ncreated: {t}\nedited: {t}\n---\n\n'+'word '*w,parent=fold)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for w,h in((1366,900),(390,800),(360,700)):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=w<500,timezone_id='UTC');D.wire(c);g=c.new_page();g.set_default_timeout(8000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(500)
    if w==1366:g.evaluate("location.hash='stats'");g.wait_for_timeout(300);ck('empty says so','show up here' in g.inner_text('#v'),g.inner_text('#v'))
    g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.wait_for_timeout(1200);g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(5000);g.click('[data-y=x]');g.wait_for_timeout(300)
    g.click(('#bot' if w<500 else '#navs')+' [data-v=stats]');g.wait_for_timeout(700)
    g.click('[data-sp=all]');g.wait_for_timeout(500);t=g.inner_text('.sti').replace('\n',' ');ck(f'{w} all notes counted',t.startswith(f'{TOTAL} notes'),t);g.screenshot(path=f's_all_{w}.png',full_page=True)
    ck(f'{w} nothing sticks out',g.evaluate("document.documentElement.scrollWidth<=innerWidth"));ck(f'{w} bar fits',w>500 or g.evaluate("[...document.querySelectorAll('#bot button')].every((b,i,a)=>{const r=b.getBoundingClientRect();return r.right<=innerWidth&&(!i||r.left>=a[i-1].getBoundingClientRect().right-1)})"))
    g.click('[data-sp=y]');g.wait_for_timeout(500);g.screenshot(path=f's_y_{w}.png',full_page=True)
    g.evaluate("[...document.querySelectorAll('#mt [data-t],#tags [data-t]')].find(x=>x.dataset.t=='mine').click()");g.wait_for_timeout(400);g.click('[data-sp="30"]');g.wait_for_timeout(500);t=g.inner_text('.sti').replace('\n',' ');ck(f'{w} one tag, 30 days',t.startswith('3 notes 35 words 2 days'),t);ck(f'{w} says it is part','mine' in g.inner_text('.son'))
    g.focus('.sco');g.keyboard.press('ArrowLeft');ck(f'{w} arrow keys read a column','10 words in 1 note' in g.inner_text('.sro >> nth=0'),g.inner_text('.sro >> nth=0'))
    if w==1366:g.hover('.sco span >> nth=28');ck('pointing reads a column','25 words in 2 notes' in g.inner_text('.sro >> nth=0'),g.inner_text('.sro >> nth=0'))
    else:g.locator('.sco span').nth(28).tap();ck(f'{w} tapping reads a column','25 words in 2 notes' in g.inner_text('.sro >> nth=0'),g.inner_text('.sro >> nth=0'))
    g.click('.son button');g.wait_for_timeout(300);g.click('[data-sp=all]');g.wait_for_timeout(300);g.click('.sr8 >> nth=0');g.wait_for_timeout(500);ck(f'{w} a topic opens',g.locator('.ih').count()==1 and g.locator('.wall .card').count()>0)
    # Random note
    g.evaluate("document.querySelector('[data-a=up]').click()");g.click('#mt [data-a=all]') if w<500 else 0;g.evaluate("location.hash='notes'");g.wait_for_timeout(400);S=[]
    g.click('.acts [data-a=random]');g.wait_for_timeout(500);ti=lambda:g.input_value('#et')+g.input_value('#ex')[:60]
    ck(f'{w} a note opens to read',g.evaluate("document.querySelector('#ed').open&&!document.querySelector('#ep').hidden"));S.append(ti());g.screenshot(path=f'r_{w}.png')
    for _ in range(12):g.click('#erd');g.wait_for_timeout(60);S.append(ti())
    ck(f'{w} never the same twice in a row or soon',len(set(S))==13,len(set(S)));g.evaluate("document.querySelector('#ed').close()");g.wait_for_timeout(300)
    g.evaluate("[...document.querySelectorAll('#mt [data-t],#tags [data-t]')].find(x=>x.dataset.t=='mine').click()");g.wait_for_timeout(400);S=set()
    g.click('.acts [data-a=random]');g.wait_for_timeout(300);S.add(g.input_value('#et'))
    for _ in range(3):g.click('#erd');g.wait_for_timeout(100);S.add(g.input_value('#et'))
    ck(f'{w} only from the open tag',S=={'Mine 0','Mine 1','Mine 2','Mine 3'},S);g.evaluate("document.querySelector('#ed').close()");g.wait_for_timeout(300)
    g.evaluate("document.querySelector('.card footer').click()");g.wait_for_timeout(300);ck(f'{w} no dice in a note opened by hand',g.locator('#erd').is_hidden());g.evaluate("document.querySelector('#ed').close()");c.close()
print(er[:3],'FAILS',bad+len(er))
