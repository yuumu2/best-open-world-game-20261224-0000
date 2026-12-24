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
