const precincts=new Map()
function applyCatalogChanges(){
 if(G.has('KC018'))throw Error('重複する祭神ID')
 G.set('KC018',{id:'KC018',n:'三笠神',r:'',names:[],a:[],desc:[],tags:[],sites:[],systems:[]})
 const hida=S.get('3993')
 hida.a='岐阜県高山市一之宮町5323'
 hida.address+='|'+norm(hida.a)

 const group=(head,ids)=>{
  const a=[head,...ids.map(i=>String(11000000+i))]
  for(const id of a)related21[id]=unique([...(related21[id]||[]),...a.filter(k=>k!==id)])
 }
 group('1289',[41])
 for(const s of S.values())if(s.a&&!s.address.includes(norm(s.a)))s.address+='|'+norm(s.a)
 group('4016',[11,12,13])
 group('2810',[14])
 group('11000007',[16,17,18,19,20,21,22,23,24,25])
 group('11000008',[26,27,28,29])
 group('3042',[53,54,55])
 related21['691'].push('11000015')
 related21['11000015']=['691']

 historic['一宮']=unique([...historic['一宮'],...["11000001", "11000002", "11000003", "11000010", "11000011", "11000012", "11000013", "11000014", "11000016", "1123", "1202", "12050", "12276", "1289", "1361", "1427", "1545", "1678", "1941", "19606", "2094", "2275", "2277", "2470", "2556", "26759", "26761", "2810", "28331", "2987", "3001", "3021", "30826", "3152", "3484", "3580", "3643", "3663", "37975", "38858", "3899", "3993", "4016", "4162", "4177", "4318", "4385", "4445", "4447", "4457", "4514", "4535", "4536", "46140", "46310", "47760", "4816", "4910", "5052", "540", "5596", "5659", "5746", "5908", "595", "60290", "6060", "6103", "6255", "6330", "63866", "6400", "6434", "6502", "6504", "6541", "6571", "6631", "6738", "6873", "69508", "6971", "70734", "7096", "720", "7230", "7324", "7391", "7477", "7481", "7498", "7737", "7976", "79866", "7987", "7988", "81509", "8257", "83167", "83825", "8475", "8568", "8587", "8622", "8665", "8753", "913"]])
 historic['二十二社']=unique([...historic['二十二社'],'11000007','11000008'])
 for(const [name,g,id] of seaShrines){
   if(id&&G.has(id))G.get(id).a=unique([...G.get(id).a,g])
 }

 for(const row of dbEdition.changes){
  const {id,name,reading,address,pref,aliases:other=[],gods=[],blessings=[],boundary,companions=[]}=row
  let s=S.get(id)
  if(row.create){
   if(s||!name||!address||!pref||!boundary)throw Error('新規登録を確認してください '+id)
   s={id,n:name,r:reading||'',p:pref,a:address,address:norm(address),gods:[],eligible:[]}
   S.set(id,s)
  }
  if(!s)throw Error('神社IDが不明です '+id)
  shrineAliases[id]=unique([...(shrineAliases[id]||[]),...other,...(name?[s.n]:[]),...(reading?[s.r]:[])] .filter(Boolean))
  if(name)s.n=name
  if(reading)s.r=reading
  if(address){s.a=address;s.address+='|'+norm(address)}
  if(boundary){
   const code='v'+id
   areaLinks21[id]=code;areaShapes21[code]=[boundary,...(boundary.otherAreas||[])].flatMap(a=>a.polygons)
   delete streetKeys[id];delete possible12[id];delete incomplete[id]
   if(address){delete newLocations[id];delete labels12[id]}
  }
  if(blessings.length)localInfo[id]=unique([...(localInfo[id]||[]),...blessings])
  for(const {god,original,role} of gods){
   const g=G.get(god)
   if(!g)throw Error('未登録の祭神 '+god)
   if(!s.gods.includes(g))s.gods.push(g)
   if(!s.eligible.includes(g))s.eligible.push(g)
   if(!g.sites.includes(s))g.sites.push(s)
   if(role)(g.roles??={})[id]=role
   ;(s.original??={})[god]=unique([...(s.original?.[god]||[]),original])
  }
  if(companions.length){
   precincts.set(id,companions)
   related21[id]=unique([...(related21[id]||[]),...companions])
   for(const child of companions)related21[child]=unique([id,...(related21[child]||[])])
  }
 }
}
function companionOptions(s){
 const ids=(precincts.get(s.id)||[]).filter(id=>!(bySite.get(id)||[]).some(v=>v.day===dayJST()))
 if(!ids.length)return ''
 return '<fieldset style="border:0;margin:12px 0;padding:0"><legend>一緒にお参りした境内社</legend>'+ids.map(id=>'<label style="display:block;padding:10px 0"><input type="checkbox" disabled data-companion="'+id+'"> '+esc(S.get(id).n)+'</label>').join('')+'</fieldset>'
}
function selectPublicSites(){
 const ranges=/*AUTO_VISIT*/[]/*END_VISIT*/
 const allowed=new Set
 for(const [a,b] of ranges)for(let i=a;i<=b;i++)allowed.add(String(i))
 for(const id of S.keys())if(!allowed.has(id))S.delete(id)
 if(S.size!==allowed.size||!S.size)throw Error('公開台帳の不一致')
 // Historical visits and the private register retain the unresolved source fragment.
 const site=S.get('6738'),fragment='RAW010050'
 if(site){
  site.gods=site.gods.filter(g=>g.id!==fragment)
  site.eligible=site.eligible.filter(g=>g.id!==fragment)
  const g=G.get(fragment)
  if(g){g.sites=g.sites.filter(s=>s!==site);if(!g.sites.length)G.delete(fragment)}
 }
 for(const g of G.values())g.sites=g.sites.filter(s=>S.has(s.id))
 for(const [id,children] of precincts)precincts.set(id,children.filter(k=>S.has(k)))
}

// 本社の祭神は神社の案内に従う。異名は既存の神名IDで結ぶ。
const mainShrineGods={
 '6738':{title:'本社の祭神',source:'https://www.itsukushimajinja.jp/jp/admission.html',names:[['KAMI00013','市杵島姫命'],['KAMI00038','田心姫命'],['KAMI00039','湍津姫命']]},
 '7255':{title:'御本宮の祭神',source:'https://www.konpira.or.jp/articles_2024/20241027_head-shrine/article.html',names:[['KAMI00023','大物主神'],['KAMI00049','崇徳天皇']]}
}
function shortGodNames(s){
 const main=mainShrineGods[s.id]
 return main?main.names.map(x=>x[1]).join('・'):s.gods.map(g=>g.n).join('・')
}
function displayGods(s){
 const main=mainShrineGods[s.id]
 if(!main)return section('祀られている神さま',join(s.gods,g=>localRow(s,g)))
 const ids=new Set(main.names.map(x=>x[0]))
 const more=s.gods.filter(g=>!ids.has(g.id))
 return section(main.title,join(main.names,([id,name])=>localRow({id:s.id,original:{[id]:[name]}},G.get(id))))+
 (s.id==='6738'?seaGuide():'')+
 (more.length?'<details><summary>ほかに登録されている神さま（'+more.length+'柱）</summary>'+join(more,g=>localRow(s,g))+'</details>':'')
}

const seaShrines=[
 ['杉之浦神社','底津少童命','KAMI00076'],['鷹巣浦神社','底筒男命','KAMI00030'],
 ['腰少浦神社','中津少童命','KAMI00075'],['青海苔浦神社','中筒男命','KAMI00029'],
 ['山白浜神社','表津少童命','KAMI00074'],['須屋浦神社','上筒男命','KAMI00031'],
 ['御床神社','本社と同じ三女神','']
]
function seaGuide(){
 return section('七浦の末社と祭神',seaShrines.map(([name,g,id])=>'<p>'+name+'　'+(id?'<button data-act="profile" data-id="'+id+'">'+g+'</button>':g)+'</p>').join('')+'<a href="https://www.itsukushimajinja.jp/jp-sp/shrine.html" target="_blank" rel="noopener">嚴島神社の七浦案内（海上からの参拝を含む）</a>')
}
