"""No going back, the fading ribbon, light on one sentence, and replay. Above all: none of them may lose or change a note by itself."""
import os,json;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
er=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:300]);bad+=not c
DB="()=>new Promise(r=>{const o=indexedDB.open('leaves',1);o.onsuccess=()=>{const q=o.result.transaction('notes').objectStore('notes').getAll();q.onsuccess=()=>{r(q.result.map(n=>n.b));o.result.close()}}})"
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for w,h in((1280,800),(390,700)):
    c=b.new_context(viewport={'width':w,'height':h});g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)))
    def start(**o):
      g.goto('http://localhost:8821/');g.wait_for_timeout(500);g.evaluate("v=>localStorage.setItem('leaves-lamp',v)",json.dumps(o));g.goto('about:blank');g.goto('http://localhost:8821/#type');g.wait_for_timeout(1000)
    val=lambda:g.input_value('#zt')
    cls=lambda:g.evaluate("document.querySelector('#zen').className")
    J=lambda s:g.evaluate(s)
    print(w,'no going back');start(hard=True)
    g.keyboard.type('hello');[g.keyboard.press('Backspace') for _ in range(2)];ck('two letters',val()=='hel~~lo~~',val())
    g.keyboard.type('p me');ck('and on',val()=='hel~~lo~~p me',val())
    for _ in range(3):g.keyboard.press('Backspace')
    ck('over a space, and joined to the part before',val()=='he~~lp me~~' or val()=='hel~~lo~~~~p me~~' or val()=='hel~~lop me~~',val())
    for _ in range(20):g.keyboard.press('Backspace')
    ck('stops at the start',val()=='~~hellop me~~',val())
    g.keyboard.press('Enter');g.keyboard.press('Backspace');ck('a new line stays',val()=='~~hellop me~~\n',val())
    g.keyboard.type('one two');g.keyboard.press('Control+Backspace');ck('a whole word',val().endswith('\none ~~two~~'),val())
    g.keyboard.press('Control+z');ck('undo takes nothing',val().endswith('\none ~~two~~'),val())
    g.keyboard.press('Enter');g.keyboard.insert_text('سڵاو');g.keyboard.press('Backspace');ck('Kurdish',val().endswith('\nسڵا~~و~~'),val())
    g.keyboard.press('Enter');g.keyboard.type('a (');g.keyboard.press('Backspace');ck('brackets',val().endswith('\na ~~(~~)'),val())
    g.keyboard.press('Control+End');g.keyboard.press('Enter');g.keyboard.type('first\nsecond');J("(()=>{const z=document.querySelector('#zt'),v=z.value;z.setSelectionRange(v.length-9,v.length-3)})()");g.keyboard.type('X');ck('typing over selected lines',val().endswith('\nfi~~rst~~\n~~sec~~Xond') or val().endswith('\nfir~~st~~\n~~sec~~Xond'),val())
    J("document.querySelector('#zt').select()");g.keyboard.press('Delete');ck('deleting everything keeps every word',all(x in val().replace('~~','') for x in('hellop me','one two','سڵاو','first','Xond')) and '~~~~' not in val(),val())
    ck('the lines are drawn',J("document.querySelectorAll('#zm s').length")>3)
    t=val();g.wait_for_timeout(900);ck('saved as shown',t in J(DB),J(DB))
    g.click('#zen [data-z=done]') if J("!document.querySelector('#zen').classList.contains('busy')") else J("document.querySelector('#zen [data-z=done]').click()");g.wait_for_timeout(500)
    print('switched off');start();g.keyboard.type('hello');g.keyboard.press('Backspace');ck('Backspace deletes',val()=='hell',val());ck('no ribbon button',not g.is_visible('#zrb'))

    print('ribbon and sentence');start(fade=True,sent=True)
    INKS=lambda:[float(x) for x in J("[...document.querySelectorAll('#zm .zi')].map(e=>getComputedStyle(e).getPropertyValue('--a')||'1')")]
    V=lambda n:J(f"getComputedStyle(document.querySelector('#zen')).getPropertyValue('{n}')")
    g.keyboard.insert_text('First one. ');g.keyboard.insert_text('Some words here and there. '*50);g.keyboard.insert_text('Now the last');g.wait_for_timeout(800)
    ck('ink is paler',J("+localStorage.getItem('leaves-ribbon')")>1300 and min(INKS())<.55 and max(INKS())<=1,INKS());ck('low ribbon is marked',J("document.querySelector('#zrb').classList.contains('low')"))
    ck('one sentence is lit','sent' in cls().split(),cls());ck('and only that one',''.join(J("[...document.querySelectorAll('#zm .zi:not(.un)')].map(e=>e.textContent)")).strip().startswith('Now the last'),J("[...document.querySelectorAll('#zm .zi:not(.un)')].map(e=>e.textContent)"));ck('every word is still there',J("document.querySelector('#zm').textContent.replace('\u200b','')===document.querySelector('#zt').value"))
    J("document.querySelector('#zrb').click()");g.wait_for_timeout(300);ck('fresh ribbon',J("localStorage.getItem('leaves-ribbon')")=='0' and J("document.activeElement.id")=='zt')
    g.keyboard.type(' fresh');g.wait_for_timeout(200);ck('the next letters are dark',INKS()[-1]>.98,INKS());[g.keyboard.press('Backspace') for _ in range(6)];g.keyboard.type(' word.');ck('the note is only the words',val().endswith('Now the last word.') and '~' not in val())
    J("document.querySelector('#zx').click()");g.wait_for_timeout(200);g.click('[data-p6=sent]');J("document.querySelector('#zx').click()");g.wait_for_timeout(400);ck('switched off again','sent' not in cls().split(),cls());ck('remembered',J("JSON.parse(localStorage.getItem('leaves-lamp')).sent")==False)
    J("document.querySelector('#zen [data-z=done]').click()");g.wait_for_timeout(500)

    print('replay');start(hard=True,fade=True);T='A line. And ~~not~~ more, '+'وشە '+'\nEnd 🌿 of it.';g.keyboard.insert_text(T);g.wait_for_timeout(700)
    J("document.querySelector('#zx').click()");g.wait_for_timeout(200);g.click('[data-p3=replay]');g.wait_for_timeout(1500);a=val();ck('starts from nothing',0<len(a)<len(T) and T.startswith(a[:6]),a);ck('page is locked',J("document.querySelector('#zt').readOnly&&document.querySelector('#zn').readOnly"))
    g.keyboard.type('zzz');g.keyboard.press('Backspace');J("document.querySelector('#zt').dispatchEvent(new Event('input',{bubbles:true}))");g.wait_for_timeout(900);ck('typing changes nothing',T in J(DB),J(DB))
    g.keyboard.press(' ');a=val();g.wait_for_timeout(500);ck('pause',a==val());g.keyboard.press(' ')
    J("(()=>{window.seen=[];const z=document.querySelector('#zt'),i=setInterval(()=>{seen.push(z.value)},8);setTimeout(()=>clearInterval(i),20000)})()");[g.click('[data-zp=slow]') for _ in range(3)];ck('slower, down to a quarter',g.inner_text('[data-zp=rate]')=='0.25×' and g.is_disabled('[data-zp=slow]'));a=len(val());g.wait_for_timeout(1500);n=len(val())-a;ck('and it is slow',0<=n<9,n);[g.click('[data-zp=fast]') for _ in range(5)];ck('buttons fit on the screen',J("[...document.querySelectorAll('#zpl button')].every(x=>{const r=x.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.height<60})"))
    for _ in range(150):
      g.wait_for_timeout(100)
      if g.inner_text('[data-zp=pause]')=='Again':break
    seen=J('seen');ck('ends on the whole note',val()==T,val());ck('crossed out along the way',any(s.endswith('And not') for s in seen) or any('~~t~~' in s or '~~ot~~' in s for s in seen),len(seen))
    g.wait_for_timeout(5200);ck('the end: whole page, with its date','fin' in cls().split() and J("+getComputedStyle(document.querySelector('#zdt')).opacity")>.6 and str(__import__('datetime').date.today().year) in g.inner_text('#zdt'),cls())
    r=J("()=>{const r=s=>document.querySelector(s).getBoundingClientRect();return [r('#zdt').top,r('#zn').top,r('#zt').bottom,r('#zpl').top]}");ck('all of it is in sight',0<r[0]<r[2]<r[3],r)
    for k in('Rain','Fireplace','No background sound'):g.click('#zps');ck('sound: '+k,g.inner_text('#zps')==k)
    g.click('[data-zp=pause]');g.wait_for_timeout(1500);ck('light is back to normal','fin' not in cls().split() and 'up' not in cls().split(),cls());ck('again',len(val())<len(T));g.keyboard.press('Escape');g.wait_for_timeout(300)
    ck('nothing of the show is left',not g.is_visible('#zps') and 'play' not in cls().split());ck('back to writing',val()==T and not J("document.querySelector('#zt').readOnly") and J("document.querySelector('#zen').open"),val());g.keyboard.type('!');ck('and it goes on',val()==T+'!')
    J("document.querySelector('#zen [data-z=done]').click()");g.wait_for_timeout(700)
    g.click(f"#v >> text=End");g.wait_for_timeout(500);ck('crossed out in the note too',g.locator('#ep s').inner_text()=='not');g.click('#mo8b');g.click('[data-a=replay]');g.wait_for_timeout(1600);ck('the speed is remembered',g.inner_text('[data-zp=rate]')=='5×');ck('from an open note',J("document.querySelector('#zen').classList.contains('play')") and len(val())<len(T))
    J("document.querySelector('#zen').close()");g.wait_for_timeout(700);ck('closed halfway: the note is whole',T+'!' in J(DB) and g.input_value('#ex')==T+'!',J(DB))
    print('a long one');start(amb='rain');J("localStorage.setItem('leaves-rate','12')");L=('The rain came early. Extraordinary weather, she said, and ~~closed~~ opened the window!\n\n'*60).strip();g.keyboard.insert_text(L);g.wait_for_timeout(700);J("document.querySelector('#zx').click()");g.wait_for_timeout(200);t0=J('performance.now()');g.click('[data-p3=replay]');g.wait_for_timeout(2500);ck('starts quickly',J('performance.now()')-t0<4500 and len(val())>20,len(val()))
    g.click('[data-zp=end]');g.wait_for_timeout(1500);ck('Skip goes to the end',val()==L and J("document.querySelector('#zn').getBoundingClientRect().top")<200 and J("document.querySelector('#zt').getBoundingClientRect().top")>30);g.click('[data-zp=stop]');g.wait_for_timeout(400);ck('and back',val()==L and J("document.querySelector('#zen').open"));J("localStorage.removeItem('leaves-rate')")
    J("document.querySelector('#zen [data-z=done]').click()");g.wait_for_timeout(700);ck('unchanged',L in J(DB))
    c.close()
print(er,'FAILS',bad)
