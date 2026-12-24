import {clamp,dist} from './world_blueprint.js'
export const forks=[[1850,1150],[4800,1250],[7750,1050],[850,3950],[3350,3950],[6250,3950],[8670,3950],[1900,6900],[4800,6900],[7600,6900]].map(([x,y],id)=>({x,y,id,name:['Icefall','Redgap','Snowbell','Vine','Great Confluence','Aurum','Fumarole','Reed','Estuary','Ember'][id]}))
const outlets=[3,4,4,5,5,6,7,7,7,8,8,9,9,9]
export const rivers=forks.flatMap(a=>[0,1].map(side=>{
 const id=a.id*2+side, b=forks[outlets[id]]||{x:[470,2900,3600,5900,6750,9070][id-14],y:9550}
 const role=['Glacial cut','Crown fork','Canyon port','Observatory drainage','Golden wash','Thermal spring','Vine gorge','Orchid bypass','Confluence amplifier','Jade spillway','Silt flats','Steam fork','Caldera run','Vent bypass','Reed mouth','Western lock','Salt marsh','Brass outlet','Ash beds','Eastern lock'][id]
 return {a,b,id,side,role,hot:[5,11,12,13,18].includes(id)}
}))
export function point(r,t,bank=0){
 const {a,b,side}=r
 const bend=(side?1:-1)*(Math.sin(t*Math.PI)*370+Math.sin(t*12)*68)
 return {x:a.x+(b.x-a.x)*t+bend+bank,y:a.y+(b.y-a.y)*t}
}
export const sources=forks.slice(0,3).map((b,i)=>({a:{x:b.x+(i-1)*340,y:0},b,side:i%2,id:-1-i}))
export const streams=[...rivers,...sources]
export function nearest(p){
 let best={d:Infinity}
 for(const r of streams){
  const t=clamp((p.y-r.a.y)/(r.b.y-r.a.y),0,1),q=point(r,t),d=dist(p,q)
  if(d<best.d)best={r,t,d,q}
 }
 return best
}
for(const r of streams){
 r.path=Array.from({length:121},(_,i)=>point(r,i/120))
 r.distance=[0]
 for(let i=1;i<r.path.length;i++)r.distance.push(r.distance[i-1]+dist(r.path[i],r.path[i-1]))
 r.length=r.distance.at(-1)
}
export function along(r,d){
 if(d>=r.length)return 1
 const i=r.distance.findIndex(v=>v>d)
 return (i-1+(d-r.distance[i-1])/(r.distance[i]-r.distance[i-1]))/120
}
