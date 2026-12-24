import {species} from './species_registry.js'
import {point,rivers} from './river_network.js'
import {dist} from './world_blueprint.js'
export function ecology(g,dt){
 g.animals=[]
 for(const r of rivers){
  const state=g.water[r.id].state
  const pool=species.filter(s=>s.state===state)
  for(let i=0;i<9;i++){
   const s=pool[(i+r.id)%pool.length], t=.11+i*.095
   const alarm=g.waves.some(w=>w.r===r&&Math.abs(t-w.t)<.12)
   const phase=g.time*2+i*7+r.id
   const offset=[160+85*Math.sin(phase),65*Math.cos(phase),42*Math.cos(phase),88+12*Math.cos(phase/3)][s.type]
   const p=point(r,t+.013*Math.sin(phase),(-1)**i*(offset+(alarm?190:0)))
   if(dist(g.p,p)<152)g.seen[s.name]=true
   if(s.type!==2||Math.sin(phase)>-.5)g.animals.push({...p,s,phase,alarm})
  }
 }
}
export function explore(g,action){
 const p=g.p
 g.near=g.sites.find(s=>dist(s,p)<(s.kind==='Weir'?165:146))
 const s=g.near
 g.hint=''
 if(!s)return
 if(!g.visited[s.id]){
  g.visited[s.id]=true;g.sound('find')
  if(['Town','Lookout'].includes(s.kind)){g.keys++;g.say(s.name+'   +1 Weir Key')}
 }
 if(s.kind==='Weir'){
  g.hint='E   •   '+s.name+' Weir'
  if(action)g.focus=s.id
 }
 if(s.kind!=='Ruin')return
 if(g.water[s.channelId].flow){
  g.hint=s.name+'   /   Drain this branch'
  return
 }
 if(g.relics[s.id])return
 const step=g.dials[s.id]||0
 const offset=[-78,78,0][step]
 const close=Math.abs(p.x-s.x-offset)<42&&Math.abs(p.y-s.y)<90
 g.hint=(close?'E  ':'Walk to ')+['west dial','east dial','relic pedestal'][step]
 if(close&&action){
  g.sound('find')
  if(step<2)g.dials[s.id]=step+1
  else{g.keys++;g.relics[s.id]=true;g.say('Relic recovered   +1 key  •  Refill and sail past the vault')}
 }
}
export function puzzles(g){
 for(const s of g.sites.filter(s=>s.kind==='Ruin').slice(0,3)){
  if(g.relics[s.id]&&!g.chains[s.id]&&g.p.boat&&dist(g.p,point(rivers[s.channelId],s.t))<115){
   g.chains[s.id]=true;g.keys+=2;g.say('Ancient spillway reopened   +2 keys')
  }
 }
}
