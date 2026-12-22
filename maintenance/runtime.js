const precincts=new Map()
function applyCatalogChanges(){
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
  if(companions.length)precincts.set(id,companions)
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
 for(const g of G.values())g.sites=g.sites.filter(s=>S.has(s.id))
 for(const [id,children] of precincts)precincts.set(id,children.filter(k=>S.has(k)))
}
