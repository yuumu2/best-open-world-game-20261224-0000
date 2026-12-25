import {nearest,point,rivers} from './river_network.js'
import {localWater,advance} from './hydrology_sim.js'
import {dist,clamp,levels,lip,cliff} from './world_blueprint.js'
export function clearLane(g,r,t,scale=1){
 const p=point(r,t)
 return !cliff(p,190)&&g.sites.every(s=>dist(p,s)>(s.kind==='Weir'?260:218)*scale+100)
}
export function berth(g,r,preferred){
 for(let j=0;j<85;j++){
  const t=.08+((preferred-.08+j*.037)%.84)
  if(clearLane(g,r,t))return t
 }
 return null
}
function sail(g,r,boat,dt){
 if(boat.t==null||localWater(g,r,boat.t).state!=='FLOWING')return
 const next=boat.t+boat.dir*dt*92/r.length
 if(next>.91||next<.075||!clearLane(g,r,next))boat.dir*=-1
 else boat.t=next
}
export function traffic(g,dt){
 advance(g,dt)
 for(const r of rivers){
  r.wheel??=0
  r.convoy??=(r.id===2?[.105,.25]:[.24]).map(t=>({t:berth(g,r,t),dir:1}))
  const town=g.sites.find(s=>s.channelId===r.id&&s.kind==='Town')
  if(localWater(g,r,town?.t??.5).flow)r.wheel+=dt*1.5
  for(const boat of r.convoy)sail(g,r,boat,dt)
 }
}
export function travel(g,dt,x,y){
 const p=g.p,{r,t,d,q}=nearest(p),w=localWater(g,r,t)
 g.surveyed[r.id]=true
 if(p.boat&&d>=100&&w.flow)g.moored={...q,angle:p.angle,r:r.id,t}
 p.boat=d<100&&!!w.flow
 if(p.boat)g.moored=null
 if(g.ride&&(!g.waves.includes(g.ride)||x||y))g.ride=null
 if(g.ride){
  Object.assign(p,point(g.ride.r,g.ride.t));p.boat=true
  const ahead=point(g.ride.r,g.ride.t+.003)
  p.angle=Math.atan2(p.x-ahead.x,ahead.y-p.y)
  return
 }
 const n=Math.hypot(x,y)||1, speed=p.boat?316:218
 const moored=!x&&!y&&g.sites.some(s=>s.kind==='Weir'&&dist(s,p)<150)
 const current=p.boat&&!moored?Math.min(205,120*w.flow):0
 const dx=(point(r,t+.01).x-point(r,t).x)/((r.b.y-r.a.y)*.01)
 const mix=1-Math.exp(-dt*(p.boat?4:14))
 p.vx+=(x/n*speed+dx*current-p.vx)*mix
 p.vy+=(y/n*speed+current-p.vy)*mix
 const before=p.y
 p.x=clamp(p.x+p.vx*dt,22,9578);p.y=clamp(p.y+p.vy*dt,22,9578)
 if(Math.hypot(p.vx,p.vy)>15)p.angle=Math.atan2(-p.vx,p.vy)
 for(const h of levels){
  const edge=lip(p.x,h)+15
  if(!p.boat)continue
  if(before<edge&&p.y>=edge){g.drop=g.time+.55;g.say('Waterfall drop')}
  if(before>=edge&&p.y<edge){
   p.y=edge-70;g.say('Brass lift-lock  ↑');g.sound('gate')
  }
 }
}
