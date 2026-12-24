import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
er=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400]);bad+=not c
B='''See https://example.com/a_b_c*d*e?x=1&y=2. And (https://en.wikipedia.org/wiki/Sea_(poem)) or [the *best* page](https://example.org/x).
"https://quote.example/" ends. [bad](javascript:alert(1)) http://"onmouseover="x **bold** [[Other]] #tag
- [ ] buy https://shop.example
'''+'https://example.com/'+'long'*90
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for w in(375,1366):
    c=b.new_context(viewport={'width':w,'height':760},service_workers='block');g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://localhost:8821/');g.wait_for_timeout(700)
    g.evaluate("document.querySelector('[data-a=write]').click()");g.wait_for_timeout(300);g.click('[data-w=new]');g.fill('#et','Links');g.fill('#ex',B);g.wait_for_timeout(400);g.evaluate("document.querySelector('#ed').close()");g.wait_for_timeout(400);g.evaluate("document.querySelector('#v .card').click()");g.wait_for_timeout(500)
    A=g.eval_on_selector_all('#ep a','a=>a.map(x=>[x.getAttribute("href"),x.textContent,x.rel,x.target])');h=[x[0] for x in A]
    ck('addresses found',h==['https://example.com/a_b_c*d*e?x=1&y=2','https://en.wikipedia.org/wiki/Sea_(poem)','https://example.org/x','https://quote.example/','https://shop.example','https://example.com/'+'long'*90],h)
    ck('open safely in a new tab',all('noopener' in x[2] and x[3]=='_blank' for x in A));ck('nothing dangerous',g.locator('#ep [onmouseover],#ep a[href^=javascript]').count()==0);ck('the rest still works',g.locator('#ep strong').count()==1 and g.locator('#ep .lk').count()==1 and g.locator('#ep .hs').count()==1,g.inner_html('#ep'))
    ck('nothing sticks out',g.evaluate("[...document.querySelectorAll('#ep *,#v .card .md *')].every(x=>x.getBoundingClientRect().right<=x.closest('#ep,.card').getBoundingClientRect().right+1)"))
    c.route('https://**',lambda r:r.fulfill(body='x'))
    with c.expect_page() as q:g.click('#ep a >> nth=0')
    q.value.close();ck('pressing it does not start editing',g.is_hidden('#ex'));g.click('#ep strong');g.wait_for_timeout(200);ck('pressing text does',g.is_visible('#ex') and g.input_value('#ex')==B);c.close()
  # The browser must not take the search box for a user name
  g=b.new_page();g.goto('http://localhost:8821/');g.wait_for_timeout(700);g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(300);g.click('[data-y=alon]');g.wait_for_timeout(200)
  ck('no password field outside a form of its own',g.evaluate("[...document.querySelectorAll('input[type=password]')].every(x=>x.form&&x.form!==document.querySelector('#q').form)"));ck('codes are still hidden',g.evaluate("['alc','as1','as2'].every(i=>getComputedStyle(document.getElementById(i)).webkitTextSecurity==='disc')"))
print(er,'FAILS',bad)
