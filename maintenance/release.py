"""Compile a cumulative evidence-backed change set, then validate the staged HTML before switching the entry point."""
from pathlib import Path
import json,subprocess,hashlib,os,sys,math,re
root=Path(__file__).resolve().parents[1]
os.chdir(root)
m=Path('maintenance')
stage=Path('public/stage62'); work=Path('work');work.mkdir(exist_ok=True)
def require(ok,msg):
 if not ok:raise ValueError(msg)
def validate(d):
 require(re.fullmatch(r'[0-9.]{1,32}',d['version']),'version')
 for row in d['changes']:
  require(set(row)<={'id','create','name','reading','pref','address','source','reason','aliases','gods','blessings','companions','boundary'},'field')
  require(re.fullmatch('[0-9]{1,15}',row['id']) and row['source'].startswith('https://') and row['reason'].strip(),'source, ID or reason missing')
  for key in ('name','reading','address','pref'):
   if key in row:require(row[key].strip(),key)
  for key in ('aliases','blessings','companions'):
   require(all(isinstance(x,str) and x.strip() for x in row.get(key,[])),key)
  for g in row.get('gods',[]):require(g['original'].strip() and g['god'] and g.get('role',0) in [0,1,2,4],'god')
  if row.get('create'):require(all(row.get(x) for x in ['pref','name','address','boundary']),'new site incomplete')
  if 'address' in row:require(row.get('boundary'),'address without boundary')
  if 'boundary' in row:
   for b in [row['boundary'],*row['boundary'].get('otherAreas',[])]:
    require(re.fullmatch('[0-9]{9,11}',b['code']) and b['town'].strip() and b['polygons'] and b['source'].startswith('https://'),'town required')
    for p in b['polygons']:
     require(p,'polygon missing')
     for ring in p:require(len(ring)>=4 and ring[0]==ring[-1] and all(120<x<156 and 20<y<47 for x,y in ring),'bad ring')
    require(len(b['testPoint'])==2,'independent test point')
 for area,name,ids in d['required']:require(area and name and ids,'empty benchmark')
def check(old,now):
 gone=old.keys()-now.keys()
 lost=[k for k in old.keys()&now.keys() if old[k] and not now[k]]
 uncovered=[k for k in now.keys()-old.keys() if not now[k]]
 require(not(gone or lost or uncovered),str((sorted(gone),lost,uncovered))[:500])
def main():
 d=json.loads((m/'updates.json').read_text());validate(d)
 prev=json.loads((m/'baseline.json').read_text())
 require(all(t in d['required'] for t in prev['required']),'benchmark removed')
 old={str(k):True for a,b in prev['ranges'] for k in range(a,b+1)}
 old.update({str(k):False for k in prev['missing']})
 html=(stage/'index.html').read_text()
 marker='/*EDITION*/const dbEdition='
 before,tail=html.split(marker)
 after=tail.split('/*END_EDITION*/')[1].split('async function start(){',1)[1]
 text=before+marker+json.dumps(d,ensure_ascii=False).replace('<','\\u003c')+';/*END_EDITION*/\n'+(m/'runtime.js').read_text()+'\nasync function start(){'+after
 candidate=stage/'.staged.html'
 hook='\n selectPublicSites()\n'
 require(text.count(hook)==1,'display hook')
 candidate.write_text(text.replace(hook,'\n'))
 try:
  (work/'rows.jsonl').unlink(missing_ok=True)
  subprocess.run(['node','--max-old-space-size=3600','maintenance/run.cjs',candidate.name],check=True)
  current={r[0]:r[4]!='未対応' for r in map(json.loads,(work/'rows.jsonl').open())}
  check(old,current)
  public=[]
  for k in sorted(int(k) for k,v in current.items() if v):
   if public and public[-1][1]+1==k:public[-1][1]=k
   else:public.append([k,k])
  flag='/*AUTO_VISIT*/[]/*END_VISIT*/'
  require(text.count(flag)==1,'visibility manifest')
  text=text.replace(flag,flag.replace('[]',json.dumps(public,separators=(',',':'))))
  candidate.write_text(text)
  subprocess.run(['node','--max-old-space-size=3600','maintenance/run.cjs',candidate.name,'maintenance/visible.js'],check=True)
  missing=sorted(int(k) for k,v in current.items() if not v)
  print('Total',len(current),'unresolved',len(missing),'100%:',not missing)
  if '--complete' in sys.argv:require(not missing,'unresolved visits')
  if '--publish-files' not in sys.argv:return
  stamp=hashlib.sha256(text.encode()).hexdigest()[:12]
  ranges=[]
  for k in sorted(map(int,current)):
   if ranges and ranges[-1][1]+1==k:ranges[-1][1]=k
   else:ranges.append([k,k])
  manifest=dict(version=d['version'],required=d['required'],ranges=ranges,missing=missing)
  (stage/('visit-'+stamp+'.html')).write_text(text)
  (stage/'index.html').write_text(text)
  (m/'baseline.json').write_text(json.dumps(manifest,ensure_ascii=False))
  entry=Path('public/index.html')
  entry.write_text(re.sub('visit-[a-f0-9]+[.]html','visit-'+stamp+'.html',re.sub('(?<=v=)[a-f0-9]+|(?<=v\x27,\x27)[a-f0-9]+',stamp,entry.read_text())))
  for page in stage.glob('visit-*.html'):
   if page.name!='visit-'+stamp+'.html':
    page.write_text(Path('public/full.html').read_text().replace('./stage62/','../index.html'))
  print(stamp)
 finally:candidate.unlink(missing_ok=True)
if __name__=='__main__':main()
