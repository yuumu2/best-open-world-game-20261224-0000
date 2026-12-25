import {rivers,forks,along} from './river_network.js'
import {states} from './world_blueprint.js'
export function solve(settings){
 const units=forks.map(f=>+(f.id<3))
 return rivers.map(r=>{
  const flow=settings[r.a.id]===r.side?units[r.a.id]:0
  if(r.b.id!=null)units[r.b.id]+=flow
  return {flow,state:states[!flow?0:r.hot?3:flow>=2?2:1]}
 })
}
export const water=(g,r)=>g.water[r.id]||{flow:1,state:'FLOWING'}
const dry={flow:0,state:'PARCHED'}
export const front=(g,r)=>g.waves.find(w=>w.r===r)?.t??1
export const localWater=(g,r,t)=>t>front(g,r)?dry:water(g,r)
export function change(g,next){
 const after=solve(next)
 after.forEach(({flow},i)=>{
  if(flow&&!g.water[i].flow)g.waves.push({r:rivers[i],t:0,distance:0})
 })
 g.waves=g.waves.filter(w=>after[w.r.id].flow).sort((a,b)=>a.r.id-b.r.id)
 g.settings=next
 g.water=after
}
export function advance(g,dt){
 for(const w of g.waves){
  // At a junction wait for at least one incoming stream to reach its end.
  if(w.r.a.id>=3&&!rivers.some(r=>r.b===w.r.a&&localWater(g,r,1).flow))continue
  const before=w.t
  w.distance=(w.distance||0)+550*dt
  w.t=along(w.r,w.distance)
  for(const s of g.sites){
   if(s.channelId!==w.r.id||s.t<=before||s.t>w.t||s.kind!=='Town')continue
   const drained=g.sites.find(v=>v.kind==='Ruin'&&v.channelId===(w.r.id^1)&&!g.water[v.channelId].flow)
   g.delta=s.name+' online'+(drained?'   /   '+drained.name+' revealed':'')
   g.deltaUntil=g.time+4
  }
 }
 g.waves=g.waves.filter(w=>w.t<1)
}
