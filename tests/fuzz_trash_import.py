'''Rough use on two devices with a bad connection: writing, Trash, restoring, deleting for good, bringing in the same files, closing the app.
   Nothing written may get lost, nothing deleted may come back, and both devices and Drive must end up the same.
   python3 fuzz_trash_import.py 0 10'''
import os
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'fuzz_two_devices.py');s=open(P).read()
def r(a,b):
  global s
  assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
r("rm(id){","toBin,fromBin,wipeBin,bringIn,get BIN(){return BIN},rm(id){")
r("tok={};gone=set();n=[0]","tok={};gone=set();n=[0];firm={};maybe=set();Z=[]")
r("tok[t]=root or t;return t\n","tok[t]=root or t;firm.pop(root,None);return t\n")
# A new title or tag on a device that hadn't heard of the deletion yet saves the note, just like new words do
r("elif op=='title':g","elif op=='title':firm.pop(ro,None);g")
r("elif op=='tag':g","elif op=='tag':firm.pop(ro,None);g")
r("'Dmove','wait'],[10,18,5,4,3,5,4,14,12,4,2,5,2,6])","'Dmove','wait','trash','restore','wipe','import'],[10,16,4,4,0,6,6,14,10,3,3,4,1,6,12,4,5,4])")
r("      elif op=='net':","""      elif op=='trash':
        ids=g.evaluate("T.N.map(n=>[n.id,n.b])")
        if not ids:continue
        L=R.sample(ids,min(len(ids),R.choice([1,1,3,6])));lv=[f['data'].decode() for f in D.f.values() if f['name'].endswith('.md') and not f['trashed'] and D.f.get(f['parents'][0],{}).get('name')!='Trash']
        for id,bod in L:
          ro=rootof(bod);W=[t for t,x in tok.items() if x==ro];gone.add(ro);h=[x for x in lv if ro and ro in x]
          # What the other device restored, changed or brought in itself, before Drive knew, stays: that was a choice too.
          # Only a note that is in Drive once, with all its words, and nowhere twice, has to stay away for certain
          if len(h)==1 and g.evaluate("i=>!!T.N.find(n=>n.id===i).f",id) and all(t in h[0] for t in W) and all(sum(1 for b in x[1].evaluate("T.N.concat(T.BIN).map(n=>n.b)") if ro in b)<=1 for x in devs) and not any(x[1].evaluate("r=>T.N.some(n=>(n.back||!n.f||T.due(n))&&n.b.includes(r))",ro) for x in devs):firm[ro]=st
        g.evaluate("I=>{T.toBin(T.N.filter(n=>I.includes(n.id)))}",[i for i,_ in L])
        if R.random()<.25 and d[2]:
          g.wait_for_timeout(R.choice([0,5,30]));g.reload();g.wait_for_function('window.T')
          for _ in range(100):
            if g.evaluate('!!T.SY.folder'):break
            g.wait_for_timeout(20)
          # Closed before it was saved: then they are simply still there
          x=g.evaluate("T.N.map(n=>n.id)")
          for id,bod in L:
            if id in x:firm.pop(rootof(bod),None);gone.discard(rootof(bod))
      elif op in('restore','wipe'):
        ids=g.evaluate("T.BIN.filter(b=>!b.kill).map(n=>[n.id,n.b])")
        if not ids:continue
        L=R.sample(ids,min(len(ids),R.choice([1,2,5])))
        for _,bod in L:
          if op=='restore':rst.add(rootof(bod))
          if op=='restore':firm.pop(rootof(bod),None)
        g.evaluate("([I,k])=>{T[k](T.BIN.filter(n=>I.includes(n.id)))}",[[i for i,_ in L],'fromBin' if op=='restore' else 'wipeBin'])
      elif op=='import':
        z=R.choice(Z) if Z and R.random()<.5 else [[f'Old {st}-{i}.md','brought in '+T()] for i in range(R.choice([1,4]))]
        Z.append(z)
        for _,x in z:firm.pop(rootof(x),None)
        g.evaluate("z=>T.bringIn(z.map(([n,t])=>new File([t],n)))",z)
      elif op=='net':""")
r("and not f['trashed']]\n        if op=='Dnew'","and not f['trashed'] and D.f.get(f['parents'][0],{}).get('name')!='Trash']\n        if op=='Dnew'")
r("else:gone.add(rootof(s));f['trashed']=True","else:gone.add(rootof(s));firm.pop(rootof(s),None);f['trashed']=True")
r("live=[f for f in D.f.values() if f['name'].endswith('.md') and not f['trashed']];txt='\\n'.join(f['data'].decode() for f in live);bad=[]","""live=[f for f in D.f.values() if f['name'].endswith('.md') and not f['trashed'] and D.f.get(f['parents'][0],{}).get('name')!='Trash'];txt='\\n'.join(f['data'].decode() for f in live);bad=[]
  back=[t for t in firm if t in txt]
  if back:bad.append(('CAME BACK',back,[firm[t] for t in back],[(f['id'],f['name'],f['data'].decode()[-90:]) for f in live if any(t in f['data'].decode() for t in back)],[x for x in D.ev if x[1] in [f['id'] for f in live if any(t in f['data'].decode() for t in back)]],list(enumerate(hist))))
  bn=[g.evaluate("T.BIN.length") for c,g,_ in devs]
  if any(g.evaluate("T.BIN.some(b=>T.N.some(n=>n.f&&n.f===b.f))") for c,g,_ in devs):bad.append('in Trash and in the notes')""")
# Leaves waits 90 seconds before it believes that something came out of Trash elsewhere. Not here.
r("    for c,g,_ in devs:g.evaluate(\"T.saveNow().then(()=>T.sync())\")","    for c,g,_ in devs:g.evaluate(\"()=>{T.BIN.forEach(b=>{if(b.mv)b.mv-=1e5});T.saveNow().then(()=>T.sync())}\")")
# Kept because it was renamed on one device, and then restored from Trash too: that is twice, as asked.
# The same file brought in on both devices within the same second can end up there twice
r("if bd in seen:","if bd in seen and 'brought in' not in bd and rootof(bd) not in rst:")
# Closed right after deleting: the note can be in Trash after all. That is not lost, but anywhere else is.
r("  lost=[t for t,r in tok.items() if t not in txt and r not in gone]","  inb='\\n'.join(b for c,g,_ in devs for b in g.evaluate('T.BIN.map(b=>b.b)'))\n  lost=[t for t,r in tok.items() if t not in txt and r not in gone and not (r in been and t in inb)]")
r("tok={};gone=set()","tok={};been=set();rst=set();gone=set()")
r("ro=rootof(bod);W=[","ro=rootof(bod);been.add(ro);W=[")
exec(compile(s,P,'exec'))
