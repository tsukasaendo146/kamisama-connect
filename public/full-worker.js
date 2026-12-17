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
 if(buf.byteLength!==21426033)throw Error('全国データの容量が一致しません。正しい全国データファイルを選んでください。');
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
 if(!gr.ok)throw Error('系譜情報を読み込めませんでした。再読み込みしてください。');
 const code=await gr.text();
 let cleanHtml=meta.html;
 const uiTextPatches=[["神さまコネクト｜全国版試用","神さまコネクト"],["ゲージ目安は暫定です。",""],["ブラウザ試用版では実際のGPS認定・ポイント加算を行いません。</p><button class=\"secondary\" data-act=\"kcaddresstest\">住所照合の試験（加算なし）</button><button class=\"more\" disabled>参拝しました</button>","このブラウザでは参拝記録・ポイント加算は利用できません。</p>"],["共有サーバー未接続の試用版です。投稿は端末内保存のみ。承認・初記録認定はまだ行いません。","情報提供の記録はこの端末に保存され、外部には送信されません。"],["資料画像のアップロードは共有サーバー接続後に対応します。現段階では文字資料を保存できます。","情報は文字で記録できます。"],["全国共有・審査は未接続です。現段階では送信されていません。","この端末に保存した情報は外部に送信されません。"],["共有・復元機能は未実装。端末内記録の控えを取得できます。","この端末の記録をファイルに保存できます。"],["全国DB第14版候補。未確認の資料を含む非公開試用版。公開利用条件は未確認です。","全国の神社・祭神に関する収録情報には未確認の資料が含まれます。資料の公開利用条件は未確認です。"],["全国共有・審査は未接続のため、仮記録は端末内に保存されています。","仮記録はこの端末に保存されています。"],["現在は未送信です。確定ポイント・満願にはまだ加算されません。","確定ポイント・満願には加算されません。"],["現在は外部へ送信しません。","外部には送信しません。"],["提供内容は承認前に公開しません。","記録は外部へ送信されません。"]];
 for(const [before,after] of uiTextPatches){if(cleanHtml.includes(before))cleanHtml=cleanHtml.replaceAll(before,after);}
 cleanHtml=cleanHtml.replace(/\+panel\(`<form id="kcprofile"[\s\S]*?<\/form>`\)(?=\+panel\(`<h2>記録の保存)/,'');
 const headerBefore='<header><button data-act="home">神さまコネクト</button><small>神さまと出会い、会いに行く</small></header>';
 const headerAfter='<header class="kc-shared-nav"><button type="button" id="kc-nav-back" data-act="back" aria-label="前の画面に戻る" hidden>‹ 戻る</button><button type="button" data-act="home" class="kc-nav-title">神さまコネクト</button><button type="button" id="kc-nav-home" data-act="home" aria-label="ホームに戻る" hidden><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z"/></svg> ホーム</button></header>';
 const navBefore="function backBtn(){return stack.length?\`<div class=\"back\">\${b('back','','‹ 戻る','text')}</div>\`:''}";
 const navAfter="function backBtn(){const a=document.getElementById('kc-nav-back'),b=document.getElementById('kc-nav-home');if(a)a.hidden=state.page==='home'||!stack.length;if(b)b.hidden=state.page==='home';return ''}";
 if(!cleanHtml.includes(headerBefore)||!cleanHtml.includes(navBefore))throw Error('画面構成が一致しません');
 cleanHtml=cleanHtml.replace(headerBefore,headerAfter).replace(navBefore,navAfter);
 cleanHtml=cleanHtml.replace('</head>','<style>.kc-shared-nav{position:sticky;top:0;z-index:1000;display:grid;grid-template-columns:1fr auto 1fr;gap:4px;align-items:center;padding:4px 10px;background:#FAF8F3}.kc-shared-nav button{min-height:44px;white-space:nowrap;font-size:clamp(12px,3.5vw,15px);padding:4px}.kc-shared-nav button[hidden]{display:block!important;visibility:hidden;pointer-events:none}.kc-shared-nav .kc-nav-title{grid-column:2}.kc-shared-nav #kc-nav-back{justify-self:start}.kc-shared-nav #kc-nav-home{justify-self:end;display:flex;align-items:center;gap:3px}</style></head>');
 const html=cleanHtml.replace('</body>','<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script></body>');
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