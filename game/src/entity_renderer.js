import {ink,paper,gold,dist} from './world_blueprint.js'
import {point,rivers} from './river_network.js'
import {localWater} from './hydrology_sim.js'
import {clearLane} from './traversal_and_traffic.js'

export function entities(g,active,visible,draw){
 const {c,oval,path,line,rect,at,paint}=draw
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
 function gate(s){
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
  const d=g.settings[s.id]?1:-1
  path([[d*17,32],[d*88,62],[d*87,33],[d*142,96],[d*51,104],[d*65,82],[d*2,57]],'#fff2aa',ink,5)
 }
 function town(s,wet){
  oval(6,8,150,68,'#995837',ink,4);oval(0,0,150,64,'#f8d789',ink,4)
  for(const [x,y,h] of [[-71,-29,72],[14,-42,102],[83,-10,59],[-20,26,66]]){
   rect(x-31,y-h,64,h,ink);rect(x-27,y-h,56,h-4,paper);rect(x+9,y-h,19,h-4,'#d99953')
   path([[x-41,y-h],[x-6,y-h-42],[x+36,y-h-35],[x+43,y-h]],wet?'#e04a26':'#99604c',ink,5)
   rect(x-12,y-32,16,32,ink);rect(x+13,y-41,9,13,ink)
  }
  gear(s.bankOffset>0?-112:112,15,46,rivers[s.channelId].wheel)
 }
 function ruin(s,wet){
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
   const step=g.dials[s.id]||0
   for(const x of [-78,78])gear(x,9,22,step)
   if(!g.relics[s.id]){
    path([[0,-39],[16,-15],[0,5],[-16,-15]],'#ef5527',ink,4)
    oval([-78,78,0][step],4,34,34,null,paper,5)
   }
  }
 }
 function wonder(s){
  oval(6,8,92,28,'#15373855')
  if(/Tree|Canopy|Pines|Willow/.test(s.name)){
   for(const x of [-50,50,0]){
    const y=-128+Math.abs(x)
    line([[x,0],[x-10,y]],ink,17)
    oval(x,y,57,54,'#165653',ink,5);oval(x-10,y-17,47,39,'#81be58')
    for(const i of [-24,0,22])line([[x+i,y],[x+i,y+65]],'#447844',5)
   }
  }else if(/Bud|Bloom|Reeds|Shell/.test(s.name)){
   for(let i=-3;i<=3;i++)at(0,0,1,()=>{
    c.rotate(i*.41)
    path([[-18,-24],[0,-158],[22,-39],[0,0]],i%2?'#ed5535':gold,ink,5)
    line([[0,-25],[0,-101]],paper,4)
   })
   oval(0,-18,40,32,gold,ink,6)
  }else if(/Fan|Pumice|White/.test(s.name)){
   for(const d of [-1,1])path([[d*25,0],[d*40,-91],[d*76,-132],[d*100,0]],'#b07352',ink,6)
   path([[-106,-115],[0,-156],[106,-115],[63,-70],[0,-99],[-63,-70]],paper,ink,6)
  }else for(const x of [-59,59,0]){
   const y=-183+Math.abs(x)
   path([[x-36,0],[x-24,y+30],[x,y],[x+31,y+38],[x+35,0]],s.name==='Copper Needle'?'#dd7343':'#8ab9bc',ink,6)
   path([[x-24,-9],[x-21,y+33],[x,y+6],[x+4,-24]],paper)
  }
 }
 function lookout(s){
  oval(6,8,75,21,'#17273366')
  if(/Shrine|Gong|Bell/.test(s.name)){
   for(const x of [-51,36])rect(x,-110,15,114,ink)
   path([[-83,-90],[0,-151],[83,-90]],'#d7542b',ink,6)
   rect(-68,-90,136,10,gold);oval(0,-47,33,33,gold,ink,6);oval(0,-47,11,11,'#b95a31')
  }else if(/Watch|Beacon|Spires/.test(s.name)){
   for(const x of [-43,43])line([[x,0],[-x,-94],[x,-94],[x,0]],ink,11)
   rect(-65,-112,130,31,'#b6703b');rect(-68,-115,136,9,ink)
   line([[0,-115],[0,-192]],ink,7);path([[0,-190],[63,-168],[0,-149]],'#f1411a',ink,4)
  }else{
   path([[-38,0],[-16,-123],[16,-123],[38,0]],paper,ink,5)
   rect(-28,-117,56,26,gold);rect(-30,-130,60,13,ink);rect(-23,-76,46,23,'#d64931')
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
  const {type,i}=a.s
  at(a.x,a.y,1.12,()=>{
   const color=['#ac582f',paper,'#f9d670','#ec6337'][type],stride=Math.sin(a.phase)*5
   oval(5,7,15,5,'#19344055')
   if(type===1){
    const neck=[19,17,15,4,6,12,20,3,7][i]
    oval(0,0,13,6,color,ink,2)
    line([[8,0],[7,-neck],[14,-neck]],ink,5)
    line([[14,-neck],[21+i,-neck+(i===5?7:0)]],gold,i===8?6:3)
    for(const d of [-1,1])line([[0,0],[14*d,-11],[d*(20+i),-7+stride-(a.alarm?10:0)]],ink,4)
   }else if(type===2){
    const len=[17,15,11,18,22,14,26,15,19][i]
    if(i===3){
     line([[-29,6],[-15,-1],[8,1]],'#683f2c',8);oval(12,-4,7,7,'#915134',ink,2)
    }else{
     path([[-len+3,0],[-len-9,-7+stride],[-len-9,8+stride]],color,ink,2)
     oval(0,0,len,i===6?3:5+i%4,color,ink,2)
     if(i!==6)path([[-6,-5],[i-6,-14],[5,-5]],ink)
     oval(len-5,-1,2,2,ink)
    }
   }else{
    const shell=type===0&&(i===7||i===4),short=type===3&&[3,6,8].includes(i)
    for(const d of [-1,1])line([[d*7,0],[d*(short?16:9)+stride,short?4:11]],ink,4)
    if(type===3||[3,8].includes(i)){
     if(!short)line([[-9,0],[-17-i,stride],[-31-i,0]],ink,4)
     if(i===8)for(const d of [-1,1])oval(d*14,-7,6,5,color,ink,2)
    }else if(!shell){
     line([[-8,0],[-20,-3-i]],ink,i===0?9:4)
     for(const d of [-1,1])line([[12,-6],[12+d*5,-[14,24,28,8,8,17,16][i]]],ink,i===2?2:5)
    }
    oval(0,0,short?9:14,shell?11:4+i%4,shell?'#808744':color,ink,2)
    oval(13,-3,5,5,color,ink,2)
    if(shell)line([[-8,-4],[0,-8],[8,-4]],gold,3)
   }
  })
 }
 const scale=Math.max(1,Math.min(2.2,.46/g.cam.z))
 for(const r of active)for(const {t,dir} of r.convoy||[]){
  if(t==null||!clearLane(g,r,t,scale))continue
  const p=point(r,t),next=point(r,t+.003)
  if(dist(p,g.p)>185)boat(p,false,!!localWater(g,r,t).flow,Math.atan2(p.x-next.x,next.y-p.y)+(dir===-1?Math.PI:0))
 }
 for(const a of g.animals)if(visible(a))fauna(a)
 for(const s of g.sites)if(visible(s))at(s.x,s.y,scale,()=>{
  const wet=!!localWater(g,rivers[s.channelId],s.t).flow
  if(s.kind==='Weir')gate(s)
  if(s.kind==='Town')town(s,wet)
  if(s.kind==='Ruin')ruin(s,wet)
  if(s.kind==='Wonder')wonder(s)
  if(s.kind==='Lookout')lookout(s)
 })
 for(const w of g.waves){
  if(!w.t)continue
  const p=point(w.r,w.t),ahead=point(w.r,w.t+.002)
  at(p.x,p.y,1,()=>{
   c.rotate(Math.atan2(p.x-ahead.x,ahead.y-p.y))
   for(let i=0;i<4;i++)for(let j=-121;j<=121;j+=11){
    const h=57-j*j/260-i*19+Math.sin(j*.21+g.time*5)*9
    oval(j,h,17,16+Math.cos(j)*6,i%2?'#5aebde':'#f5ffed')
    oval(j*1.17,h+31+Math.sin(j)*14,4,5,paper)
   }
  })
 }
 if(g.p.boat)boat({...g.p,y:g.p.y-(g.drop>g.time?32:0)},true,true,g.p.angle)
 else{
  if(g.moored){
   if(dist(g.moored,g.p)<260)line([g.moored,g.p],ink,5)
   boat(g.moored,true,false,g.moored.angle)
  }
  at(g.p.x,g.p.y,Math.max(1,Math.min(2,.78/g.cam.z)),()=>{
   oval(6,8,22,8,'#14253466')
   for(const x of [-10,4])rect(x,-16,7,23,ink)
   path([[-20,-7],[0,-48],[18,-7]],'#ed4321',ink,3)
   line([[14,-22],[22,-24],[24,4]],ink,4)
   oval(0,-35,12,12,paper,ink);oval(0,-45,19,8,gold,ink)
   oval(0,-49,11,8,gold,ink)
  })
 }
}
