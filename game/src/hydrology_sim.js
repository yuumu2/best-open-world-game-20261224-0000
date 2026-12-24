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
export function change(g,next){
 const after=solve(next)
 after.forEach(({flow},i)=>{
  if(flow&&!g.water[i].flow)g.waves.push({r:rivers[i],t:0})
 })
 g.waves=g.waves.filter(w=>after[w.r.id].flow)
 g.settings=next
 g.water=after
}
export function advance(g,dt){
 for(const w of g.waves){
  w.distance=(w.distance||0)+550*dt
  w.t=along(w.r,w.distance)
 }
 g.waves=g.waves.filter(w=>w.t<1)
}
