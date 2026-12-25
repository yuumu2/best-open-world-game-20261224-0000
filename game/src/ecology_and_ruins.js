import {species} from './species_registry.js'
import {point,rivers} from './river_network.js'
import {dist} from './world_blueprint.js'
import {localWater} from './hydrology_sim.js'
export function ecology(g,dt){
 g.animals=[]
 for(const r of rivers){
  for(let i=0;i<9;i++){
   const t=.11+i*.095,state=localWater(g,r,t).state
   const s=species.find(s=>s.state===state&&s.i===(i+r.id)%9)
   const alarm=g.waves.some(w=>w.r===r&&Math.abs(t-w.t)<.12)
   const phase=g.time*2+i*7+r.id
   const offset=[160+85*Math.sin(phase),65*Math.cos(phase),42*Math.cos(phase),88+12*Math.cos(phase/3)][s.type]
   const p=point(r,t+.013*Math.sin(phase),(-1)**i*(offset+(alarm?190:0)))
   if(!g.shot&&!g.record&&!g.atlas&&!g.seen[s.name]&&dist(g.p,p)<185){
    g.seen[s.name]=true;g.discovery='Field notes   +   '+s.name
    g.discoveryUntil=g.time+2.5;g.sound('find')
   }
   if(s.type!==2||Math.sin(phase)>-.5)g.animals.push({...p,s,phase,alarm})
  }
 }
}
export function explore(g,action){
 const p=g.p
 g.near=g.sites.filter(s=>dist(s,p)<(s.kind==='Weir'?165:146)).sort((a,b)=>dist(a,p)-dist(b,p))[0]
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
 if(localWater(g,rivers[s.channelId],s.t).flow){
  g.hint=s.name+'   /   '+(g.chains[s.id]?'Spillway restored':g.relics[s.id]?'Sail past the ruins':'Drain this branch')
  return
 }
 if(g.relics[s.id]){g.hint=s.name+'   /   Refill and sail past';return}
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
 for(const s of g.sites){
  if(s.kind==='Ruin'&&g.relics[s.id]&&!g.chains[s.id]&&g.p.boat&&localWater(g,rivers[s.channelId],s.t).flow&&dist(g.p,point(rivers[s.channelId],s.t))<115){
   g.chains[s.id]=true;g.keys+=2;g.say('Ancient spillway reopened   +2 keys')
  }
 }
}
