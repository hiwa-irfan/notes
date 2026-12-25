import os,json,time,re,asyncio;CHROME=os.environ.get('CHROME') or None
from playwright.async_api import async_playwright
from fake_drive import *
# Drive that answers after a while, says "too fast" now and then, refuses one note, and has another changed at the same moment
er=[];bad=0;st=dict(on=0,now=0,top=0,k=0)
def ck(n,c,x=''):
  global bad;print(('ok   ' if c else 'FAIL ')+n,'' if c else str(x)[:400],flush=True);bad+=not c
D=Drive();D.need=False;fold=D.put('Notes app',mime=F);K=150
ids=[D.put(f'Note {i}.md',f'---\ntags: [old]\ncreated: 2024-03-04T10:15:00Z\n---\n\nbody {i}',parent=fold,m='2024-03-05T10:15:00.000Z') for i in range(K)]
body=lambda i:D.f[ids[i]]['data'].decode()
open('plan.json','w').write(json.dumps({'leaves':'tags','notes':[[x,['old'],['new']] for x in ids]}))
class R:
  def __init__(s,r):s.request=r.request;s.out=None
  def fulfill(s,**k):s.out=k
  def abort(s,*a):s.out='abort'
async def h(route):
  u=route.request.url;m=route.request.method;w='uploadType=multipart' in u and m=='PATCH'
  if st['on']:
    st['now']+=1;st['top']=max(st['top'],st['now']);await asyncio.sleep(.08);st['now']-=1
    if w:
      st['k']+=1
      if st['k']%25==0:return await route.fulfill(status=403,headers={'Access-Control-Allow-Origin':'*'},body='{"reason":"userRateLimitExceeded"}')
      if f'files/{ids[7]}?' in u:return await route.fulfill(status=403,headers={'Access-Control-Allow-Origin':'*'},body='{"reason":"nope"}')
      if f'files/{ids[9]}?' in u and not st.get('hit'):st['hit']=1;D.edit(ids[9],body(9).replace('body 9','from the other device'))
  r=R(route);D.handle(r)
  await (route.abort() if r.out=='abort' or r.out is None else route.fulfill(**r.out))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CHROME);c=await b.new_context(viewport={'width':390,'height':800},service_workers='block')
    class W:
      def route(s,pat,f):s.l=getattr(s,'l',[])+[(pat,f)]
      def __getattr__(s,k):raise AttributeError(k)
    w=W();D.wire(w)
    def mk(f):
      async def g2(route):
        if urlparse(route.request.url).netloc.endswith('googleapis.com'):return await h(route)
        r=R(route);f(r);await (route.fulfill(**r.out) if isinstance(r.out,dict) else route.abort())
      return g2
    for pat,f in w.l:await c.route(pat,mk(f))
    g=await c.new_page();g.set_default_timeout(8000);g.on('pageerror',lambda e:er.append(e.stack[:300]));Z=g.wait_for_timeout;dr="document.querySelector('[data-a=drive]').click()"
    await g.goto('http://localhost:8821/');await Z(500);await g.evaluate(dr);await Z(300);await g.click('[data-y=in]');await Z(1200);await g.click('[data-fo]');await Z(300);await g.click('[data-y=use]');await Z(5000)
    await g.set_input_files('#yin','plan.json');await Z(400);st['on']=1;await g.click('#cfb');t0=time.time();S=[]
    while time.time()-t0<60 and sum('[new]' in body(i) for i in range(K))<K-1:
      await Z(200);m=re.search(r'Sending (\d+) of (\d+)',await g.inner_text('.sys'))
      if m:S.append((int(m[1]),int(m[2])))
    t=time.time()-t0;ck(f'all are sent, except the refused one ({t:.0f} s)',{i for i in range(K) if '[new]' not in body(i)}=={7},[i for i in range(K) if '[new]' not in body(i)]);ck('several at once',4<=st['top']<=7,st['top']);ck('count only goes up, total stays',all(a[0]<=b[0] for a,b in zip(S,S[1:])) and max(x[1] for x in S)<=K+1 and S[0][1]==K,(S[:3],{x[1] for x in S}))
    await Z(4000);ck('says one was refused',"1 couldn't sync" in await g.inner_text('.sys'),await g.inner_text('.sys'))
    al=' '.join(f['data'].decode() for f in D.f.values() if f['name'].endswith('.md') and not f['trashed']);ck("the other device's words are kept",'from the other device' in al);ck('mine too','body 9' in al);print('     note 9:',body(9)[-40:].replace(chr(10),' '),[f['name'] for f in D.f.values() if 'body 9' in f['data'].decode('utf8','ignore') and 'Note 9.' not in f['name']][:3]);ck('names stay',all(D.f[x]['name']==f'Note {i}.md' for i,x in enumerate(ids)));await b.close()
asyncio.run(main());print(er[:3],'FAILS',bad+len(er))
