import {change,solve} from './hydrology_sim.js'
import {rivers} from './river_network.js'
export function preview(g,id,side=1-g.settings[id]){
 const next=g.settings.slice()
 next[id]=side
 const future=solve(next)
 return {next,future,branches:rivers.filter(r=>r.a.id===id||future[r.id].flow!==g.water[r.id].flow)}
}
export function pivot(g,id,side){
 if(g.settings[id]===side)return
 if(g.cool[id]>g.time)return g.say('Pressure equalizing…')
 if(!g.unlocked[id]){
  if(!g.keys)return g.say('Find a key at a town, lookout or drained vault')
  g.keys--;g.unlocked[id]=true
 }
 const next=g.settings.slice()
 next[id]=side
 change(g,next)
 g.cool[id]=g.time+3;g.set[id]=true
 g.focus=g.hover=g.walk=g.ride=null
 g.sound('gate')
 const wave=g.waves.find(w=>w.r.id===2*id+side&&w.t===0)
 if(wave){
  g.ride=wave;g.moored=null
  Object.assign(g.p,{x:wave.r.a.x,y:wave.r.a.y,vx:0,vy:0,boat:true})
 }
 g.say(wave?'Surge!   Move to leave the wave':'Weir set  •  permanent access')
}
