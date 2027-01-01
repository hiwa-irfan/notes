import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
er=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  def dev(w,h,touch=False):
    c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=touch,is_mobile=touch);c.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort());g=c.new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(600);return g
  for w,h,touch in [(1366,900,False),(390,800,True),(360,640,True)]:
    g=dev(w,h,touch);K=g.keyboard;W=lambda n=300:g.wait_for_timeout(n);J=lambda s:g.evaluate(s);at=f'{w}: ';hit=lambda s:g.tap(s) if touch else g.click(s)
    quick=lambda:(J("location.hash='quick'"),W(500));kind=lambda:g.locator('#qg [data-kd]').all_inner_texts();tags=lambda:g.locator('#qg [data-qg]').evaluate_all('L=>L.map(x=>x.dataset.qg)');shut=lambda:(hit('[data-z=qsave]'),W(600))
    card=lambda t:g.locator(f'.card:has-text("{t}")').first.inner_text().lower()
    quick();ck(at+'starts with no kind or tags',kind()==['Kind'] and tags()==[],(kind(),tags()))
    K.type('first thing');hit('#qg [data-kd]');W();g.screenshot(path=f'q1-{w}.png');r=g.locator('#kdm').bounding_box();ck(at+'menu fits',r['x']>=0 and r['y']>=0 and r['x']+r['width']<=w and r['y']+r['height']<=h,r);hit('#kdm [data-kp=poem]');W();ck(at+'kind chosen',kind()==['Poem'],kind());K.type(' more');ck(at+'writing goes on',g.input_value('#qt')=='first thing more',g.input_value('#qt'))
    hit('#qi');K.type('Sea Side');K.press('Enter');W(150);K.type('rain,');W(150);ck(at+'two tags added',tags()==['sea-side','rain'],tags());K.type('wind');g.screenshot(path=f'q2-{w}.png');ck(at+'nothing sticks out',J("document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#qk').scrollWidth<=document.querySelector('#qk').clientWidth"))
    hit('[data-qg=rain]');W(150);ck(at+'one taken off',tags()==['sea-side'],tags());shut();s=card('first thing more');ck(at+'saved with all, also the one still being typed','poem' in s and 'sea-side' in s and 'wind' in s and 'rain' not in s,s)
    quick();ck(at+'the next one starts empty',kind()==['Kind'] and tags()==[] and g.input_value('#qt')=='',(kind(),tags()))
    hit('#qi');K.type('se');W(200);ck(at+'suggests your tags',g.locator('#ac [data-ac]').first.inner_text()=='sea-side\n1' or 'sea-side' in g.locator('#ac').inner_text());g.screenshot(path=f'q3-{w}.png');g.locator('#ac [data-ac]').first.click();W(200);ck(at+'suggestion added',tags()==['sea-side'],tags());K.press('Escape');W(100)
    if J("document.querySelector('#qk').open"):K.press('Escape');W()
    ck(at+'tags alone make no note',J("document.querySelectorAll('.wall .card').length")==1 or 'Saved' not in g.inner_text('#toast'))
    quick();K.type('a #story here');W(100);ck(at+'kind typed with #',kind()==['Story'],kind());hit('#qg [data-kd]');W();ck(at+'no way out of the note in this menu',g.locator('#kdm [data-ks]').count()==0);hit('#kdm [data-kp=letter]');W();ck(at+'changes in the text',g.input_value('#qt')=='a #letter here' and kind()==['Letter'],g.input_value('#qt'))
    hit('#qi');K.type('kept');K.press('Enter');W(300);g.evaluate("location.hash=''");g.reload();W(700);quick();ck(at+'text and tags survive a closed app',g.input_value('#qt')=='a #letter here' and tags()==['kept'],(g.input_value('#qt'),tags()))
    hit('[data-z=qfocus]');W(700);K.type(' and on');hit('[data-z=done]');W(600);s=card('and on');ck(at+'Focus keeps the tags','kept' in s and 'letter' in s,s)
    # with one tag open
    J("document.querySelector('#tags [data-t=sea-side]').click()");W(500);J("document.querySelector('[data-a=quick]')?0:0");g.evaluate("dispatchEvent(new HashChangeEvent('hashchange'))");K.press('q');W(500);ck(at+'starts with the open tag',tags()==['sea-side'],tags());K.type('no tag');hit('[data-qg=sea-side]');W(150);shut();J("document.querySelector('[data-t=\"\"]')?.click()");W(400)
    # kinds: drag
    quick();K.type('x');hit('#qg [data-kd]');W();hit('[data-ke]');W(500);names=lambda:g.locator('#kdb input').evaluate_all('L=>L.map(x=>x.value)')
    g.fill('#kda','Brand New');K.press('Enter');W();n0=names();ck(at+'added last',n0[-1]=='brand-new',n0);g.screenshot(path=f'q4-{w}.png')
    box=lambda k:g.locator(f'[data-kg={k}]').bounding_box();sb=lambda:g.locator('#kd8 .sb8').bounding_box()
    cdp=g.context.new_cdp_session(g)
    def drag(k,dy,hold=0,shot='',end=True):
      r=box(k);x=r['x']+r['width']/2;y=r['y']+r['height']/2
      if touch:
        T=lambda t,yy:cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t in('touchEnd','touchCancel') else [{'x':x,'y':yy}]})
        T('touchStart',y)
        for i in range(1,11):T('touchMove',y+dy*i/10);W(16)
        W(hold or 60);shot and g.screenshot(path=shot);T('touchEnd' if end else 'touchCancel',0)
      else:
        g.mouse.move(x,y);g.mouse.down()
        for i in range(1,11):g.mouse.move(x,y+dy*i/10);W(16)
        W(hold or 60);shot and g.screenshot(path=shot)
        g.mouse.up() if end else K.press('Escape')
      W(250)
    row=J("document.querySelector('#kdb li').offsetHeight")
    drag('brand-new',-2*row,shot=f'q5-{w}.png');want=n0[:-1];want.insert(len(want)-2,'brand-new');ck(at+'dragged up two',names()==want,names())
    g.evaluate("document.querySelector('#kd8 .sb8').scrollTop=1e6");r=box('brand-new');drag('brand-new',sb()['y']+10-r['y'],hold=2500);ck(at+'dragged to the top, the list moves along',names()==['brand-new']+n0[:-1],names())
    g.evaluate("document.querySelector('#kd8 .sb8').scrollTop=0");drag('brand-new',row);ck(at+'and down one',names()[:2]==[n0[0],'brand-new'],names()[:3])
    was=names();drag('brand-new',row*.3);ck(at+'a small move changes nothing',names()==was)
    g.fill('[data-kn=brand-new]','newer');drag('brand-new',-row);W(300);ck(at+'a half-typed name is kept',names()[:2]==['newer',n0[0]],names()[:3])
    was=names();drag('newer',row*2,end=False);W()
    if not J("document.querySelector('#kd8').open"):hit('#qg [data-kd]');W();hit('[data-ke]');W(500)
    ck(at+'a broken-off drag changes nothing',names()==was and not g.locator('.drg').count(),names()[:3]);hit('[data-kc]');W();ck(at+'back in the quick note',J("document.querySelector('#qk').open") and g.input_value('#qt')=='x')
    hit('#qg [data-kd]');W();ck(at+'the menu has the new order',g.locator('#kdm [data-kp]').first.get_attribute('data-kp')=='newer');hit('#kdm [data-kp=newer]');W();ck(at+'the new kind can be chosen',kind()==['Newer'],kind())
print(er[:3],'FAILS',bad+len(er))
