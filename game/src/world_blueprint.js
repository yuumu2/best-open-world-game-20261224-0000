export const size=9600, ink='#18373a', paper='#fff1c8', gold='#ffbf49'
export const biomes=[
 ['Glacier Crown','#d6ede4','#9bc9cb','#5796a2'],
 ['Redgap','#e99254','#c65838','#843632'],
 ['Emerald Floodplain','#9dcf80','#54a476','#277665'],
 ['Sunken Savanna','#f4ce71','#d99a49','#995333'],
 ['Steam Caldera','#967986','#694f62','#443a50'],
 ['Brass Delta','#c4c67c','#93a565','#547768'],
 ['Vine Plateau','#74bc92','#409478','#286458']]
export const states=['PARCHED','FLOWING','SURGED','STEAMED']
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const levels=[835,1750,3430,4600,7480]
export const lip=(x,y)=>y+53*Math.sin(x/177)+22*Math.cos(x/64)
export const cliff=(p,pad=30)=>levels.some(y=>Math.abs(p.y-lip(p.x,y)-14)<pad)
// Rounded headlands, bays and small inlets shared by the atlas and terrain.
export const shore=Array.from({length:480},(_,i)=>{
 const a=i*Math.PI/240
 const radial=1-.092*Math.sin(3*a+.6)**2-.052*Math.sin(7*a)**2+.018*Math.sin(21*a)+.012*Math.cos(39*a)
 const axis=v=>4800+4770*Math.sign(v)*Math.abs(v)**.48*radial
 const x=axis(Math.cos(a)),y=axis(Math.sin(a))
 return [x,y<1100?y*(.45+.55*clamp((y-750)/350,0,1)):y]
})
export function inland(p,pad=0){
 let inside=false
 for(let i=0;i<shore.length;i++){
  const [x,y]=shore[i],[u,v]=shore[(i+1)%shore.length]
  if((y>p.y)!==(v>p.y)&&x+(u-x)*(p.y-y)/(v-y)>p.x)inside=!inside
  if(pad){
   const t=clamp(((p.x-x)*(u-x)+(p.y-y)*(v-y))/((u-x)**2+(v-y)**2),0,1)
   if(Math.hypot(p.x-x-t*(u-x),p.y-y-t*(v-y))<pad)return false
  }
 }
 return inside
}
export function biome(x,y){
 x+=135*Math.sin(y/290)+65*Math.sin(y/88)
 if(y<960+120*Math.cos(x/530))return 0
 if(y>7700)return 5
 if(x>7030)return 4
 if(x<2140)return 6
 if(x>4800)return 3
 return y<3200?1:2
}
export function random(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
