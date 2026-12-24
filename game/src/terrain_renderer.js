import {biomes,biome,ink,paper,gold,lip,levels,random,dist} from './world_blueprint.js'
import {streams,point,rivers,nearest} from './river_network.js'
import {water} from './hydrology_sim.js'
import {preview} from './weir_decisions.js'
let c
const oval=(x,y,w,h,f,s,l=3)=>{
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);paint(f,s,l)
}
function paint(f,s,l){
 if(f){c.fillStyle=f;c.fill()}
 if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}
}
function path(a,f,s,l=3){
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
const tiles=new Map()
function gear(x,y,r,angle){
 at(x,y,r/60,()=>{
  c.rotate(angle)
  for(let j=0;j<12;j++){
   c.rotate(Math.PI/6)
   rect(-10,-66,20,24,ink);rect(-7,-63,14,20,gold)
  }
  oval(0,0,53,53,'#b4692f',ink,5)
  oval(0,0,48,48,gold,paper,3)
  oval(0,0,37,37,'#25505a',ink,4)
  for(let i=0;i<6;i++){c.rotate(Math.PI/3);rect(-5,-40,10,40,gold)}
  oval(0,0,16,16,'#e87934',ink,4);oval(-2,-3,7,7,paper)
 })
}
function gate(g,s){
 oval(6,28,191,57,'#13253766')
 for(const dy of [18,0]){
  path([[-183,-24],[-90,-56],[90,-56],[183,-24],[170,30],[0,62],[-170,30]].map(([x,y])=>[x,y+dy]),dy?'#7c4031':'#e5aa50',ink,7)
 }
 for(let i=-150;i<=150;i+=25)line([[i,-21],[i,27]],'#874c34',5)
 for(const x of [-152,152]){
  rect(x-24,-100,48,136,ink);rect(x-17,-96,34,125,'#af602e')
  rect(x-14,-92,10,119,gold)
  oval(x,-96,26,12,gold,ink,5)
  line([[x,-98],[x,-169]],ink,6)
  path([[x,-169],[x+54,-156],[x+38,-146],[x+58,-133],[x,-138]],'#e64624',ink,3)
  gear(x*.67,-26,37,-g.time*.26)
 }
 gear(0,-41,83,g.time*.13)
 const side=g.settings[s.id]?1:-1
 path([[side*17,32],[side*88,62],[side*87,33],[side*142,96],[side*51,104],[side*65,82],[side*2,57]],'#fff2aa',ink,5)
}
function town(g,s,wet){
 oval(6,8,150,68,'#995837',ink,4);oval(0,0,150,64,'#f8d789',ink,4)
 for(const [x,y,h] of [[-71,-29,72],[14,-42,102],[83,-10,59],[-20,26,66]]){
  rect(x-31,y-h,64,h,ink);rect(x-27,y-h,56,h-4,paper);rect(x+9,y-h,19,h-4,'#d99953')
  path([[x-41,y-h],[x-6,y-h-42],[x+36,y-h-35],[x+43,y-h]],wet?'#e04a26':'#99604c',ink,5)
  rect(x-12,y-32,16,32,ink);rect(x+13,y-41,9,13,ink)
 }
 gear(s.bankOffset>0?-112:112,15,46,rivers[s.channelId].wheel)
}
function ruin(g,s,wet){
 for(let i=3;i>0;i--)oval(0,8,120+i*22,62+i*11,wet?'#41baba':'#e0a55c',wet?'#abfff2':'#ffe6a3',5)
 for(let j=0;j<3;j++)oval(0,22-j*12,120-j*9,49-j*4,'#e1a44d',ink,4)
 for(let j=-84;j<=84;j+=28){
  rect(j-9,-73,18,94,ink);rect(j-6,-71,10,88,paper)
 }
 c.beginPath();c.arc(0,-70,102,Math.PI,Math.PI*2);paint(gold,ink,6)
 for(const w of [33,72]){
  c.beginPath();c.ellipse(0,-70,w,101,0,Math.PI,Math.PI*2);paint(null,'#99572f',5)
 }
 rect(-111,-76,222,18,ink);rect(-107,-73,214,9,paper)
 line([[0,-171],[0,-215]],ink,6);oval(0,-202,13,13,gold,ink,4)
 if(wet){
  oval(0,4,149,46,'#269daf')
  for(let i=-3;i<=3;i++)line([[-122+i*7,i*11],[-43+i*12,i*11],[20+i*13,i*11-5],[116+i*6,i*11]],'#acf5df',4)
 }else{
  for(const x of [-78,78])gear(x,9,22,g.dials[s.id]||0)
  if(!g.relics[s.id])path([[0,-39],[16,-15],[0,5],[-16,-15]],'#ef5527',ink,4)
 }
}
function boat(p,hero,wet,angle){
 at(p.x,p.y,hero?1.25:1,()=>{
  c.rotate(angle||0)
  if(wet)for(const d of [-1,1])for(let i=0;i<4;i++){
   line([[d*23,28],[d*(45+i*5),-32],[d*(69+i*13),-140-i*18]],i%2?'#ecfff9':'#92ece1',7-i)
  }
  path([[-35,-58],[35,-58],[38,19],[0,86],[-38,19]],hero?'#ed4022':'#824129',ink,7)
  path([[-25,-44],[25,-44],[21,18],[0,56],[-21,18]],'#faac4d',ink,4)
  if(hero){
   line([[0,25],[0,-103]],ink,6)
   path([[0,-104],[54,-9],[0,10]],'#f43d20',ink,4)
   path([[-7,-78],[-47,0],[-7,-8]],paper,ink,4)
   line([[8,-68],[33,-22]],'#ffb145',5)
  }else for(let j=-40;j<=10;j+=24)path([[-23,j],[23,j],[23,j+19],[-23,j+19]],'#b77037',ink,3)
 })
}
function fauna(a){
 at(a.x,a.y,.72+a.s.i*.045,()=>{
  const color=[ink,paper,'#f9d670','#ec6337'][a.s.type]
  oval(5,7,15,5,'#19344055')
  oval(0,0,13,6,color,ink,2);oval(11,-5,5,5,color,ink,2)
  if(a.s.type===1||a.alarm){
   for(const d of [-1,1])line([[0,0],[14*d,-11],[24*d,-8+Math.sin(a.phase)*8]],ink,4)
  }else if(a.s.type===2)path([[-10,0],[-22,-8],[-22,8]],color)
  else for(const d of [-1,1])line([[d*7,0],[d*9+Math.sin(a.phase)*4,10]],ink,4)
 })
}
function pine(x,y,k,b){
 at(x,y,k,()=>{
  oval(9,5,23,8,'#122e344f')
  rect(-4,-32,8,36,ink)
  const shades=b===1||b===3?['#8d3928','#df552b','#ffb734']:['#16484a','#207360','#70ae64']
  for(let i=0;i<3;i++){
   const w=24-i*4,h=-10-i*18
   path([[-w,h],[0,h-44],[w,h],[0,h+5]],shades[0])
   path([[-w,h],[0,h-44],[3,h-9]],b===0?'#fffced':shades[i===2?2:1])
  }
 })
}
function mesa(x,y,w,h,b,rand){
 const pal=biomes[b],a=[]
 for(let j=0;j<18;j++){
  const theta=j*Math.PI/9,r=.85+.22*rand()
  a.push([Math.cos(theta)*w*r,Math.sin(theta)*h*r])
 }
 at(x,y,1,()=>{
  const ring=(k,dy)=>a.map(([u,v])=>[u*k,v*k+dy])
  path(ring(1.08,38),'#30212a3a')
  path(ring(1,29),pal[3],ink,3)
  path(ring(1,15),pal[2],pal[3],4)
  for(const [u,v] of a.slice(0,10))line([[u,v],[u,v+24]],pal[3],4)
  path(a,pal[1],pal[3],4)
  path(ring(.91,-2),null,'#fff4c789',4)
  path(ring(.71,-6),pal[2])
  path(ring(.68,-12),pal[1])
  if(b===0||b===4||b===1){
   const top=-w*.74
   path([[-w*.66,0],[0,top],[w*.62,6],[w*.28,h*.44],[-w*.23,h*.36]],pal[3],ink,3)
   path([[-w*.66,0],[0,top],[-w*.1,-12],[-w*.23,h*.36]],pal[2])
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
 c.scale(scale,scale);c.translate(-x,-y)
 c.lineJoin='round'
 for(let v=y;v<y+span;v+=16){
  let start=x,b=biome(x,v)
  for(let u=x+16;u<=x+span;u+=16){
   const next=biome(u,v)
   if(next!==b||u===x+span){rect(start,v,u-start,16,biomes[b][1]);start=u;b=next}
  }
 }
 for(let V=y-512;V<=y+span;V+=512)for(let U=x-512;U<=x+span;U+=512){
  const rand=random((U*777+V*389)^g.seed)
  for(let i=0;i<98;i++){
   const u=U+rand()*512,v=V+rand()*512,b=biome(u,v)
   const w=rand()*25+6
   line([[u,v],[u+w,v-3],[u+w*1.4,v-1]],i%3?'#552f3026':'#fff9cf77',rand()*4+1)
   if(i%7===0)path([[u,v],[u-6,v-14],[u+2,v-5],[u+9,v-18],[u+6,v]],biomes[b][2])
  }
  for(let i=0;i<4;i++){
   const u=U+rand()*512,v=V+rand()*512,w=80+rand()*125
   if(nearest({x:u,y:v}).d>w+124&&!g.sites.some(s=>dist(s,{x:u,y:v})<w+95))mesa(u,v,w,w*.54,biome(u,v),rand)
  }
  for(let i=0;i<22;i++){
   const u=U+rand()*512,v=V+rand()*512,b=biome(u,v)
   if(nearest({x:u,y:v}).d<145)continue
   for(let j=0;j<(b===2||b===6?5:2);j++)pine(u+rand()*80,v+rand()*55,.36+rand()*.83,b)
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
function channel(g,r){
 const {state,flow}=water(g,r),wet=!!flow,hot=state==='STEAMED'
 const a=r.path
 const bands=wet?[[236,ink],[225,'#f9e4a0'],[210,'#227b80'],[185,hot?'#66b4b5':'#42dace'],[145,hot?'#427990':'#159eb1'],[92,flow>1?'#155d88':'#1487a0']]:
 [[238,'#783e32'],[227,'#c16b42'],[204,'#93452f'],[183,'#f8bf73'],[165,'#df9557'],[119,'#f2ad62'],[64,'#e79a55']]
 for(const [w,col] of bands)line(a,col,w)
 const rand=random(341+r.id)
 for(let i=0;i<185;i++){
  const t=(rand()+(wet?g.time*.048:0))%1,b=(rand()-.5)*184
  const p=point(r,t,b),q=point(r,t+.002+rand()*.012,b+4)
  if(wet){
   line([p,q],i%3?'#cefff798':'#70dcd9',1+rand()*5)
   if(hot&&i%6===0)oval(p.x,p.y-((i+g.time*26)%94),29,38,'#fffef060')
  }else{
   line([p,q,[q.x+13,q.y+8]],'#a44c374f',3)
   if(i%5===0)oval(p.x,p.y,9,5,'#af633f','#f9d18a',2)
  }
 }
 if(!wet)return
 for(const h of levels){
  const p=a.find(p=>p.y>=lip(p.x,h))
  if(!p||p===a[0])continue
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
}
export function render(ctx,g){
 c=ctx
 const {x,y,z}=g.cam,half=640/z,tall=360/z
 const visible=p=>Math.abs(p.x-x)<half+330&&Math.abs(p.y-y)<tall+330
 c.save();rect(0,0,1280,720,'#275966')
 c.translate(640,360);c.scale(z,z);c.translate(-x,-y);c.lineJoin=c.lineCap='round'
 const scale=z<.26?.125:z<.72?.5:1,span=512/scale
 c.save()
 if(z<.26){
  const shore=[]
  for(let side=0;side<4;side++)for(let j=0;j<120;j++){
   const u=80*j,v=55+Math.sin(j*.35)*64+Math.cos(j*.86)*35
   shore.push([[u,v],[9600-v,u],[9600-u,9600-v],[v,9600-u]][side])
  }
  for(const [col,w] of [['#367881',390],['#509695',250],['#82c3ae',130],[paper,60]])path(shore,ink,col,w)
  c.clip()
 }
 for(let i=Math.floor((x-half)/span);i<=(x+half)/span;i++)
 for(let j=Math.floor((y-tall)/span);j<=(y+tall)/span;j++)
 c.drawImage(bake(g,i,j,scale),i*span,j*span,span+.5/z,span+.5/z)
 c.restore()
 const active=streams.filter(r=>r.path.some(visible))
 for(const r of active.sort((a,b)=>water(g,a).flow-water(g,b).flow))channel(g,r)
 const id=g.focus??g.hover
 if(id!=null){
  const {branches,future}=preview(g,id)
  for(const r of branches){
   const col=future[r.id].flow?'#66fff4':'#ffe466'
   line(r.path,col+'55',72);line(r.path,col,18)
   c.setLineDash([25,30]);line(r.path,paper,6);c.setLineDash([])
  }
 }
 for(const r of active)if(r.id>=0){
  const wet=!!water(g,r).flow
  boat(point(r,r.boat),false,wet,(r.side?-.48:.48)+(r.dir===-1?Math.PI:0))
  if(r.id===2)boat(point(r,.398,42),false,wet,.6)
 }
 for(const a of g.animals)if(visible(a))fauna(a)
 for(const s of g.sites)if(visible(s))at(s.x,s.y,Math.max(1,Math.min(2.7,.52/z)),()=>{
  const wet=!!g.water[s.channelId].flow
  if(s.kind==='Weir')gate(g,s)
  if(s.kind==='Town')town(g,s,wet)
  if(s.kind==='Ruin')ruin(g,s,wet)
  if(s.kind==='Wonder')for(let i=-1;i<=1;i++)pine(i*40,0,2.1-Math.abs(i)*.7,biome(s.x,s.y))
  if(s.kind==='Lookout'){
   path([[-38,0],[-16,-123],[16,-123],[38,0]],paper,ink,5)
   rect(-28,-117,56,26,gold);rect(-30,-130,60,13,ink);rect(-23,-76,46,23,'#d64931')
  }
 })
 for(const w of g.waves){
  const p=point(w.r,w.t)
  at(p.x,p.y,1,()=>{
   c.rotate(w.r.side?-.55:.55)
   for(let i=0;i<4;i++){
    for(let j=-150;j<=150;j+=12){
     const h=63-j*j/260-i*23+Math.sin(j+g.time*5)*11
     oval(j,h,24,21,i%2?'#5aebde':'#f5ffed')
     oval(j*1.23,h+30+i*14,5,6,paper)
    }
   }
  })
 }
 if(g.p.boat)boat({...g.p,y:g.p.y-(g.drop>g.time?32:0)},true,true,g.p.angle)
 else at(g.p.x,g.p.y,1,()=>{
  oval(6,8,17,8,'#14253466');rect(-9,-20,18,26,ink)
  path([[-18,-4],[0,-48],[18,-4]],'#ed4321',ink,3);oval(0,-36,16,10,gold,ink)
 })
 c.restore()
}
