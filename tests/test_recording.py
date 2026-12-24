import os;CHROME=os.environ.get('CHROME') or None
from playwright.sync_api import sync_playwright
er=[];bad=0
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:300],flush=True);bad+=not c
# Stands in for the screen lock and the microphone, so the test can lock the phone or cut the sound
INIT="""window.WL={on:0,asked:0};
Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{WL.asked++;if(WL.no)throw new Error('no');WL.on++;const w={released:false,release:async()=>{if(!w.released){w.released=true;WL.on--}}};WL.w=w;return w}}});
const gum=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async c=>{const s=await gum(c);window.TR=s.getAudioTracks()[0];return s};
const MR=MediaRecorder;window.MediaRecorder=class extends MR{constructor(...a){super(...a);window.REC=this}};
window.hide=h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});if(h&&WL.w)WL.w.release();document.dispatchEvent(new Event('visibilitychange'))}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME,args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
  def dev(extra=''):
    c=b.new_context(viewport={'width':390,'height':800},service_workers='block',permissions=['microphone']);c.add_init_script(INIT+extra);g=c.new_page();g.on('pageerror',lambda e:er.append((e.name or '')+': '+(e.message or '')+' '+(e.stack or '')[:300]));g.goto('http://localhost:8821/');g.wait_for_timeout(900);return g
  talk=lambda g:(g.evaluate("document.querySelector('[data-a=talk]').click()"),g.wait_for_timeout(1500))
  said=lambda g:'' if g.evaluate("document.querySelector('#toast').hidden") else g.inner_text('#toast')
  W=lambda g:g.inner_text('#rw') if g.is_visible('#rw') else ''
  def stop(g):g.click('#rs');g.wait_for_timeout(1300);t=said(g);g.evaluate("document.querySelector('#vs').open&&document.querySelector('[data-vs=no]').click()");g.wait_for_timeout(300);return t
  g=dev()
  talk(g);ck('screen kept on',g.evaluate("WL.on")==1);ck('no warning',W(g)=='',W(g));t=stop(g);ck('screen let go',g.evaluate("WL.on")==0);ck('nothing to report','missing' not in t and 'early' not in t,t)
  talk(g);g.click('#rx');g.wait_for_timeout(500);ck('let go after Cancel too',g.evaluate("WL.on")==0)
  # Away, but the phone kept listening
  talk(g);g.evaluate("hide(true)");g.wait_for_timeout(6000);g.evaluate("hide(false)");g.wait_for_timeout(2000);ck('kept listening: no warning',W(g)=='',W(g));ck('screen kept on again after coming back',g.evaluate("WL.on")==1);t=stop(g);ck('and nothing to report','missing' not in t,t)
  # Away, and nothing was recorded
  talk(g);g.evaluate("REC.pause();hide(true)");g.wait_for_timeout(7000);g.evaluate("REC.resume();hide(false)");g.wait_for_timeout(2000);ck('gap noticed','may be missing' in W(g),W(g));g.screenshot(path=os.environ.get('SHOT','r1.png'));ck('and said again after saving','may be missing' in stop(g))
  # Stopped right after coming back
  talk(g);g.evaluate("REC.pause();hide(true)");g.wait_for_timeout(7000);g.evaluate("REC.resume();hide(false)");ck('noticed when stopped at once','may be missing' in stop(g))
  # Silenced by a call
  talk(g);g.evaluate("TR.dispatchEvent(new Event('mute'))");g.wait_for_timeout(3000);g.evaluate("TR.dispatchEvent(new Event('unmute'))");ck('silenced microphone noticed','About 3 seconds' in W(g),W(g));stop(g)
  talk(g);ck('next recording starts clean',W(g)=='',W(g))
  # Stopped by the phone while locked
  g.evaluate("hide(true);TR.onended()");g.wait_for_timeout(6500);ck('waits while nobody looks','early' not in said(g));g.evaluate("hide(false)");g.wait_for_timeout(900);ck('tells you when you are back','stopped this recording early' in said(g),said(g));ck('screen let go',g.evaluate("WL.on")==0)
  h=dev(";WL.no=1;");talk(h);ck('screen lock refused: says to keep it on','Keep it on' in W(h),W(h));stop(h)
print(er[:3],'FAILS',bad+len(er))
