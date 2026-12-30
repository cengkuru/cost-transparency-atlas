"""Run from the repository root with Python 3 + ijson. Raw geometry stays outside dist."""
import hashlib,json,sys,ijson,datetime,math
from pathlib import Path
boxes=dict(ug=[29,-1.6,35.2,4.4],ec=[-92,-5.2,-75,1.8],ng=[2,4,15,14],mw=[32,-18,36,-9],zm=[21,-19,34,-8],mz=[30,-27,41,-10],cr=[-87.2,5,-82,11.5],mx=[-119,14,-86,33],id=[94,-12,142,7],gh=[-4,4,2,12])
def screen(x,c):
 w,s,e,n=boxes[c.lower()]
 def point(a):
  return isinstance(a,list) and len(a) in (2,3) and all(type(i) in (int,float) and math.isfinite(i) for i in a) and w<=a[0]<=e and s<=a[1]<=n
 def line(a,k=2):
  return isinstance(a,list) and all(map(point,a)) and len(set(tuple(i[:2]) for i in a))>=k
 def ring(a):
  return line(a,3) and a[0]==a[-1]
 loc=[l for l in (x.get('locations') or []) if isinstance(l,dict) and l]
 pt=shape=flag=swapped=False
 for l in loc:
  g=l.get('geometry')
  if g is None:continue
  if not isinstance(g,dict):flag=True;continue
  t,a=g.get('type'),g.get('coordinates')
  if t=='Point' and isinstance(a,list) and len(a)>=2 and not point(a) and point([a[1],a[0]]):swapped=True
  if t=='Point' and point(a):pt=True
  elif (t=='LineString' and line(a)) or (t=='Polygon' and isinstance(a,list) and a and all(map(ring,a))):shape=True
  else:flag=True
 try:
  a,b=[datetime.datetime.fromisoformat(x['period'][k].replace('Z','+00:00')) for k in ('startDate','endDate')]
  period=bool(a.tzinfo and b.tzinfo and a<=b)
 except (KeyError,ValueError,TypeError,AttributeError):period=False
 return dict(swapped=swapped,located=bool(loc),point=pt,shape=shape,flag=flag,period=period,candidate=shape and period and not flag)
def audit(root,date):
 snap=json.load(open('data/generated/snapshot.json'))
 rows=[];cases=[];candidates=[]
 Path('data/raw').mkdir(exist_ok=True)
 with open('data/raw/geometry.tmp','w') as private:
  for p in sorted(snap['publishers'],key=lambda p:p['recordCount']):
   if not p['available']:continue
   pid=p['id'];ids={x['id']:x['title'] for x in snap['projects'] if x['sourceId']==pid}
   if len(ids)!=p['recordCount'] or '' in ids:raise ValueError(pid)
   row=dict(id=pid,publisher=p['name'],source=p['downloadUrl'],licence=p['license']['url'],total=len(ids),matched=0,**dict.fromkeys(screen({},p['country']),0))
   seen=set()
   with open(Path(root)/(pid+'.json'),'rb') as f:
    row['hash']=hashlib.file_digest(f,'sha256').hexdigest()
    row['samePackage']=row['hash']==p['sha256'];f.seek(0)
    for x in ijson.items(f,'projects.item',use_float=True):
     key=x.get('id')
     if key not in ids:continue
     if key in seen:raise ValueError(key)
     seen.add(key)
     if x.get('title')!=ids[key]:continue
     r=screen(x,p['country']);row['matched']+=1
     if r['candidate']:candidates.append(dict(publisher=pid,id=key,title=x['title'],period=x['period']))
     for k,v in r.items():row[k]+=int(v)
     print(json.dumps(dict(source=pid,id=key,locations=x.get('locations'),projectPeriod=x.get('period'),**r)),file=private)
     if pid=='uganda_gpp' and key in ('oc4ids-o8h2mh-1648800068-26','oc4ids-o8h2mh-1653561696-35'):
      cases.append(dict(id=key,title=x['title'],period=x['period'],budget=x['budget']['amount'],processes=len(x.get('contractingProcesses',[]))))
   rows.append(row);print(pid,row['matched'],row['located'],row['point'],row['shape'],row['candidate'],row['samePackage'],flush=True)
 Path('data/raw/geometry.tmp').replace('data/raw/geometry.ndjson')
 json.dump(dict(candidates=candidates,date=date,snapshot=snap['snapshotId'],results=rows,cases=cases),open('data/raw/audit.json','w'),indent=2)
if __name__=='__main__':
 assert not screen({'locations':[{'geometry':{'type':'Point','coordinates':[32,1]}}]},'ug')['candidate']
 assert screen({'locations':[{'geometry':{'type':'Point','coordinates':[1,32]}}]},'ug')['flag']
 audit(sys.argv[1],datetime.date.fromisoformat(sys.argv[2]).isoformat())
