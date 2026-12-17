'use strict';
let db,queries;
const send=(type,rest={})=>postMessage({type,...rest});
const cdn='https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.13.0/';
async function start(url,file){
 send('progress',{message:'全国の神社データを読み込んでいます'});
 let buf;
 if(file instanceof Blob){buf=await file.arrayBuffer();}else{
 const r=await fetch(url,{cache:'no-cache'});
 if(!r.ok)throw Error('全国データがまだ配置されていません（HTTP '+r.status+'）');
 buf=await r.arrayBuffer();}
 if(buf.byteLength!==21426033)throw Error('全国データの容量が一致しません。指定された第51工程のデータファイルを選んでください。');
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join('');
 if(digest!=='d01399f842a3f3cf7ed8b250a7de8799f972ff7db333f27a91b76ab7c32cc352')throw Error('全国データの整合性検査に失敗しました。');
 let bytes=new Uint8Array(buf);
 if(bytes[0]===31&&bytes[1]===139){
  if(!self.DecompressionStream)throw Error('最新のChromeまたはSafariで開いてください');
  buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 }
 bytes=new Uint8Array(buf);
 const dec=new TextDecoder();
 if(dec.decode(bytes.subarray(0,7))!=='KCWEB1\n')throw Error('全国データの形式が違います');
 const len=new DataView(buf).getUint32(7,true);
 if(len<=0||len>2000000||11+len>=buf.byteLength)throw Error('全国データのヘッダーが不正です');
 const meta=JSON.parse(dec.decode(bytes.subarray(11,11+len)));
 if(meta.format!=='KCWEB1')throw Error('データ版が不正です');
 queries=meta.queries;
 send('progress',{message:'全国検索のデータベースを準備しています'});
 importScripts(cdn+'sql-wasm.js');
 const SQL=await initSqlJs({locateFile:f=>cdn+f});
 db=new SQL.Database(bytes.subarray(11+len));
 buf=null;bytes=null;
 db.run(meta.rebuild);
 const counts=['shrine','next_discovery','next_relation','next_unconnected_reason'].map(t=>db.exec('SELECT count(*) FROM '+t)[0].values[0][0]);
 if(counts[0]!==meta.counts.shrines||counts[1]!==meta.counts.groups||counts[2]!==meta.counts.relations||counts[3]!==meta.counts.unconnected)throw Error('全国データの件数が一致しません');
 const gr=await fetch(new URL('genealogy.js',self.location.href),{cache:'no-cache'});
 if(!gr.ok)throw Error('系譜プログラムの読み込みに失敗しました');
 const code=await gr.text();
 const html=meta.html.replace('</body>','<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script></body>');
 send('ready',{html,counts});
}
onmessage=async e=>{
 const p=e.data;
 if(p.type==='start'){try{await start(p.url,p.file)}catch(error){send('fatal',{message:String(error.message||error)})}return}
 if(p.type==='query'){
  let stmt;
  try{
   if(!db||!Object.prototype.hasOwnProperty.call(queries,p.key)||!Array.isArray(p.args))throw Error('検索条件が不正です');
   stmt=db.prepare(queries[p.key]);stmt.bind(p.args.map(String));
   const rows=[];while(stmt.step())rows.push(stmt.getAsObject());
   send('result',{id:p.id,rows});
  }catch(error){send('result',{id:p.id,error:String(error.message||error)})}finally{if(stmt)stmt.free()}
 }
};