import {nearest,point,rivers} from './river_network.js'
import {water,advance} from './hydrology_sim.js'
import {dist,clamp,levels,lip} from './world_blueprint.js'
export function traffic(g,dt){
 advance(g,dt)
 for(const r of rivers){
  r.wheel??=0
  r.boat??=r.id===2?.155:.24
  if(water(g,r).flow)r.wheel+=dt*1.5
  if(water(g,r).state==='FLOWING'){
   r.dir??=1
   r.boat+=r.dir*dt*92/r.length
   if(r.boat>.91||r.boat<.075)r.dir*=-1
  }
 }
}
export function travel(g,dt,x,y){
 const p=g.p,{r,t,d}=nearest(p),w=water(g,r)
 g.surveyed[r.id]=true
 p.boat=d<100&&!!w.flow
 if(g.ride&&(!g.waves.includes(g.ride)||x||y))g.ride=null
 if(g.ride){
  Object.assign(p,point(g.ride.r,g.ride.t));p.boat=true
  p.angle=g.ride.r.side?-.61:.61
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
