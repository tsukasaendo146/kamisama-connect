"""Kamisama Connect v0.6.2 review deployment. No paid API, writes, or native GPS."""
import contextlib, hashlib, json, lzma, math, os, re, sqlite3, sys, time, zipfile
from pathlib import Path
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from threading import BoundedSemaphore
ROOT=Path(__file__).resolve().parent
ARCHIVE=ROOT/'kamisama-connect-web-data.zip'
ASSETS=ROOT/'runtime_assets'
DB=ASSETS/'nationwide.sqlite'
DEMO=ROOT/'public/index.html'
def build():
    if not ARCHIVE.exists():
        print('Awaiting the full-data archive; serving the existing sample preview only.',flush=True)
        return
    ASSETS.mkdir(exist_ok=True)
    with zipfile.ZipFile(ARCHIVE) as z:
        if set(z.namelist())!={'index.html','queries.json','nationwide.sql.xz','manifest.json'} or z.testzip() is not None:
            raise ValueError('Invalid release archive')
        m=json.loads(z.read('manifest.json'))
        for name in ('index.html','queries.json','nationwide.sql.xz'):
            (ASSETS/name).write_bytes(z.read(name))
    packed=ASSETS/'nationwide.sql.xz'
    if hashlib.sha256(packed.read_bytes()).hexdigest()!=m['sha256_sql_xz']:
        raise ValueError('Database archive digest mismatch')
    tmp=ASSETS/'nationwide.tmp'
    tmp.unlink(missing_ok=True)
    with contextlib.closing(sqlite3.connect(tmp)) as c,lzma.open(packed,'rt',encoding='utf8') as f:
        buf=''
        for line in f:
            buf+=line
            if sqlite3.complete_statement(buf):
                c.execute(buf);buf=''
        if buf.strip(): raise ValueError('Incomplete SQL')
        if c.execute('pragma integrity_check').fetchone()!=('ok',): raise ValueError('Integrity check failed')
        if c.execute('pragma foreign_key_check').fetchone(): raise ValueError('Foreign key check failed')
        if c.execute('select count(*) from shrine').fetchone()[0]!=78874: raise ValueError('Unexpected shrine count')
        if c.execute("select count(*) from sqlite_master where type='table'").fetchone()[0]!=m['table_count']: raise ValueError('Table count mismatch')
        if c.execute('select data_version from kc_release').fetchone()[0]!=20: raise ValueError('Unexpected version')
    tmp.replace(DB);packed.unlink()
    print('Full nationwide database restored: 78874 shrines; data version 20.',flush=True)
LIMIT=BoundedSemaphore(4)
class Handler(BaseHTTPRequestHandler):
    def setup(self):
        super().setup();self.connection.settimeout(20)
    def respond(self,code,typ,body):
        self.send_response(code);self.send_header('Content-Type',typ);self.send_header('Content-Length',str(len(body)))
        self.send_header('Cache-Control','no-store');self.send_header('Referrer-Policy','no-referrer')
        self.send_header('X-Content-Type-Options','nosniff');self.send_header('X-Robots-Tag','noindex, nofollow')
        self.end_headers();self.wfile.write(body)
    def j(self,code,obj):
        self.respond(code,'application/json; charset=utf-8',json.dumps(obj,ensure_ascii=False).encode())
    def do_GET(self):
        if self.path=='/healthz':
            return self.j(200,{'ok':True,'full_data':DB.is_file(),'shrine_count':78874 if DB.is_file() else 0})
        if self.path not in ('/','/index.html'):
            return self.respond(404,'text/plain',b'Not found')
        p=ASSETS/'index.html' if DB.is_file() else DEMO
        self.respond(200,'text/html; charset=utf-8',p.read_bytes())
    def do_POST(self):
        if self.path!='/api/query': return self.j(404,{'error':'Not found'})
        if not DB.is_file(): return self.j(503,{'error':'Full database not deployed'})
        if not LIMIT.acquire(blocking=False):return self.j(503,{'error':'検索が混み合っています。再試行してください。'})
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<32768:raise ValueError()
            p=json.loads(self.rfile.read(n)); key=p['key']; args=p['args'];sql=QUERIES[key]
            if not isinstance(args,list) or len(args)!=max(map(int,re.findall(r'\?(\d+)',sql))):raise ValueError()
            if any(not isinstance(a,str) or len(a)>(8000 if key=='v4Tags' and i==0 else 500) for i,a in enumerate(args)):raise ValueError()
            if key in ('geoCounts','geoList','geoPlaces','geoContext'):
                south,north,west,east=map(float,args[:4])
                if not all(map(math.isfinite,(south,north,west,east))) or not (-85<=south<=north<=85 and -180<=west<=east<=180 and args[4] in ('0','1')):raise ValueError()
                if key in ('geoList','geoPlaces') and (not args[-1].isdigit() or int(args[-1])>200000):raise ValueError()
            if key=='geoCenters' and args!=['47']:raise ValueError()
            deadline=time.monotonic()+12
            with contextlib.closing(sqlite3.connect(DB.as_uri()+'?mode=ro&immutable=1',uri=True)) as c:
                c.row_factory=sqlite3.Row;c.execute('pragma query_only=on')
                c.set_progress_handler(lambda:int(time.monotonic()>deadline),10000)
                rows=[dict(r) for r in c.execute(sql,args)]
            self.j(200,{'rows':rows})
        except Exception:
            self.j(200,{'error':'検索できませんでした。条件を変えて再試行してください。'})
        finally:LIMIT.release()
if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='build':build()
    else:
        QUERIES=json.loads((ASSETS/'queries.json').read_text(encoding='utf8')) if DB.is_file() else {}
        ThreadingHTTPServer(('0.0.0.0',int(os.environ.get('PORT','10000'))),Handler).serve_forever()
