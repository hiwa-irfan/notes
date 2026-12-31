import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CHROME=os.environ.get('CHROME') or None
import random,sys,re,json,time
from playwright.sync_api import sync_playwright
from fake_drive import *
HOOK=";window.T={get N(){return N},add,save,saveNow,sync,SY,due,DEL,MEMO,take:0,toText,fromText,sig,draw,open,get cur(){return cur},rm(id){N=N.filter(n=>n.id!==id);save();draw()}};}"
SRC=open(ROOT+'/app.js').read().rstrip();assert SRC.endswith('}');SRC=SRC[:-1]+HOOK
class Chaos(Drive):
  pages=None
  p=0
  ev=None
  def handle(s,route):
    if route.request.method in('POST','PATCH'):
      m=re.search(r'files/(\w+)',route.request.url) or re.search(r'"id":"(\w+)"',(route.request.post_data_buffer or b'').decode('latin1'));s.ev.append((route.request.method,m and m[1],s.pages.get(route.request.frame.page) if s.pages else '',time.time()%1000))
    if route.request.method=='OPTIONS' or not s.p or s.r.random()>s.p:return super().handle(route)
    k=s.r.choice(['before','after','500','429','401','slow'])
    H={'Access-Control-Allow-Origin':'*'}
    if k=='before':return route.abort()
    if k in('500','429'):return route.fulfill(status=int(k),body='{}',headers=H)
    if k=='401':return route.fulfill(status=401,body='{}',headers=H)
    if k=='slow':time.sleep(.05);return super().handle(route)
    class W:
      request=route.request
      def fulfill(self,**k):route.abort()
      def abort(self):route.abort()
    return super().handle(W())
def run(seed,b,steps=70):
  R=random.Random(seed);D=Chaos();D.ev=[];D.r=random.Random(seed+1);D.need=False;fold=D.put('Notes',mime=F);sub=D.put('Sub',mime=F,parent=fold);er=[];tok={};gone=set();n=[0]
  def T(root=None):
    n[0]+=1;t=f'tk{seed}x{n[0]}z';tok[t]=root or t;return t
  def rootof(txt):
    m=re.findall(r'tk\d+x\d+z',txt);return tok.get(m[0]) if m else None
  devs=[]
  for i in range(2):
    c=b.new_context(service_workers='block');D.wire(c);c.route('**/app.js',lambda r:r.fulfill(body=SRC,content_type='text/javascript'));g=c.new_page();g.on('pageerror',lambda e:er.append(e.stack[:500]));g.goto('http://localhost:8821/');g.wait_for_function('window.T')
    g.evaluate("""async f=>{const o=indexedDB.open('leaves',1);const d=await new Promise(r=>o.onsuccess=()=>r(o.result));const t=d.transaction('kv','readwrite').objectStore('kv');t.put({id:f,name:'Notes'},'folder');t.put({rt:'rt',email:'me@example.com'},'auth');await new Promise(r=>t.transaction.oncomplete=r);d.close()}""",fold);g.reload();g.wait_for_function('window.T');devs.append([c,g,True])
  D.pages={devs[i][1]:i for i in(0,1)};D.p=.12;hist=[]
  for st in range(steps):
    d=R.choice(devs);c,g,on=d;op=R.choices(['add','edit','title','tag','del','net','reload','sync','Dedit','Dren','Ddel','Dnew','Dmove','wait'],[10,18,5,4,3,5,4,14,12,4,2,5,2,6])[0];hist.append(op)
    try:
      if op=='add':g.evaluate("t=>{T.add({t:Math.random()<.5?'Note '+t:'',b:'hello '+t});T.draw()}",T())
      elif op in('edit','title','tag','del'):
        ids=g.evaluate("T.N.map(n=>[n.id,n.b])")
        if not ids:continue
        id,bod=R.choice(ids);ro=rootof(bod)
        if op=='edit':g.evaluate("([i,t])=>{const n=T.N.find(n=>n.id===i);n.b+='\\nmore '+t;n.at=Date.now();T.save()}",[id,T(ro)])
        elif op=='title':g.evaluate("([i,t])=>{const n=T.N.find(n=>n.id===i);n.t=t;n.at=Date.now();T.save()}",[id,R.choice(['Same','Shared name','A/B: c?','عنوان','']) ])
        elif op=='tag':g.evaluate("([i,t])=>{const n=T.N.find(n=>n.id===i);n.g.includes(t)||n.g.push(t);T.save()}",[id,R.choice(['a','b'])])
        else:gone.add(ro);D.ev.append(('dev del',g.evaluate("i=>{const n=T.N.find(n=>n.id===i);const f=n.f||n.nf;T.rm(i);return f}",id),devs.index(d)))
      elif op=='net':d[2]=not on;c.set_offline(not d[2])
      elif op=='reload':
        if d[2]:g.reload();g.wait_for_function('window.T')
      elif op=='sync':g.evaluate("()=>{T.sync()}")
      elif op=='wait':g.wait_for_timeout(R.choice([300,900,2600]))
      else:
        fs=[f for f in D.f.values() if f['name'].endswith('.md') and not f['trashed']]
        if op=='Dnew':D.put(f'From drive {st}.md','drive '+T(),parent=R.choice([fold,sub]))
        elif fs:
          f=R.choice(fs);s=f['data'].decode()
          if op=='Dedit':D.edit(f['id'],s.rstrip()+'\nthere '+T(rootof(s))+'\n')
          elif op=='Dren':D.edit(f['id'],name=f'Renamed {st}.md')
          elif op=='Dmove':f['parents']=[sub]
          else:gone.add(rootof(s));f['trashed']=True;D.ev.append(('drive trash',f['id']))
    except Exception as e:hist.append(repr(e)[:200]);er.append(repr(e)[:300])
  D.p=0
  for d in devs:d[0].set_offline(False)
  for k in range(9):
    for c,g,_ in devs:g.evaluate("T.saveNow().then(()=>T.sync())");g.wait_for_timeout(500)
    if k>3 and all(g.evaluate("T.DEL.size===0&&!T.SY.run&&!T.SY.err&&!T.N.some(T.due)") for c,g,_ in devs):
      A=[g.evaluate("T.N.map(n=>[n.f,n.t,n.b,[...n.g].sort().join()]).sort((a,b)=>a[0]<b[0]?-1:1)") for c,g,_ in devs]
      if A[0]==A[1]:break
    devs[0][1].wait_for_timeout(1300)
  A=[g.evaluate("T.N.map(n=>[n.f,n.t,n.b,[...n.g].sort().join()]).sort((a,b)=>a[0]<b[0]?-1:1)") for c,g,_ in devs]
  live=[f for f in D.f.values() if f['name'].endswith('.md') and not f['trashed']];txt='\n'.join(f['data'].decode() for f in live);bad=[]
  if A[0]!=A[1]:bad.append(('devices differ',[x for x in A[0] if x not in A[1]][:3],[x for x in A[1] if x not in A[0]][:3]))
  if sorted(x[0] or '' for x in A[0])!=sorted(f['id'] for f in live):bad.append(('files differ',len(A[0]),len(live)))
  lost=[t for t,r in tok.items() if t not in txt and r not in gone]
  if lost:bad.append(('LOST WORDS',lost,[ (tok[t]) for t in lost],list(enumerate(hist))))
  seen={}
  for f in live:
    bd=f['data'].decode().split('---\n')[-1].strip()
    if bd in seen:bad.append(('doubled',seen[bd],(f['name'],f['id']),bd[:80],[x for x in D.ev if x[1] in(f['id'],seen[bd][1])]))
    seen[bd]=(f['name'],f['id'])
  for c,g,_ in devs:
    st=g.evaluate("[T.SY.err,T.SY.msg,T.SY.bad,T.N.filter(T.due).length,T.DEL.size]")
    if st[0] or st[3] or st[4]:bad.append(('not settled',st))
    c.close()
  if len(D.named('Media'))>1 or len(D.named('Leaves settings.json'))>1:bad.append('double system files')
  print('seed',seed,'notes',len(A[0]),'words',len(tok),'copies',sum('other version' in f['name'] for f in live),'OK' if not bad and not er else 'BAD',bad,er[:2],flush=True)
  return not bad and not er
if __name__=='__main__':
  a,z=int(sys.argv[1]),int(sys.argv[2]);ok=0
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME)
    for s in range(a,z):ok+=run(s,b)
  print('passed',ok,'of',z-a)
