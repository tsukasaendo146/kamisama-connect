'use strict';
let db,queries;
const send=(type,rest={})=>postMessage({type,...rest});
const cdn='https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.13.0/';
async function start(url){
 send('progress',{message:'全国の神社データを読み込んでいます'});
 const r=await fetch(url,{cache:'no-cache'});
 if(!r.ok)throw Error('全国データがまだ配置されていません（HTTP '+r.status+'）');
 let buf=await r.arrayBuffer(), bytes=new Uint8Array(buf);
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
 send('ready',{html:meta.html,counts});
}
onmessage=async e=>{
 const p=e.data;
 if(p.type==='start'){try{await start(p.url)}catch(error){send('fatal',{message:String(error.message||error)})}return}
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