# Whisper on the device. Needs a real model: MODEL=/path/ggml-tiny-q5_1.bin and SPEECH=/path/spoken.wav SAID='words in it'
import os,sys;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
MODEL=os.environ.get('MODEL');SPEECH=os.environ.get('SPEECH');SAID=os.environ.get('SAID','').lower()
U='http://localhost:8821/';er=[];bad=0;out=[]
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
open('wrong.bin','wb').write(b'GGUF'+b'x'*2000000)
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME,args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']+([f'--use-file-for-fake-audio-capture={SPEECH}'] if SPEECH else []))
  for w,h,sw in((390,800,'allow'),(1366,860,'block')):
    c=b.new_context(viewport={'width':w,'height':h},service_workers=sw,permissions=['microphone']);g=c.new_page();g.set_default_timeout(8000);g.on('pageerror',lambda e:er.append(e.stack[:300]));c.on('request',lambda r:out.append(r.url) if not r.url.startswith((U,'blob:','data:')) else 0)
    g.goto(U);g.wait_for_timeout(2500);g.reload();g.wait_for_timeout(1500);ck(f'{sw}: several cores only with the service worker',g.evaluate('crossOriginIsolated')==(sw=='allow'))
    op=lambda:(g.evaluate("document.querySelector('#sy').open||document.querySelector('[data-a=drive]').click()"),g.wait_for_timeout(400))
    def pick(f):
      op()
      with g.expect_file_chooser() as fc:g.click('[data-y=wpick]')
      fc.value.set_files(f)
    pick('wrong.bin');g.wait_for_timeout(500);ck('a wrong file is refused',"isn't a Whisper model" in g.text_content('#toast') and g.locator('[data-y=wdel]').count()==0,g.text_content('#toast'))
    if not MODEL:c.close();print('No MODEL given, so the rest is left out');continue
    pick(MODEL);g.wait_for_selector('[data-y=wdel]',timeout=90000);ck('the model is taken','Tiny' in g.inner_text('#syb'));g.locator('[data-y=wdel]').scroll_into_view_if_needed();g.screenshot(path=f'w1_{w}.png');g.click('[data-y=x]')
    ck('sound only from now on',g.evaluate("localStorage.getItem('leaves-hear')")=='off')
    if sw=='allow':c.set_offline(True)
    g.evaluate("document.querySelector('[data-a=talk]').click()");g.wait_for_timeout(8000);g.click('#rs');[g.wait_for_timeout(500) for _ in range(180) if len(g.text_content('#vx'))<4];t=g.text_content('#vx');ck('written out'+(' offline' if sw=='allow' else ''),any(x in t.lower() for x in SAID.split('|')),t);print('     ',t);g.screenshot(path=f'w2_{w}.png');g.click('[data-vs=ok]')
    c.set_offline(False);g.wait_for_timeout(800);g.reload();g.wait_for_timeout(1500);g.locator('.card footer').first.click();g.wait_for_timeout(500);g.click('[data-a=again]');g.wait_for_timeout(250);ck('says what it does','on this device' in g.inner_text('#em'),g.inner_text('#em'));g.wait_for_selector('[data-a=again]',timeout=90000);ck('works after a restart',True);g.evaluate("document.querySelector('#ed').close()")
    # Asked twice without an end: it gives up instead of trying for ever
    g.evaluate("""new Promise(r=>{const o=indexedDB.open('leaves');o.onsuccess=()=>{const d=o.result,t=d.transaction(['kv','notes'],'readwrite');t.objectStore('notes').getAll().onsuccess=e=>t.objectStore('kv').put([{id:e.target.result.find(n=>n.audio).id,draft:'',tries:2}],'trq');t.oncomplete=()=>{d.close();r()}}})""");g.reload();g.wait_for_timeout(5000);ck('gives up after two crashes','smaller model' in g.text_content('#toast'),g.text_content('#toast'))
    op();g.click('[data-y=wdel]');g.wait_for_timeout(600);ck('model removed',g.locator('[data-y=wdel]').count()==0);c.close()
ck('nothing left the device',not out,out[:4]);print(er[:3],'FAILS',bad+len(er))
