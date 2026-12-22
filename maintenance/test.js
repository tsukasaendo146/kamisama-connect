const assert=require('node:assert/strict'),data=await getNearIndex(),[idx]=data
let failed=[],bad=[],missing=[],ok=0,street=0,checked=0
for(const s of [...S.values()].sort((a,b)=>a.p.localeCompare(b.p))){
 if(nameScore(s,spelling(s.n))===3||!idx[s.id]||!mapName(s)||s.gods.some(g=>!g.sites.includes(s)))bad.push(s.id)
 if(streetKeys[s.id]){street++;continue}
 if(!idx[s.id])continue
 let polys=await areas(s)
 if(!polys.length){missing.push(s.id);continue}
 ok++
 
 let pt
 for(const [r] of polys){
  let ys=r.map(a=>a[1]),xs=r.map(a=>a[0]),min=Math.min(...ys),max=Math.max(...ys)
  for(let i=1;i<50&&!pt;i++){
   const y=min+(max-min)*i/50,xs=[]
   for(let j=1;j<r.length;j++){
    const [a,b]=r[j-1],[c,d]=r[j]
    if((b>y)!==(d>y))xs.push(a+(c-a)*(y-b)/(d-b))
   }
   xs.sort((a,b)=>a-b)
   for(let j=1;j<xs.length;j+=2){
    const x=(xs[j-1]+xs[j])/2
    if(inArea(polys,x,y)){pt=[x,y];break}
   }
  }
  if(pt)break
 }
 if(!pt||!areaEstimate(idx[s.id][1],pt[1]*1e5,pt[0]*1e5)?.[1]||inArea(polys,0,0)){failed.push(s.id);continue}
 const btn={};document.querySelector=()=>btn
 global.navigator.geolocation={clearWatch(){},watchPosition(cb){this.cb=cb;return 1}}
 state={page:'shrine',id:s.id};await attachGate()
 function fix(x,y){navigator.geolocation.cb({timestamp:Date.now(),coords:{longitude:x,latitude:y,accuracy:5}})}
 fix(...pt);assert(!btn.disabled&&allowed(gate),s.id)
 fix(Math.max(...idx[s.id][1].map(x=>x[3]))/1e5+.0001,pt[1]);assert(btn.disabled&&!allowed(gate));stopGate();checked++
}
console.log({ok,street,checked,failed,bad:bad.length,examples:bad.slice(0,6),missing:missing.length})
fs.writeFileSync('work/missing.json',JSON.stringify(missing))
fs.writeFileSync('work/bad.json',JSON.stringify(bad))
assert(!bad.length&&!failed.length)
assert.equal(checked,ok)
for(const [id,x,y] of [['11000005',138.999554,35.223833],['11000006',139.0256,35.2039],['74012',138.797552,35.467379],['11000007',136.7258,34.455],['11000008',136.703,34.486]]){
 const near=nearbyCandidates(data,y,x);await verifyCurrentArea(near,y,x,4)
 assert(near.results.get(id)?.here,id)
}
state={page:'explore',query:'九頭竜神社',run:true}
for(let [q,ids] of [['九頭竜神社',['11000005','11000006']],['伊勢神宮',['11000007','11000008']],['新屋山神社',['74012','11000009']],['富士吉田市新屋',['74012']]]){
 state.query=q;let h=shrines(state);for(let id of ids)assert(h.includes('data-id="'+id+'"'),q)
}
const f={mid:[wealth21],area:'富士吉田市'}
state={page:'results',applied:f}
console.log('match',S.get('74012').gods.map(g=>[g.n,g.tags.includes(wealth21)]))
assert(results(state).includes('新屋山神社'));assert(!scopeMatch(G.get('KAMI00009'),S.get('73973'),f))
for(const id of ['74012','11000005','11000006','11000007','11000008','11000009']){state={page:'shrine',id};assert(shrine(state).includes('参拝しました'))}
console.log('PASS')
global.localStorage.setItem=()=>{}
render=()=>{}; const keepState=state
for(const id of Object.keys(areaLinks21)){
 const st={page:'shrine',id}
 state=st;gate={st,until:Date.now()+60000,day:dayJST()}
 const n=personal.visits.length;const task=record(st)
 await task
 assert.equal(personal.visits.length,n+1)
 gate={st,until:Date.now()+60000,day:dayJST()};await record(st);assert.equal(personal.visits.length,n+1)
}
console.log('記録と二重防止',personal.visits.length)
const backup={format:'kamisama-connect',version:1,created:new Date().toISOString(),data:{...structuredClone(personal),saved:[...saved]}}
personal=emptyPersonal()
let restored=merge(backup)
assert.equal(restored.visits.length,Object.keys(areaLinks21).length)
const verified=new Set,grid=await getStreets()
for(let [key,rows] of Object.entries(grid)){
 const a=Math.floor(+key/100000),b=+key%100000
 for(let j=0;j<rows.length;j+=3){
  const k=rows[j+2];if(!k||verified.has(k))continue
  if(resolveTown(grid,(a*300+rows[j])/1e5,(b*400+rows[j+1])/1e5,5,true)===k)verified.add(k)
 }
}
const noHit=Object.keys(streetKeys).filter(id=>!verified.has(streetKeys[id]))
fs.writeFileSync('work/noHit.json',JSON.stringify(noHit))
console.log('復元済',restored.visits.length,'街区サンプル判定成功',street-noHit.length,'未実証',noHit.length)
const testKeys=new Set(noHit.map(id=>streetKeys[id]))
for(let [key,rows] of Object.entries(grid)){
 const a=Math.floor(+key/100000),b=+key%100000
 for(let j=0;j<rows.length;j+=3){
  const k=rows[j+2];if(!testKeys.has(k)||verified.has(k))continue
  for(let dx of [1,-1,5,-5,15,-15,35,-35])for(let dy of [1,-1,5,-5,15,-15,35,-35]){
   if(verified.has(k))break
   if(resolveTown(grid,(a*300+rows[j]+dy)/1e5,(b*400+rows[j+1]+dx)/1e5,5,false)===k)verified.add(k)
  }
 }
}
const second=noHit.filter(id=>!verified.has(streetKeys[id]))
console.log('追加模擬検査で判定できないID',second)
fs.writeFileSync('work/streetFail.json',JSON.stringify(second))
for(const id of second){
 if(id==='41362')assert.equal(resolveTown(grid,36.67136,137.30276,5),streetKeys[id])
 else throw Error('街区未検証 '+id)
}
for(const [areaName,query,ids] of dbEdition.required){
 state={page:'explore',area:areaName,query,run:true}
 const view=shrines(state)
 for(const id of ids)assert(view.includes('data-id="'+id+'"'),query+' '+id)
}
for(const [parent,ids] of precincts){
 assert(S.has(parent)&&!missing.includes(parent))
 for(const id of ids)assert(S.has(id)&&id!==parent&&!missing.includes(id))
}
personal=emptyPersonal();refresh()
const box={dataset:{companion:'11000006'},checked:false}
document.querySelectorAll=q=>q.endsWith(':checked')&&!box.checked?[]:[box]
state={page:'shrine',id:'691'}
await attachGate()
const setFix=(longitude,latitude)=>navigator.geolocation.cb({timestamp:Date.now(),coords:{longitude,latitude,accuracy:5}})
setFix(139.0256,35.2039);assert(!box.disabled&&!box.checked)
box.checked=true;setFix(140,36);assert(!box.checked&&box.disabled)
setFix(139.0256,35.2039);await record(state)
assert.deepEqual(personal.visits.map(x=>x.shrineId),['691'])
personal=emptyPersonal();refresh();await attachGate();setFix(139.0256,35.2039)
box.checked=true;await record(state)
assert.deepEqual(personal.visits.map(x=>x.shrineId),['691','11000006'])
assert(!companionOptions(S.get('691')))
const absent=new Set(missing)
const rows=[...S.values()].map(s=>[s.id,s.n,s.r,s.a,absent.has(s.id)?'未対応':streetKeys[s.id]?'街区推定':'町字区域',s.gods.map(g=>g.id),localInfo[s.id]||[],shrineAliases[s.id]||[],s.p])
for(const row of dbEdition.changes){
 const s=S.get(row.id)
 if(row.boundary)assert(!absent.has(row.id))
 for(const k of row.blessings||[])assert(T.has(k)&&s.direct.includes(k)&&s.keys.includes(k))
 for(const k of row.aliases||[])assert(nameScore(s,spelling(k))===0)
}
fs.writeFileSync('work/rows.jsonl',rows.map(x=>JSON.stringify(x)).join('\n'))
fs.writeFileSync('work/gods.jsonl',[...G.values()].map(g=>JSON.stringify([g.id,g.n,g.r,g.tags])).join('\n'))
console.log('ALL PASS',rows.length,ok+street)
for(const row of dbEdition.changes){
 const s=S.get(row.id)
 if(row.boundary){
  for(const zone of [row.boundary,...(row.boundary.otherAreas||[])]){
  const [x,y]=zone.testPoint
  assert(inArea(zone.polygons,x,y),s.id)
  const near=nearbyCandidates(data,y,x);await verifyCurrentArea(near,y,x,5)
  assert(near.results.get(s.id)?.here,'near '+s.id)
  assert(inArea(await areas(s),x,y),'根拠地点が区域外 '+s.id)
  assert(s.a.includes(zone.town),'町字の不一致 '+s.id)
  }
 }
 for(const g of row.gods||[])assert(s.eligible.some(x=>x.id===g.god))
}
for(const [sid,ids] of [['74012',['KAMI00009','KAMI00001','KAMI00032']],['11000007',['KAMI00001']],['11000008',['KAMI00028']],['11000005',['KC018H']],['11000006',['KC018H']]]){
 const s=S.get(sid)
 for(const id of ids)assert(s.eligible.some(g=>g.id===id)&&G.get(id).sites.includes(s))
}
assert(localInfo['74012'].includes(wealth21))
assert(!G.get('KAMI00009').tags.includes(wealth21))
assert(!S.get('73973').direct.includes(wealth21))
assert(!precincts.get('691').includes('11000005'))
const incompleteGates=rows.filter(x=>x[4]==='未対応')
assert.equal(incompleteGates.length,missing.length)
const breaks=[]
for(const s of S.values()){
 for(const a of shrineAliases[s.id]||[])if(spelling(a)&&nameScore(s,spelling(a))!==0)breaks.push([s.id,a])
}
assert.deepEqual(breaks,[])
console.log('Alias, deity, local benefit and precinct checks passed')
