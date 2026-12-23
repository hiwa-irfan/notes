import json,hashlib,re,datetime,itertools,threading
from urllib.parse import urlparse,parse_qs,unquote
from email.parser import BytesParser
F='application/vnd.google-apps.folder';G='application/vnd.google-apps.document'
class Drive:
  def __init__(s):
    s.f={'root':dict(id='root',name='My Drive',mimeType=F,parents=[],trashed=False,data=b'')};s.c=itertools.count(1);s.log=[];s.secret='s3cret';s.need=True;s.drop=0;s.lag=set();s.t=datetime.datetime.now(datetime.timezone.utc);s.bad=set()
  def now(s):s.t=max(s.t+datetime.timedelta(milliseconds=7),datetime.datetime.now(datetime.timezone.utc));return s.t.strftime('%Y-%m-%dT%H:%M:%S.')+'%03dZ'%(s.t.microsecond//1000)
  def put(s,name,data=b'',mime='text/markdown',parent='root',id=None,**k):
    id=id or 'x%d'%next(s.c);data=data.encode() if isinstance(data,str) else data;s.f[id]=dict(id=id,name=name,mimeType=mime,parents=[parent],trashed=False,data=data,createdTime=k.get('c') or s.now(),modifiedTime=k.get('m') or s.now());return id
  def rev(s,f):f.setdefault('revs',[]).append((str(len(f['revs']) if 'revs' in f else 0),f['data'],f['modifiedTime']))
  def edit(s,id,data=None,**k):
    f=s.f[id]
    if 'revs' not in f:s.rev(f)
    if data is not None:f['data']=data.encode()
    f['modifiedTime']=s.now();f.update(k)
    if data is not None:s.rev(f)
  def meta(s,f):
    o={k:f[k] for k in f if k not in('data','revs','keep')};
    if f['mimeType'] not in(F,G):o['md5Checksum']=hashlib.md5(f['data']).hexdigest();o['size']=str(len(f['data']));o['headRevisionId']=f['revs'][-1][0] if f.get('revs') else '0'
    return o
  def named(s,n):return [f for f in s.f.values() if f['name']==n and not f['trashed']]
  def handle(s,route):
    rq=route.request;u=urlparse(rq.url);q={k:v[0] for k,v in parse_qs(u.query).items()};m=rq.method;H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'}
    def js(o,st=200):route.fulfill(status=st,body=json.dumps(o),headers={**H,'content-type':'application/json'})
    if m=='OPTIONS':return route.fulfill(status=204,headers=H)
    if u.netloc=='oauth2.googleapis.com':
      b={k:v[0] for k,v in parse_qs(rq.post_data or '').items()}
      if 'revoke' in u.path:return js({})
      if s.need and b.get('client_secret')!=s.secret:return js({'error':'invalid_request','error_description':'client_secret is missing.'},400)
      if b['grant_type']=='authorization_code':assert b['code_verifier'];return js({'access_token':'tok','expires_in':3599,'refresh_token':'rt','scope':'https://www.googleapis.com/auth/drive'})
      return js({'access_token':'tok','expires_in':3599})
    if u.path.endswith('/resume'):
      R=s.res;s.log.append(('PUT','resume'));s.f[R['id']]=dict(id=R['id'],name=R['name'],mimeType=R['ct'],parents=R['parents'],trashed=False,data=rq.post_data_buffer,createdTime=s.now(),modifiedTime=s.now());return js(s.meta(s.f[R['id']]))
    p=u.path.replace('/upload','').replace('/drive/v3/','');W=m in('POST','PATCH')
    if rq.headers.get('authorization')!='Bearer tok':return js({'error':'x'},401)
    if W:s.log.append((m,p))
    if p=='about':return js({'user':{'emailAddress':'me@example.com'}})
    if p=='files/generateIds':return js({'ids':['g%d'%next(s.c) for _ in range(20)]})
    if W and q.get('uploadType')=='resumable':
      s.res={**json.loads(rq.post_data)};s.res['ct']=rq.headers.get('x-upload-content-type');return route.fulfill(status=200,headers={**H,'Location':'https://www.googleapis.com/upload/drive/v3/resume','Access-Control-Expose-Headers':'Location'},body='')
    data=None;body={}
    if W:
      raw=rq.post_data_buffer or b'';ct=rq.headers.get('content-type','')
      if 'multipart' in ct:
        bd=ct.split('boundary=')[1].encode();parts=raw.split(b'--'+bd)[1:-1];ps=[x.strip(b'\r\n') if 0 else x[2:-2].split(b'\r\n\r\n',1) for x in parts];body=json.loads(ps[0][1]);data=ps[1][1]
      elif raw:body=json.loads(raw)
    if p=='files' and m=='GET':
      qs=q['q'];ps=re.findall(r"'([^']+)' in parents",qs);nm=re.search(r"name='([^']+)'",qs);fo="mimeType='"+F in qs
      out=[s.meta(f) for f in s.f.values() if not f['trashed'] and set(f['parents'])&set(ps) and(not nm or f['name']==nm[1]) and(not fo or f['mimeType']==F) and f['id'] not in s.lag];return js({'files':out})
    if p=='files' and m=='POST':
      id=body.get('id') or 'x%d'%next(s.c)
      if id in s.f:return js({'error':{'code':409}},409)
      s.f[id]=dict(id=id,name=body['name'],mimeType=body.get('mimeType','application/octet-stream'),parents=body.get('parents',['root']),trashed=False,data=data or b'',createdTime=body.get('createdTime') or s.now(),modifiedTime=body.get('modifiedTime') or s.now())
      if data and 'mimeType' not in body:s.f[id]['mimeType']=re.search(rb'Content-Type: ([^\r]+)',ps[1][0])[1].decode()
      if s.drop:s.drop-=1;return route.abort()
      return js(s.meta(s.f[id]))
    id=p.split('/')[1];f=s.f.get(id)
    if not f:return js({'error':'nf'},404)
    if m=='DELETE':s.log.append(('DELETE',p));del s.f[id];return route.fulfill(status=204,headers=H)
    if '/revisions/' in p and m=='PATCH':f.setdefault('keep',[]).append(p.split('/')[-1]);return js({})
    if p.endswith('/export') and 'pdf' in q.get('mimeType',''):return route.fulfill(body=b'%PDF-1.4 '+f['data'][:20],headers={**H,'content-type':'application/pdf'})
    if p.endswith('/export') and 'plain' in q.get('mimeType',''):return route.fulfill(body=('\ufeff________________\r\n\r\n'+getattr(s,'ocr','Words from the photo\r\nline two')+'\r\n').encode(),headers={**H,'content-type':'text/plain'})
    if p.endswith('/export'):return route.fulfill(body=f['data'],headers={**H,'content-type':'text/markdown'})
    if '/revisions' in p:
      if 'revs' not in f:s.rev(f)
      if p.endswith('/revisions'):return js({'revisions':[{'id':i,'md5Checksum':hashlib.md5(d).hexdigest(),'modifiedTime':t} for i,d,t in f['revs']]})
      return route.fulfill(body=[d for i,d,t in f['revs'] if i==p.split('/')[-1]][0],headers={**H,'content-type':'text/markdown'})
    if m=='GET':
      if q.get('alt')=='media':return route.fulfill(body=f['data'],headers={**H,'content-type':f['mimeType']})
      return js(s.meta(f))
    if id in s.bad:return js({'error':'cannot'},403)
    if data is not None and 'revs' not in f:s.rev(f)
    if data is not None:f['data']=data
    for k in('name','trashed','mimeType'):
      if k in body:f[k]=body[k]
    if 'properties' in body:f['properties']={k:v for k,v in {**f.get('properties',{}),**body['properties']}.items() if v is not None}
    f['modifiedTime']=body.get('modifiedTime') or s.now()
    if data is not None:s.rev(f)
    if 'addParents' in q:f['parents']=[x for x in f['parents'] if x not in q.get('removeParents','').split(',')]+[q['addParents']]
    return js(s.meta(f))
  def wire(s,ctx):
    ctx.route(re.compile(r'https://(www|oauth2)\.googleapis\.com/.*'),s.handle)
    def au(route):
      q={k:v[0] for k,v in parse_qs(urlparse(route.request.url).query).items()};assert q['code_challenge_method']=='S256';route.fulfill(status=200,content_type='text/html',body='<script>location.replace('+json.dumps(q['redirect_uri']+'?state='+q['state']+'&code=abc&scope=x')+')</script>')
    ctx.route(re.compile(r'https://accounts\.google\.com/.*'),au)
    ctx.route('**/config.js',lambda r:r.fulfill(body=getattr(s,'conf',"window.LEAVES={client:'cid.apps'}"),content_type='text/javascript'))
