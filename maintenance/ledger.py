"""Private audit ledger. Never place its SQLite file or imported evidence in public/."""
from release import *
import io,csv,sqlite3,zipfile
db=sqlite3.connect('work/maintenance.sqlite')
db.execute('PRAGMA foreign_keys=ON')
db.executescript("""
CREATE TABLE IF NOT EXISTS versions(version TEXT PRIMARY KEY, published_file TEXT, total INTEGER, missing INTEGER);
CREATE TABLE IF NOT EXISTS sites(id TEXT PRIMARY KEY,name TEXT,reading TEXT,address TEXT,gate TEXT,pref TEXT);
CREATE TABLE IF NOT EXISTS gods(id TEXT PRIMARY KEY,name TEXT,reading TEXT);
CREATE TABLE IF NOT EXISTS relation(site TEXT REFERENCES sites,god TEXT REFERENCES gods,PRIMARY KEY(site,god));
CREATE TABLE IF NOT EXISTS terms(kind TEXT,owner TEXT,value TEXT,PRIMARY KEY(kind,owner,value));
CREATE TABLE IF NOT EXISTS evidence(ref TEXT PRIMARY KEY,kind TEXT,name TEXT,payload TEXT);
CREATE TABLE IF NOT EXISTS issues(key TEXT PRIMARY KEY,category TEXT,site TEXT,reason TEXT,origin TEXT,status TEXT DEFAULT 'open');
CREATE TABLE IF NOT EXISTS history(seq INTEGER PRIMARY KEY, key TEXT REFERENCES issues, state TEXT,source TEXT NOT NULL,reason TEXT NOT NULL,version TEXT,ts DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS changes(version TEXT,site TEXT,source TEXT,reason TEXT,payload TEXT,PRIMARY KEY(version,site,payload));
CREATE VIEW IF NOT EXISTS outstanding AS SELECT category,reason,count(*) AS n FROM issues WHERE status='open' GROUP BY category,reason;
CREATE VIEW IF NOT EXISTS by_pref AS SELECT pref,count(*) AS registered,sum(gate='未対応') AS remaining FROM sites GROUP BY pref;
CREATE INDEX IF NOT EXISTS site_name ON sites(name,pref);
CREATE INDEX IF NOT EXISTS god_sites ON relation(god);
CREATE INDEX IF NOT EXISTS external_name ON evidence(name);
""")
def enc(x):return json.dumps(x,ensure_ascii=False)
def ticket(key,cat,sid,reason,ref):
 db.execute("INSERT OR IGNORE INTO issues(key,category,site,reason,origin) VALUES(?,?,?,?,?)",(key,cat,sid,reason,ref))
def decision(key,state,source,reason,version):
 require(state in ['open','matched','different','duplicate','corrected','excluded'] and source.strip() and reason.strip(),'evidence missing')
 row=db.execute('SELECT category FROM issues WHERE key=?',(key,)).fetchone()
 require(row and (row[0]!='参拝判定' or source=='gate-test'),'manual gate closure prohibited')
 db.execute('UPDATE issues SET status=? WHERE key=?',(state,key))
 db.execute('INSERT INTO history(key,state,source,reason,version) VALUES(?,?,?,?,?)',(key,state,source,reason,version))
def load_source(path):
 t=zipfile.ZipFile(path)
 def rows(n):
  reader=csv.reader(io.TextIOWrapper(t.open(next(f for f in t.namelist() if f.startswith(n+'_'))),encoding='utf-8-sig'))
  next(reader);return reader
 for x in rows('09'):ticket('gate/'+x[0],'参拝判定',x[0],x[3],x[4])
 for x in rows('07'):
  ref=x[0]+'/'+x[1]
  db.execute('INSERT OR IGNORE INTO evidence VALUES(?,?,?,?)',(ref,x[0],x[2],enc(x)))
  if '未収録候補' in x[5]:ticket('coverage/'+ref,'未収録候補',None,x[5],ref)
  elif x[5]!='厳格一致':ticket('identity/'+ref,'同一性',None,x[5],ref)
 for x in rows('05'):
  ref='Wikidata/'+x[0]
  db.execute('INSERT OR IGNORE INTO evidence VALUES(?,?,?,?)',(ref,'Wikidata',x[1],enc(x)))
  ticket('qid/'+x[0],'外部神社同定',None,x[6],ref)
 for x in rows('06'):ticket('kami/'+x[0],'祭神照合',x[7],x[9],'Wikidata/'+x[0])
 for x in rows('08'):
  if x[4]=='要検討':
   ref='priority/'+x[0];db.execute('INSERT OR IGNORE INTO evidence VALUES(?,?,?,?)',(ref,'重点調査',x[1],enc(x)))
   ticket(ref,'重点調査',None,x[1],ref)
def sync():
 d=json.loads((m/'updates.json').read_text());v=d['version']
 target=re.search('visit-[0-9a-f]+.html',Path('public/index.html').read_text())[0]
 page=(stage/target).read_text()
 require(page==(stage/'index.html').read_text() and json.loads(page.split('/*EDITION*/const dbEdition=')[1].split(';/*END_EDITION*/')[0])==d,'version mismatch')
 rows=[json.loads(l) for l in (work/'rows.jsonl').open()]
 missing={r[0] for r in rows if r[4]=='未対応'}
 manifest=json.loads((m/'baseline.json').read_text())
 require(missing==set(map(str,manifest['missing'])) and v==manifest['version'],'gate mismatch')
 db.execute('INSERT OR IGNORE INTO versions VALUES(?,?,?,?)',(v,target,len(rows),len(missing)))
 require(db.execute('SELECT published_file FROM versions WHERE version=?',(v,)).fetchone()[0]==target,'version reuse')
 for table in ['terms','relation','sites','gods']:db.execute('DELETE FROM '+table)
 def terms(kind,k,a):db.executemany('INSERT OR IGNORE INTO terms VALUES(?,?,?)',((kind,k,x) for x in a))
 for k,n,r,t in map(json.loads,(work/'gods.jsonl').open()):
  db.execute('INSERT INTO gods VALUES(?,?,?)',(k,n,r));terms('god',k,t)
 for k,n,r,a,g,ids,t,al,p in rows:
  db.execute('INSERT INTO sites VALUES(?,?,?,?,?,?)',(k,n,r,a,g,p))
  db.executemany('INSERT INTO relation VALUES(?,?)',((k,x) for x in set(ids)))
  terms('site',k,t);terms('alias',k,al)
  if k in missing:ticket('gate/'+k,'参拝判定',k,'新規検出','gate-test')
  if not ids:ticket('nogod/'+k,'祭神登録なし',k,'要調査','catalog')
 for key,sid,cat,state in db.execute("SELECT key,site,category,status FROM issues WHERE category IN ('参拝判定','祭神登録なし')").fetchall():
  resolved= sid not in missing if cat=='参拝判定' else bool(db.execute('SELECT 1 FROM relation WHERE site=?',(sid,)).fetchone())
  status='corrected' if resolved else 'open'
  if status!=state:decision(key,status,'gate-test' if cat=='参拝判定' else 'catalog','全件再検査',v)
 for r in d['changes']:db.execute('INSERT OR IGNORE INTO changes VALUES(?,?,?,?,?)',(v,r['id'],r['source'],r['reason'],enc(r)))
with db:
 if sys.argv[1]=='sync':
  if len(sys.argv)>2:load_source(sys.argv[2])
  sync()
 elif sys.argv[1]=='review':
  for r in csv.DictReader(open(sys.argv[2],encoding='utf-8-sig')):
   require(r['source']!='gate-test','reserved')
   decision(r['key'],r['state'],r['source'],r['reason'],r['version'])
 else:raise ValueError('sync or review')
for name,sql in [('分類別','SELECT * FROM outstanding'),('都道府県別','SELECT * FROM by_pref'),('未解決',"SELECT * FROM issues WHERE status='open'"),('履歴','SELECT * FROM history')]:
 with open(work/(name+'.csv'),'w',encoding='utf-8-sig') as f:
  cur=db.execute(sql);w=csv.writer(f);w.writerow([x[0] for x in cur.description]);w.writerows(cur)
print(db.execute("SELECT category,count(*) FROM issues WHERE status='open' GROUP BY category").fetchall())
require(not db.execute('PRAGMA foreign_key_check').fetchall(),'foreign keys')
require(db.execute('PRAGMA integrity_check').fetchone()[0]=='ok','SQLite')
