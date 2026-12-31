import os;CHROME=os.environ.get('CHROME') or None;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
# The app is closed at every possible moment around deleting and restoring: a note is always in the notes or in Trash, never in both and never nowhere
bad=0;er=[]
SRC=open(ROOT+'/app.js').read().rstrip();SRC=SRC[:-1]+";window.T={get N(){return N},get BIN(){return BIN},add,saveNow,toBin,fromBin};}"
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=CHROME);c=b.new_context(service_workers='block');c.route('**/app.js',lambda r:r.fulfill(body=SRC,content_type='text/javascript'));g=c.new_page();g.on('pageerror',lambda e:er.append(e.stack[:300]));g.goto('http://localhost:8821/');g.wait_for_function('window.T');g.wait_for_timeout(300)
  n=0;W=[]
  def look(where):
    global bad
    g.reload();g.wait_for_function('window.T');g.wait_for_timeout(60)
    a,t=g.evaluate("[T.N.map(n=>n.b),T.BIN.map(n=>n.b)]")
    for w in W:
      k=(a.count(w),t.count(w))
      if sum(k)!=1:bad+=1;print('FAIL',where,w,'notes and Trash:',k,flush=True)
  for saved in(0,1):
    for w in(0,1,2,3,4,6,8,10,13,16,20,25,30,40,60,100,200,300):
      n+=1;t=f'word{n}w';W.append(t);old=W[max(0,n-5)]
      g.evaluate("([t,s,w,o])=>new Promise(async r=>{T.add({t:'',b:t,g:[],img:null,audio:null});if(s)await T.saveNow();T.toBin(T.N.filter(x=>x.b===t));T.fromBin(T.BIN.filter(x=>x.b===o));w?setTimeout(r,w):r()})",[t,saved,w,old]);look(f'closed after {w} ms, saved before: {saved},')
      if n%3==0:look('and straight away again,')
  # Typed, deleted, and closed before the emergency copy of the typed words was cleared
  for after,where in((-5,'Trash'),(5000,'notes')):
    n+=1;t=f'word{n}w';W.append(t);g.evaluate("([t,d])=>(async()=>{T.add({t:'',b:t,g:[],img:null,audio:null});await T.saveNow();const x=T.N.find(x=>x.b===t);await T.toBin([x]);await T.saveNow();localStorage['leaves-jot']=JSON.stringify([{id:x.id,t:'',b:t,g:[],at:x.bin+d,made:x.made}])})()",[t,after]);look('with an emergency copy,')
    r='Trash' if g.evaluate("t=>T.BIN.some(n=>n.b===t)",t) else 'notes'
    if r!=where:bad+=1;print('FAIL an emergency copy from',after,'ms after deleting: in',r)
  print('ok   ' if not bad else 'FAIL ',n,'notes, closed around deleting and restoring')
print(er[:2]);bad+=len(er);print('FAILS',bad)
