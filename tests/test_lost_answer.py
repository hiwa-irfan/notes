import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
from fake_drive import *
# A new note reaches Drive but the answer is lost, and another app edits the file before Leaves tries again
bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
class Lost(Drive):
  other=False
  def handle(s,route):
    was=s.drop;super().handle(route)
    if was and not s.drop and s.other:
      f=[f for f in s.f.values() if f['name'].endswith('.md')][-1];s.edit(f['id'],f['data'].decode().rstrip()+'\nfrom elsewhere\n')
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME)
  for other in(False,True):
    D=Lost();D.need=False;D.other=other;D.put('Notes app',mime=F);c=b.new_context(viewport={'width':390,'height':800},service_workers='block');D.wire(c);g=c.new_page();g.set_default_timeout(8000);er=[];g.on('pageerror',lambda e:er.append(e.stack[:300]));W=g.wait_for_timeout
    g.goto('http://localhost:8821/');W(500);g.evaluate("document.querySelector('[data-a=drive]').click()");W(300);g.click('[data-y=in]');W(1200);g.click('[data-fo]');W(300);g.click('[data-y=use]');W(2500)
    D.drop=1;open('a.md','w').write('my own words');g.set_input_files('#yin','a.md');W(9000)
    L=[f['data'].decode() for f in D.f.values() if f['name'].endswith('.md') and not f['trashed']];al='\n'.join(L)
    ck(f'other edit {other}: the answer really was lost',D.drop==0);ck(f'other edit {other}: my words are in Drive once',al.count('my own words')==1,L)
    if other:ck('the other edit is kept','from elsewhere' in al,L)
    ck('one file, all in Drive',len(L)==1 and 'In Drive' in g.inner_text('.sys'),(len(L),g.inner_text('.sys')));bad+=len(er);print(er);c.close()
print('FAILS',bad)
