const assert=require('node:assert/strict')
const all=fs.readFileSync('work/rows.jsonl','utf8').trim().split('\n').map(x=>JSON.parse(x))
const held=all.filter(x=>x[4]==='未対応')
assert(S.size>0)
assert.equal(S.size,all.length-held.length)
for(const [id,,,,kind] of all)assert.equal(S.has(id),kind!=='未対応',id)
for(const g of G.values())for(const s of g.sites)assert.equal(S.get(s.id),s)
for(const ids of precincts.values())for(const id of ids)assert(S.has(id))
for(const [area,query,ids] of dbEdition.required){
 state={page:'explore',area,query,run:true}
 const h=shrines(state)
 for(const id of ids)assert(h.includes('data-id="'+id+'"'),query+' '+id)
}
const hidden=held[0]?.[0]||'99999999999'
personal=emptyPersonal()
personal.saved=[hidden,'691']
personal.visits=[hidden,'691'].map(shrineId=>({id:shrineId,shrineId,shrineName:'TEST'+shrineId,day:'2026-01-01',year:2026,gods:[]}))
refresh()
assert.deepEqual([...saved],['691'])
assert.deepEqual(visits.map(v=>v.shrineId),['691'])
assert(!historyShrine(personal.visits[0]).includes('TEST'))
assert(!shrine({id:hidden}).includes('data-act="visit"'))
assert.equal(shrineCard({id:hidden}),'')
assert(!bySite.has(hidden))
const snapshot=JSON.parse(JSON.stringify(backupPayload(new Date().toISOString())))
personal=emptyPersonal()
personal=merge(snapshot);refresh()
assert.deepEqual(personal.saved,[hidden,'691'])
assert.deepEqual(personal.visits.map(v=>v.shrineId),[hidden,'691'])
assert(!saved.has(hidden))
console.log('PUBLIC PASS',S.size,'held',held.length,'backup restored')
const near=nearbyCandidates(await getNearIndex(),35.2039,139.0256)
assert(near.results.has('691'))
for(const id of near.results.keys())assert(S.has(id))
state={page:'trip'}
const trip=shrines(state)
assert(trip.includes('data-id="691"')&&!trip.includes('data-id="'+hidden+'"'))
console.log('Nearby and itinerary passed')
assert.equal(new Set(historic['官国幣社']).size,204)
for(const id of historic['官国幣社'])assert(S.has(id),id)
assert(localInfo['4504'].includes(wealth21))
assert(!G.get('KAMI00037').tags.includes(wealth21))
state={page:'results',applied:{mid:[wealth21],area:'押西洞院町'}}
assert(results(state).includes('御金神社'))
assert(maps(S.get('4445')).includes('中宮祈願殿の地図'))
console.log('All 204 historic sites public, local blessing and maps passed')
for(const id of ['6738','7255']){
 const s=S.get(id)
 assert(mainShrineGods[id].names.every(([key])=>s.gods.includes(G.get(key))))
 assert(shrine({id}).includes(mainShrineGods[id].title))
}
assert.equal(shortGodNames(S.get('6738')),'市杵島姫命・田心姫命・湍津姫命')
assert(!shrine({id:'6738'}).includes('RAW010050'))
assert(!G.has('RAW010050'))
assert.equal(shortGodNames(S.get('7255')),'大物主神・崇徳天皇')
console.log('Main shrine deities and quarantine passed')
assert(shrine({id:'6738'}).includes('底津少童命'))
assert(shrine({id:'6738'}).includes('底筒男命'))
for(const [n,g,id] of seaShrines)if(id)assert(G.get(id).key.includes(norm(g)))
assert(!precincts.get('1289').includes('11000041'))
assert.equal(precincts.get('1289').length,11)
for(const [id,children] of precincts)for(const child of children){
 const entry=dbEdition.changes.find(x=>x.id===child&&x.boundary)
 if(!entry)continue
 const [x,y]=entry.boundary.testPoint
 assert(inArea(await areas(S.get(id)),x,y),'親社の区域外 '+id+' '+child)
}
console.log('Search tests',dbEdition.required.length,'precincts',precincts.size)
const peak=S.get('11000009')
assert(peak.gods.includes(G.get('KAMI00009')))
assert(peak.direct.includes(wealth21))
assert(scopeMatch(G.get('KAMI00009'),peak,{mid:[wealth21],area:'富士吉田市'}))
for(const [id,children] of precincts){
 const h=shrine({id})
 for(const i of children)assert(h.includes('data-companion="'+i+'"'))
}
assert(shrine({id:'11000032'}).includes('三笠神'))
assert(profile({id:'KC018'}).includes('三笠神'))
console.log('Grouped recording controls, shrine-specific blessing and deity profile passed')
