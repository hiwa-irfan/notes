import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
D=Drive();D.need=False;er=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
fold=D.put('Notes app',mime=F)
for i,(g,b) in enumerate([('garden/herbs','mint'),('garden','roses and #winter/frost here'),('garden','lily'),('gardening-books','x'),('artist, travel','y'),('party','z'),('travel, 2024','w'),('2024, کوردی','v')]):D.put(f'Note {i}.md',f'---\ntags: [{g}]\n---\n\n{b}',parent=fold)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  def dev(w,h,touch=False):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=touch,is_mobile=touch);D.wire(c);g=c.new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(500);g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=in]');g.wait_for_timeout(1200);g.click('[data-fo]');g.wait_for_timeout(300);g.click('[data-y=use]');g.wait_for_timeout(1500);g.click('[data-y=x]');g.wait_for_timeout(300);return g
  g=dev(1366,900);K=g.keyboard;W=lambda n=150:g.wait_for_timeout(n)
  val=lambda s:g.input_value(s);pos=lambda s:g.evaluate("s=>document.querySelector(s).selectionStart",s);lst=lambda:g.locator('#ac [role=option]').all_inner_texts() if g.locator('#ac').count() and g.is_visible('#ac') else []
  J=lambda s:g.evaluate(s)
  def clear(s):g.focus(s);K.press('Control+a');K.press('Delete');W(60)
  # brackets, on every writing surface
  K.press('n');W(400);g.fill('#et','Fresh')
  def brackets(s):
    def t(keys,want,at=None):
      clear(s)
      for k in keys:K.press(k) if len(k)>1 else K.type(k)
      W(60);v=val(s);ck(f'{s} {" ".join(keys)}',v==want and (at is None or pos(s)==at),(v,pos(s)))
    t(['('],'()',1);t(['['],'[]',1);t(['{'],'{}',1);t(['(','a',')','b'],'(a)b',4);t(['(','(',')',')','.'],'(()).');t(['(','Backspace'],'',0);t(['[','[','Backspace'],'[]',1)
    t(['a','b','Home','('],'(ab',1);t([':','('],':(');t(['h','i',' ',':','-','('],'hi :-(');t(['a',':',' ','('],'a: ()');t([')'],')');t(['(','(','ArrowRight',')'],'(())')
    t(['-',' ','[',' ',']',' ','x'],'- [ ] x');t(['w','o','Control+a','['],'[wo]');t(['w','o','Control+a','[','['],'[[wo]]')
    t(['a','(','Control+z'],'a')
  brackets('#ex')
  # tags while writing
  clear('#ex');K.type('hello #');W();L=lst();ck('# alone lists the tags',len(L)>5 and L[0].startswith('garden'),L);g.screenshot(path='t1.png')
  K.type('gar');W();L=lst();ck('narrows down',len(L)==3 and L[0].startswith('garden\n3'),L);K.press('ArrowDown');W(60);g.screenshot(path='t2.png');K.press('Enter');W();ck('arrow and Enter',val('#ex')=='hello #garden/herbs ',val('#ex'))
  K.type('#herb');W();ck('finds an inner tag by its own name',lst() and 'herbs' in lst()[0],lst());K.press('Tab');W();ck('Tab',val('#ex')=='hello #garden/herbs #garden/herbs ',val('#ex'))
  clear('#ex');K.type('#art');W();ck('start of a word first',lst()[0].startswith('artist') and 'party' in lst()[1],lst());K.press('Escape');W();ck('Escape closes only the list',not lst() and J("document.querySelector('#ed').open"));K.press('Enter');K.type('x');ck('then Enter is a new line',val('#ex')=='#art\nx',val('#ex'))
  clear('#ex');K.type('#brandnew');W();ck('a new tag: no list, not itself',lst()==[],lst());K.press('Enter');ck('new line after a new tag',val('#ex')=='#brandnew\n',val('#ex'))
  clear('#ex');K.type('#garden');W();K.press('Enter');ck('finished tag: Enter is a new line',val('#ex')=='#garden\n',val('#ex'))
  clear('#ex');K.type('#1');W();ck('a number brings no years',lst()==[],lst());clear('#ex');K.type('#20');W();ck('a year does',lst() and lst()[0].startswith('2024'),lst())
  clear('#ex');K.type('# Heading a#b');W();ck('no list in a heading or inside a word',lst()==[],lst())
  clear('#ex');K.type('#کور');W();ck('Kurdish',lst() and 'کوردی' in lst()[0],lst());K.press('Enter')
  clear('#ex');K.type('see #trav more');[K.press('ArrowLeft') for _ in range(5)];K.press('Backspace');W();g.click('#ac [role=option] >> nth=0');W();ck('in the middle, with the mouse',val('#ex')=='see #travel more' and pos('#ex')==12,(val('#ex'),pos('#ex')))
  K.press('Control+z');W();ck('undo takes it back',val('#ex')=='see #tra more',val('#ex'))
  # links
  clear('#ex');K.type('to [[note 3');W();ck('notes after [[',lst()==['Note 3'],lst());g.screenshot(path='t3.png');K.press('Enter');K.type('!');ck('link closed once',val('#ex')=='to [[Note 3]]!',val('#ex'))
  clear('#ex');g.click('#tl [data-m="[["]');W();ck('link button',val('#ex')=='[[]]' and pos('#ex')==2 and lst(),(val('#ex'),lst()));K.press('Escape');clear('#ex');K.type('word');g.click('#tl [data-m="#"]');W();ck('tag button',val('#ex')=='word #' and lst(),val('#ex'));K.type('trav');K.press('Enter')
  # the box in a note
  g.click('#gi');W();ck('box lists tags, not the ones here',len(lst())>4 and not any(x.startswith('travel') for x in lst()),lst());K.type('part');W();K.press('Enter');W();ck('added',g.locator('#tg .chip').all_inner_texts()[0].startswith('party') and J("document.activeElement.id")=='gi',g.inner_text('#tg'));K.type('Blue Sky');W();ck('offers a new one','New tag: blue-sky' in lst()[0],lst());g.screenshot(path='t4.png');K.press('Enter');W();ck('new one added','blue-sky' in g.inner_text('#tg'));K.press('Enter');W();ck('Enter in an empty box adds nothing',g.locator('#tg .chip').count()==3,g.inner_text('#tg'))
  g.click('#tg [data-g=blue-sky]');W();ck('the cross takes it off','blue-sky' not in g.inner_text('#tg'));g.click('#tg [data-gt=party]');W(500);ck('pressing a tag opens it',g.locator('.wall .card').count()==2 and g.get_attribute('#tags [data-t=party]','aria-pressed')=='true',g.locator('.wall .card').count())
  J("document.querySelector('#ed').close()");W(300);g.click('#tags [data-t=party]');W(300)
  # a tag in the text
  g.click('.card:has-text("roses")',position={'x':40,'y':12});W(500);g.click('#ep .hs');W(500);ck('a tag in the text opens it',g.locator('.wall .card').count()==1 and g.is_hidden('#ex'));J("document.querySelector('#ed').close()");W(300);g.click('#tags [data-t^=winter]');W(300)
  # the list
  tx=lambda:g.locator('#tags [data-t]').evaluate_all("L=>L.map(b=>b.dataset.t)")
  ck('one list, most used first',tx()[0]=='garden' and 'garden/herbs' not in tx() and g.locator('[data-fold=year]').count()==0,tx());g.select_option('nav .tf8 select','za');W();a=tx();g.select_option('nav .tf8 select','az');W();ck('order turns round',a==tx()[::-1] and tx()[0]=='2024',tx());g.click('nav [data-tall]');W();ck('open all','garden/herbs' in tx() and 'winter/frost' in tx(),tx());g.screenshot(path='t5.png');g.click('nav [data-tall]');W();ck('close all','garden/herbs' not in tx(),tx())
  g.fill('nav .tf8 input','fro');W();ck('find a tag, with what is around it',tx()==['winter','winter/frost'],tx());g.press('nav .tf8 input','Enter');W(400);ck('Enter opens it',g.get_attribute('#tags [data-t="winter/frost"]','aria-pressed')=='true');g.press('nav .tf8 input','Escape');W();ck('Escape clears',len(tx())>5);g.click('#mt [data-a=all]',force=True) if g.is_visible('#mt') else g.click('#tags [data-t="winter/frost"]');W(300)
  g.reload();W(1500);ck('order remembered',tx()[0]=='2024',tx())
  # search
  n=lambda:g.locator('.wall .card').count()
  g.fill('#q','#garden');W(300);ck('#garden: with inner ones, without gardening-books',n()==3,n());g.fill('#q','tag:#garden/herbs');W(300);ck('tag:#',n()==1,n());g.fill('#q','#garden lily');W(300);ck('with a word',n()==1,n());g.click('#q');g.fill('#q','');K.type('#trav');W(300);ck('list in search',lst() and lst()[0].startswith('travel'),lst());K.press('Enter');W(300);ck('picked',val('#q')=='#travel ' and n()==3,(val('#q'),n()))
  g.fill('#q','');W(300);g.click('#tags [data-t=travel]');W(300);g.click('#tags [data-t="2024"]',modifiers=['Control']);W(300);ck('Ctrl adds a second tag',n()==1 and val('#q')=='#2024',(n(),val('#q')));g.click('#tags [data-t="2024"]',modifiers=['Control']);W(300);ck('and takes it out',n()==3,n());g.click('#tags [data-t=travel]')
  # quick note and focus page
  K.press('Escape');J("document.activeElement.blur()");K.press('q');W(400);brackets('#qt');clear('#qt');K.type('#gar');W();ck('quick note: list',len(lst())==3,lst());g.screenshot(path='t6.png');K.press('Escape');W(200);ck('quick note stays open',J("document.querySelector('#qk').open") and not lst());clear('#qt');K.press('Escape');W(300)
  for z in('newfocus','newtype'):
    g.click('.acts [data-a=write]');W(200);g.click(f'[data-w={z}]');W(900);brackets('#zt');clear('#zt');K.type('A line, then #gar');W(500);ck(z+': list',len(lst())==3,lst());g.screenshot(path=f't7{z}.png');K.press('Enter');W();ck(z+': picked',val('#zt')=='A line, then #garden ',val('#zt'));K.press('Escape');W(500);ck(z+' closed',not J("document.querySelector('#zen').open"))
  # phone
  g=dev(390,800,True);K=g.keyboard;g.screenshot(path='p1.png');g.tap('#mt [data-a=tags]');W(500);T=g.locator('#tpl [data-t]').all_inner_texts();ck('phone: sheet',len(T)>6,T);g.tap('#tpl [data-tfold=garden]');W(300);ck('phone: opens a tag in place',g.locator('#tpl [data-t="garden/herbs"]').count()==1 and J("document.querySelector('#tp8').open"));g.screenshot(path='p2.png');g.fill('#tp8 .tf8 input','herb');W();ck('phone: find',g.locator('#tpl [data-t]').count()==2);g.tap('#tpl [data-t="garden/herbs"]');W(600);ck('phone: tag opened',n()==1 and not J("document.querySelector('#tp8').open"),n());g.screenshot(path='p3.png')
  g.tap('.card');W(600);g.screenshot(path='p4.png');g.tap('#ep');W(300);K.press('Control+End');g.tap('#tl [data-m="#"]');W(300);g.screenshot(path='p5.png');ck('phone: tag button',len(lst())>4,lst());g.tap('#ac [role=option] >> nth=1');W(300);ck('phone: tapped, still writing',val('#ex').startswith('mint #') and g.is_visible('#ex') and J("document.activeElement.id")=='ex',val('#ex'));g.tap('#gi');W(300);g.screenshot(path='p6.png');ck('phone: nothing sticks out',J("document.documentElement.scrollWidth<=innerWidth"))
  g.locator('#et').tap();W(400);g.tap('#tg [data-gt] >> nth=0');W(700);ck('phone: tag in a note goes to its notes',not J("document.querySelector('#ed').open") and n()>=1)
print(er[:3],'FAILS',bad+len(er))
