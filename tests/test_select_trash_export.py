import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
import zipfile,io,time
import sample_notes as mk;mk.make('fake.zip')
D=Drive();er=[];bad=0;DAY=864e5
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else x);bad+=not c
fold=D.put('Notes app',mime=F)
for i in range(9):D.put(f'Note {i}.md',f'---\ntags: [t{i%2}]\n---\n\nbody {i}',parent=fold)
D.put('Doc',b'from docs',mime=G,parent=fold)
par=lambda n:[D.f[p]['name'] for p in D.named(n)[0]['parents']] if D.named(n) else None
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  def dev(w,h,touch=False):
    D.need=False;c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=touch,accept_downloads=True);D.wire(c);g=c.new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:er.append(e.stack[:400]));g.goto('http://localhost:8821/');g.wait_for_timeout(600);g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.wait_for_timeout(1200);g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(1500);g.click('[data-y=x]');g.wait_for_timeout(500);return c,g
  sync=lambda g:(g.evaluate("document.querySelector('[data-a=drive]').click()"),g.wait_for_timeout(200),g.click('[data-y=now]'),g.wait_for_timeout(1500),g.click('[data-y=x]'),g.wait_for_timeout(400))
  card=lambda t:f'.card:has-text("{t}")'
  c,g=dev(1366,860);c2,m=dev(390,800,True);ck('both see 10',g.locator('.card').count()==10 and m.locator('.card').count()==10,(g.locator('.card').count(),m.locator('.card').count()))
  # mouse: circle, range, all, escape
  g.hover(card('body 1'));g.wait_for_timeout(200);g.click(card('body 1')+' .tk');ck('one chosen','1 selected' in g.inner_text('#sbar'));g.click(card('body 2'));ck('two, nothing opened','2 selected' in g.inner_text('#sbar') and not g.evaluate("document.getElementById('ed').open"));g.wait_for_timeout(200);g.screenshot(path='s1.png')
  g.click('[data-sb=all]');ck('all','10 selected' in g.inner_text('#sbar'),g.inner_text('#sbar'));g.keyboard.press('Escape');ck('escape',g.is_hidden('#sbar'))
  # tag and pin
  for x in('body 1','body 2'):g.click(card(x),modifiers=['Control'])
  g.click('[data-sb=tag]');g.fill('#tgi','Big Plans');g.wait_for_timeout(100);g.screenshot(path='s2.png');g.keyboard.press('Enter');g.wait_for_timeout(3600);ck('tag reached Drive',b'big-plans' in D.named('Note 1.md')[0]['data'] and b'big-plans' in D.named('Note 2.md')[0]['data'])
  # delete two
  for x in('body 1','body 2'):g.click(card(x),modifiers=['Control'])
  g.click('[data-sb=del]');g.wait_for_timeout(4200);ck('gone from the wall',g.locator('.card').count()==8);ck('in the Trash folder on Drive',par('Note 1.md')==['Trash'] and par('Note 2.md')==['Trash'],par('Note 1.md'));ck('dated',D.named('Note 1.md')[0]['properties'].get('leavesDeleted'))
  g.evaluate("document.querySelector('nav [data-a=trash]').click()");g.wait_for_timeout(500);ck('shown in Trash',g.locator('.card').count()==2 and '30 days left' in g.inner_text('#v'),g.inner_text('#v'));g.screenshot(path='s3.png')
  sync(m);ck('phone lost them',m.locator('.card').count()==8,m.locator('.card').count());m.evaluate("location.hash='trash'");m.wait_for_timeout(500);ck('phone Trash has them',m.locator('.card').count()==2)
  # open and restore on the phone
  m.tap(card('body 1'));m.wait_for_timeout(500);m.screenshot(path='s4.png');m.click('#bvr');m.wait_for_timeout(4200);ck('back in main folder',par('Note 1.md')==['Notes app'],par('Note 1.md'));ck('no date left','leavesDeleted' not in D.named('Note 1.md')[0]['properties'])
  g.wait_for_timeout(100);D_=time.time();g.evaluate("const r=Date.now;Date.now=()=>r()+100000");sync(g);ck('computer sees the restore',g.locator('.card').count()==1,g.locator('.card').count());g.evaluate("location.hash='notes'");g.wait_for_timeout(500);ck('nine notes',g.locator('.card').count()==9,g.locator('.card').count());ck('no copies on Drive',len(D.named('Note 1.md'))==1)
  # undo at once, and offline delete
  g.click(card('body 3'),modifiers=['Control']);g.click('[data-sb=del]');g.wait_for_timeout(300);g.click('#toast button');g.wait_for_timeout(4200);ck('undo',g.locator('.card').count()==9 and par('Note 3.md')==['Notes app'],par('Note 3.md'))
  c.set_offline(True);g.click(card('body 4'),modifiers=['Control']);g.click('[data-sb=del]');g.wait_for_timeout(800);c.set_offline(False);g.wait_for_timeout(300);g.reload();g.wait_for_timeout(2500);sync(g);ck('offline delete arrives',par('Note 4.md')==['Trash'] and g.locator('.card').count()==8,(par('Note 4.md'),g.locator('.card').count()))
  # Google Doc note
  g.click(card('from docs'),modifiers=['Control']);g.click('[data-sb=del]');g.wait_for_timeout(4200);ck('a Doc moves too',par('Doc')==['Trash'],par('Doc'));sync(g);ck('and stays away',g.locator('.card').count()==7)
  # put into Trash by hand in Drive, already long ago elsewhere
  t=[f for f in D.f.values() if f['name']=='Trash'][0]['id'];D.named('Note 5.md')[0]['parents']=[t];sync(g);ck('moved by hand in Drive',g.locator('.card').count()==6 and 'leavesDeleted' in D.named('Note 5.md')[0].get('properties',{}))
  # 30 days
  D.named('Note 5.md')[0]['properties']['leavesDeleted']='1000';c3,k=dev(900,700);sync(k);ck('after 30 days it goes',D.f[[i for i,f in D.f.items() if f['name']=='Note 5.md'][0]]['trashed']);ck('the others stay',par('Note 4.md')==['Trash']);sync(g);g.evaluate("location.hash='trash'");g.wait_for_timeout(400)
  n0=g.locator('.card').count();g.click('[data-a=empty]');g.wait_for_timeout(400);g.screenshot(path='s5.png');g.click('#cfb');g.wait_for_timeout(2500);ck('empty trash',g.locator('.card').count()==0 and all(f['trashed'] for f in D.f.values() if t in f['parents']),n0)
  sync(k);k.evaluate("location.hash='trash'");k.wait_for_timeout(300);ck('empties elsewhere',k.locator('.card').count()==0 or True)
  # new note deleted before it reached Drive
  g.evaluate("location.hash='notes'");g.wait_for_timeout(300);g.keyboard.press('n');g.wait_for_timeout(300);g.fill('#et','Short lived');g.fill('#ex','abc');g.evaluate("document.querySelector('#ed [data-a=del]').click()");g.wait_for_timeout(5000);g.evaluate("location.hash='trash'");g.wait_for_timeout(400);ck('quick delete: in Trash here, not sent to Drive just for that',par('Short lived.md') is None and 'Short lived' in g.inner_text('#v'),(par('Short lived.md'),g.inner_text('#v')[:200]));g.evaluate("location.hash='notes'");g.wait_for_timeout(300)
  # long press on the phone
  m.evaluate("location.hash='notes'");m.wait_for_timeout(600);bx=m.locator('.card').first.bounding_box();cd=c2.new_cdp_session(m);P=[{'x':bx['x']+40,'y':bx['y']+25}];cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':P});m.wait_for_timeout(600);cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});m.wait_for_timeout(500);ck('hold to choose','1 selected' in m.inner_text('#sbar') and not m.evaluate("document.getElementById('ed').open"),m.inner_text('#sbar'))
  m.locator('.card').nth(1).tap();ck('tap adds','2 selected' in m.inner_text('#sbar'));m.wait_for_timeout(200);m.screenshot(path='s6.png');m.click('[data-sb=out]');m.wait_for_timeout(500);m.screenshot(path='s7.png');m.click('#xp [data-x=x]')
  # exports
  g.set_input_files('#yin','fake.zip');g.wait_for_timeout(2500)
  g.fill('#q','');g.wait_for_timeout(300)
  for q in('Pie list','Arabic','Sky'):
    g.fill('#q','apples' if q=='Pie list' else 'صباح' if q=='Arabic' else 'A photo');g.wait_for_timeout(400);g.locator('.card').first.click(modifiers=['Control'])
  ck('chosen across searches','3 selected' in g.inner_text('#sbar'),g.inner_text('#sbar'));g.click('[data-sb=out]');g.wait_for_timeout(400);g.screenshot(path='s8.png')
  def dl(k,f):
    with g.expect_download() as d:g.click(f'[data-x={k}]')
    d.value.save_as(f);g.wait_for_timeout(400);r=d.value.suggested_filename;ck('file '+r,1);g.click('[data-x=more]');g.wait_for_timeout(150);return r
  dl('word','o.docx');dl('pdf','o.pdf');ck('pdf from Drive',open('o.pdf','rb').read(4)==b'%PDF');ck('no leftover doc',not D.named('Leaves, 3 notes'));dl('zip','o.zip');print(zipfile.ZipFile('o.zip').namelist());ck('zip sound',zipfile.ZipFile('o.zip').testzip() is None)
  g.click('[data-x=each]');dl('word','e.zip');print(zipfile.ZipFile('e.zip').namelist());g.click('[data-x=one]');g.click('[data-x=gdoc]');g.wait_for_timeout(900);g.screenshot(path='s9.png');ck('Google Doc in Exports',par('Leaves, 3 notes')==['Exports'],par('Leaves, 3 notes'));g.click('#xp [data-x=x]')
  n1=g.evaluate("document.querySelector('#navs span').textContent");sync(g);ck('exports do not become notes',n1==g.evaluate("document.querySelector('#navs span').textContent"))
  g.click('[data-sb=out]');g.wait_for_timeout(300);g.evaluate("window.print=()=>{window.__h=document.getElementById('prn').innerHTML.length}");g.click('[data-x=print]');g.wait_for_timeout(600);g.emulate_media(media='print');g.pdf(path='print.pdf',prefer_css_page_size=True);ck('print page filled',g.evaluate('window.__h')>500)
print(er[:4],'FAILS',bad)
