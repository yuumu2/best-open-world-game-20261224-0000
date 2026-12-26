import {biomes,biome,ink,paper,gold,lip,levels,random,dist,shore} from './world_blueprint.js'
import {streams,point,nearest} from './river_network.js'
import {water,front} from './hydrology_sim.js'
import {preview} from './weir_decisions.js'
import {entities} from './entity_renderer.js'
const tiles=new Map()
let c
function paint(f,s,l=3){
 if(f){c.fillStyle=f;c.fill()}
 if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}
}
function oval(x,y,w,h,f,s,l){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);paint(f,s,l)
}
function path(a,f,s,l){
 c.beginPath()
 for(const p of a)c.lineTo(p.x??p[0],p.y??p[1])
 if(f)c.closePath()
 paint(f,s,l)
}
const line=(a,s,l)=>path(a,null,s,l)
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function at(x,y,k,fn){
 c.save();c.translate(x,y);c.scale(k,k);fn();c.restore()
}
function vegetation(x,y,k,b){
 at(x,y,k,()=>{
  oval(8,6,21,7,'#14273742')
  if(b===0){
   rect(-4,-32,8,36,ink)
   for(let i=0;i<3;i++){
    const w=25-i*4,h=-9-i*18
    path([[-w,h],[0,h-44],[w,h],[0,h+5]],'#39727d')
    path([[-w,h],[0,h-44],[8,h-7]],'#fffdf0')
   }
  }else if(b===1){
   line([[0,0],[0,-67]],'#315449',14)
   line([[-19,-44],[-19,-24],[15,-24],[15,-53]],'#315449',9)
   line([[-3,-4],[-3,-65]],'#a2b967',4);oval(15,-55,7,5,'#f94622')
  }else if(b===2||b===6){
   rect(-5,-50,10,54,ink)
   for(const d of [-1,1,0]){
    const v=-72+Math.abs(d)*24
    oval(d*17,v,23,28,b===2?'#1f7256':'#155659')
    oval(d*17-5,v-9,17,17,b===2?'#79b756':'#3fa883')
    if(b===6)line([[d*21,v],[d*20,v+45],[d*23,v+55]],'#244d3e',4)
   }
  }else if(b===4){
   path([[-23,0],[-15,-34],[1,-60],[14,-48],[21,-6],[0,5]],'#443746',ink,2)
   path([[1,-60],[14,-48],[-3,-38],[-15,-34]],'#df6c4c')
   line([[-3,-38],[2,-24],[-6,-11]],'#ffa44b',3)
  }else for(const d of [-2,-1,0,1,2]){
   const h=(b===3?-37:-60)+Math.abs(d)*9
   line([[d*3,0],[d*11,h]],b===3?'#af6d37':'#38624d',4)
   line([[d*11,h],[d*13,h-13]],b===3?'#fff0a1':'#994527',7)
  }
 })
}
function mesa(x,y,w,b,rand){
 const pal=biomes[b],a=[]
 for(let j=0;j<18;j++){
  const theta=j*Math.PI/9,r=.85+.22*rand()
  a.push([Math.cos(theta)*w*r,Math.sin(theta)*w*.54*r])
 }
 at(x,y,1,()=>{
  const ring=(k,dy)=>a.map(([u,v])=>[u*k,v*k+dy])
  path(ring(1.08,38),'#30212a3a')
  path(ring(1,29),pal[3],ink,3);path(ring(1,15),pal[2],pal[3],4)
  for(const [u,v] of a.slice(0,10))line([[u,v],[u,v+24]],pal[3],4)
  path(a,pal[1],pal[3],4);path(ring(.91,-2),null,'#fff4c789',4)
  path(ring(.71,-6),pal[2]);path(ring(.68,-12),pal[1])
  if([0,1,4].includes(b)){
   const top=-w*.74
   path([[-w*.66,0],[0,top],[w*.62,6],[w*.28,w*.24],[-w*.23,w*.2]],pal[3],ink,3)
   path([[-w*.66,0],[0,top],[-w*.1,-12],[-w*.23,w*.2]],pal[2])
   path([[-w*.34,top*.49],[0,top],[w*.28,top*.53],[w*.08,top*.61],[-w*.08,top*.38],[-w*.16,top*.57]],b===4?'#ff7950':b===1?'#ffcc80':'#fffef3')
  }
 })
}
function bake(g,X,Y,scale){
 const key=[X,Y,scale,g.seed].join('/')
 if(tiles.has(key)){
  const t=tiles.get(key);tiles.delete(key);tiles.set(key,t);return t
 }
 const t=document.createElement('canvas');t.width=t.height=512
 const old=c;c=t.getContext('2d')
 const span=512/scale,x=X*span,y=Y*span
 c.scale(scale,scale);c.translate(-x,-y);c.lineJoin=c.lineCap='round'
 const step=scale<.3?32:16
 for(let v=y;v<y+span;v+=step){
  let start=x,b=biome(x,v)
  for(let u=x+step;u<=x+span;u+=step){
   const next=biome(u,v)
   if(next!==b||u===x+span){rect(start,v,u-start,step,biomes[b][1]);start=u;b=next}
  }
 }
 for(let V=y-512;V<=y+span;V+=512)for(let U=x-512;U<=x+span;U+=512){
  const rand=random((U*777+V*389)^g.seed)
  for(let i=0;i<98;i++){
   const u=U+rand()*512,v=V+rand()*512,w=rand()*25+6,l=rand()*4+1
   if(scale>=.3)line([[u,v],[u+w,v-3],[u+w*1.4,v-1]],i%3?'#552f3026':'#fff9cf77',l)
  }
  for(let i=0;i<4;i++){
   const u=U+rand()*512,v=V+rand()*512,w=80+rand()*125
   if(nearest({x:u,y:v}).d>w+124&&!g.sites.some(s=>dist(s,{x:u,y:v})<w+95))mesa(u,v,w,biome(u,v),rand)
  }
  for(let i=0;i<(scale<.3?7:22);i++){
   const u=U+rand()*512,v=V+rand()*512,b=biome(u,v)
   if(nearest({x:u,y:v}).d<150)continue
   for(let j=0;j<(b===2||b===6?4:2);j++)vegetation(u+rand()*80,v+rand()*55,.36+rand()*.83,b)
  }
 }
 for(const h of levels){
  if(h<y-150||h>y+span+140)continue
  for(let u=x;u<x+span;u+=16){
   const v=lip(u,h),z=lip(u+16,h),pal=biomes[biome(u,h)]
   path([[u,v],[u+16,z],[u+16,z+32],[u,v+32]],u%64?pal[3]:pal[2])
   for(const [off,col,l] of [[32,ink,4],[18,pal[2],3],[0,ink,4],[-5,paper,4],[-21,pal[2],2]])line([[u,v+off],[u+16,z+off]],col,l)
  }
 }
 c=old;tiles.set(key,t)
 if(tiles.size>88)tiles.delete(tiles.keys().next().value)
 return t
}
function channel(g,r,wet,end){
 const {state,flow}=water(g,r),hot=state==='STEAMED'
 const bands=wet?[[236,ink],[225,'#f9e4a0'],[210,'#227b80'],[185,hot?'#66b4b5':'#42dace'],[145,hot?'#427990':'#159eb1'],[92,flow>1?'#155d88':'#1487a0']]:
 [[238,'#783e32'],[227,'#c16b42'],[204,'#93452f'],[183,'#f8bf73'],[165,'#df9557'],[119,'#f2ad62'],[64,'#e79a55']]
 c.save()
 // Every channel increases strictly in y. Clip the entire wet layer, including spray.
 if(wet&&end<1){
  c.beginPath();c.rect(-500,-500,10800,point(r,end).y+500);c.clip()
 }
 for(const [w,col] of bands)line(r.path,col,w)
 const rand=random(341+r.id)
 for(let i=0;i<185;i++){
  const t=(rand()+(wet?g.time*.048:0))%1,b=(rand()-.5)*184
  const p=point(r,t,b),q=point(r,Math.min(1,t+.002+rand()*.012),b+4)
  if(wet){
   line([p,q],i%3?'#cefff798':'#70dcd9',1+rand()*5)
   if(hot&&i%6===0)oval(p.x,p.y-((i+g.time*26)%94),29,38,'#fffef060')
  }else{
   line([p,q,[q.x+13,q.y+8]],'#a44c374f',3)
   if(i%5===0)oval(p.x,p.y,9,5,'#af633f','#f9d18a',2)
  }
 }
 if(wet)for(const h of levels){
  const p=r.path.find(p=>p.y>=lip(p.x,h))
  if(!p||p===r.path[0]||p.y>point(r,end).y)continue
  at(p.x,p.y,1,()=>{
   oval(0,59,122,33,'#a8fff2')
   for(let j=-100;j<=100;j+=9){
    const z=rand()*28
    line([[j,-48-z],[j+4,-14],[j+6,45+z]],j%3?'#ecfff7':'#88e8e2',8)
    oval(j,48+z,12+rand()*9,10+rand()*12,'#fffef1')
   }
   for(const j of [-114,114]){
    rect(j-11,-45,22,103,ink);rect(j-7,-42,14,92,gold)
    for(let k=-34;k<53;k+=18)rect(j-7,k,14,5,'#a3572c')
   }
  })
 }
 c.restore()
}
export function render(ctx,g){
 c=ctx
 const {x,y,z}=g.cam,half=640/z,tall=(g.shot?400:360)/z
 const visible=p=>Math.abs(p.x-x)<half+330&&Math.abs(p.y-y)<tall+330
 c.save();rect(0,g.shot?-40:0,1280,g.shot?800:720,'#275966')
 c.translate(640,360);c.scale(z,z);c.translate(-x,-y);c.lineJoin=c.lineCap='round'
 const scale=z<.26?.125:z<.72?.5:1,span=512/scale
 c.save()
 if(z<.26){
  for(const [col,w] of [['#367881',390],['#509695',250],['#82c3ae',130],[paper,60]])path(shore,ink,col,w)
  c.clip()
 }
 for(let i=Math.floor((x-half)/span);i<=(x+half)/span;i++)
 for(let j=Math.floor((y-tall)/span);j<=(y+tall)/span;j++){
  if(z<.26&&(i<0||j<0||i*span>=9600||j*span>=9600))continue
  c.drawImage(bake(g,i,j,scale),i*span,j*span,span+.5/z,span+.5/z)
 }
 const active=streams.filter(r=>r.path.some(visible))
 for(const r of active)if(!water(g,r).flow||front(g,r)<1)channel(g,r,false,1)
 for(const r of active)if(water(g,r).flow&&front(g,r)>0)channel(g,r,true,front(g,r))
 const id=g.focus??g.hover
 if(id!=null){
  const {branches,future}=preview(g,id)
  for(const r of branches){
   const col=future[r.id].flow?'#66fff4':'#ffe466'
   line(r.path,col+'55',72)
   if(g.shot)line(r.path,ink,34)
   line(r.path,col,g.shot?24:18)
   c.setLineDash([25,30]);line(r.path,paper,6);c.setLineDash([])
  }
 }
 c.restore()
 entities(g,active,visible,{c,oval,line,path,paint,rect,at})
 c.restore()
}
