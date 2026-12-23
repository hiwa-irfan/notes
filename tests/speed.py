import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
import sample_notes as mk,time
mk.make('big.zip',2000)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME);c=b.new_context(viewport={'width':1366,'height':800},service_workers='block',accept_downloads=True);g=c.new_page();e=[];g.on('pageerror',lambda x:e.append(x.stack[:300]));g.set_default_timeout(60000);g.goto('http://localhost:8821/');g.wait_for_timeout(500);g.evaluate("document.querySelector('[data-a=drive]').click()");g.wait_for_timeout(200);g.set_input_files('#yin','big.zip');g.wait_for_selector('#toast:not([hidden])');g.wait_for_timeout(1500);g.click('[data-y=x]');g.wait_for_timeout(600)
  g.locator('.card').first.click(modifiers=['Control']);t=time.time();g.click('[data-sb=all]');print('all',g.inner_text('#sbar strong'),round(time.time()-t,2))
  g.click('[data-sb=out]');g.click('[data-xo=br]');t=time.time()
  with g.expect_download() as d:g.click('[data-x=word]')
  print('word',round(time.time()-t,2));d.value.save_as('big.docx');g.click('#xp [data-x=x]');t=time.time();g.click('[data-sb=del]');g.wait_for_selector('.hero,.none');print('delete',round(time.time()-t,2));g.wait_for_timeout(1500);g.reload();g.wait_for_timeout(1500);print('after reload',g.inner_text('nav [data-a=trash] span'));print(e)
