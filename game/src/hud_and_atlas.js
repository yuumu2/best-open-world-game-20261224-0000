import {ink,paper,gold,biomes,shore,clamp,dist,biome} from './world_blueprint.js'
import {rivers,forks,streams,point} from './river_network.js'
import {factions,contracts,standing,objective as job} from './quest_contracts.js'
import {front,water,localWater} from './hydrology_sim.js'
import {species} from './species_registry.js'
import {preview} from './weir_decisions.js'
export function census(g){
 return [[biomes,'Biomes'],[forks,'Weirs'],[rivers,'Channels'],[g.sites,'Landmarks'],[species,'Species'],[contracts,g.shot?'Quests':'Contracts']].map(([a,n])=>a.length+' '+n).join(g.shot?'  ·  ':'     ◆     ')
}
export function hud(c,g){
 const {shot,cam,p}=g
 const box=(x,y,w,h,color=ink+'ef')=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function text(str,x,y,sz=18,col=paper,align='left',face='sans-serif'){
  c.fillStyle=col;c.textAlign=align;c.font='bold '+(shot?Math.max(30,sz):sz)+'px '+face;c.fillText(str,x,y)
 }
 function tag(str,x,y,col=paper,sz=18){
  if(shot)sz=Math.max(30,sz)
  c.font='bold '+sz+'px sans-serif'
  const w=24+Math.ceil(c.measureText(str).width)
  x=clamp(x,8+w/2,1272-w/2)
  box(x-w/2,y-sz-6,w,sz+15);text(str,x,y,sz,col,'center')
 }
 function map(x,y,w){
  c.save();c.translate(x,y);box(-4,-4,w+8,w+8,ink);box(0,0,w,w,'#518388')
  const k=w/9600
  c.beginPath()
  for(const [a,b] of shore)c.lineTo(a*k,b*k)
  c.closePath();c.fillStyle='#f3dfae';c.fill();c.strokeStyle=ink;c.lineWidth=2;c.stroke()
  for(const r of streams){
   const known=r.id<0||g.surveyed[r.id],wet=water(g,r).flow
   c.beginPath()
   for(const v of r.path)c.lineTo(v.x*k,v.y*k)
   c.strokeStyle=known?wet&&front(g,r)===1?'#087e96':'#bc754b':'#9c8868'
   c.lineWidth=known?Math.max(4,w/100):2
   c.setLineDash(known?[]:[4,4]);c.stroke()
   if(known&&wet&&front(g,r)<1){
    c.beginPath()
    for(const v of r.path.slice(0,Math.floor(front(g,r)*120)+1))c.lineTo(v.x*k,v.y*k)
    const tip=point(r,front(g,r));c.lineTo(tip.x*k,tip.y*k)
    c.strokeStyle='#087e96';c.stroke()
   }
  }
  c.setLineDash([])
  for(const f of forks){
   box(f.x*k-3,f.y*k-3,6,6,g.set[f.id]?'#b0631f':ink)
   if(w>300)text(f.name,f.x*k,f.y*k-10,18,ink,'center')
  }
  for(const s of g.sites)if(g.visited[s.id]&&w>300)box(s.x*k-2,s.y*k-2,5,5,'#a3572c')
  box(p.x*k-7,p.y*k-7,14,14,paper);box(p.x*k-5,p.y*k-5,10,10,'#ef381a')
  c.restore()
 }
 const count=Object.keys(g.set).length
 const needKey=!g.keys&&!forks.some(f=>!g.set[f.id]&&g.unlocked[f.id])
 const candidates=needKey?g.sites.filter(s=>['Town','Lookout'].includes(s.kind)&&!g.visited[s.id]):[]
 const target=(candidates.length?candidates:forks.filter(f=>!g.set[f.id])).sort((a,b)=>dist(a,p)-dist(b,p))[0]
 const objective=g.charter?'Charter sealed   •   R  Records':count+'/5 weirs   ·   '+g.score+'/100 prestige   /   '+(target?target.name+'  '+Math.round(dist(target,p)/10)+' m':'')
 const sheet=g.record||shot==='continent'
 const redgap=g.focus===1||g.ride?.r.id===2
 if(shot==='cover'){
  box(25,-14,538,141)
  box(25,-14,8,141,gold)
  text('WATERSHED',52,58,64,paper,'left','Georgia, serif')
  text('GREAT CONFLUENCE',53,103,32,gold)
 }else if(redgap&&!sheet&&!g.atlas){
  if(shot){
   box(24,-16,384,111)
   text('Redgap Fork',45,36,45,paper,'left','Georgia, serif')
   text(g.focus===1?'Diversion preview':'Surge in progress',46,76,30,gold)
  }else{
   box(28,26,330,78)
   text('REDGAP',46,67,34,paper,'left','Georgia, serif')
   text(g.focus===1?'01    /    DIVERSION PREVIEW':'02    /    SURGE IN PROGRESS',48,92,18,gold)
  }
  for(const s of [g.sites[10],g.sites[22]]){
   const wet=localWater(g,rivers[s.channelId],s.t).flow
   const x=640+(s.x-cam.x)*cam.z,y=360+(s.y-cam.y)*cam.z
   if(shot){
    const town=s.kind==='Town'
    tag((town?'Red Quay':'Observatory')+' · '+(town?wet?'Open':'Stranded':wet?'Flooded':'Exposed'),town?192:1070,y-116)
   }else if(x>0&&x<1280&&y>150&&y<665)tag(s.name.toUpperCase()+'  •  '+(s.kind==='Town'?wet?'OPEN':'STRANDED':wet?'FLOODED':'EXPOSED'),x+(s.kind==='Town'?-80:35),y-116)
  }
  if(!shot)tag(objective,640,48)
 }else if(!shot&&!sheet&&!g.atlas){
  box(16,16,640,100)
  text('CHARTER    /    '+(needKey&&target&&!g.charter?'Find a key at '+target.name+'   ·   '+Math.round(dist(target,p)/10)+' m':objective),32,43,18)
  text('◆  '+g.keys+' keys     M  Atlas     V  Vista     R  Records     WASD  Move',32,73,18,gold)
  text('Q   /   '+job(g),32,102,18)
  if(target&&!g.charter){
   const angle=Math.atan2(target.y-p.y,target.x-p.x)
   c.save();c.translate(628,40);c.rotate(angle);c.fillStyle=gold;c.beginPath()
   c.moveTo(12,0);c.lineTo(-9,8);c.lineTo(-5,0);c.lineTo(-9,-8);c.fill();c.restore()
  }
  tag(biomes[biome(p.x,p.y)][0].toUpperCase(),1160,271)
  if(cam.z>.28)for(const s of g.sites){
   const x=640+(s.x-cam.x)*cam.z,y=360+(s.y-cam.y)*cam.z
   if(x>60&&x<1220&&y>90&&y<610)tag(s.name+(s.kind==='Weir'?'  ◆':s.kind==='Town'&&!g.visited[s.id]?'  + KEY':''),x,y+80*cam.z)
  }
 }
 if(shot==='cover'||sheet){
  const x=shot==='cover'?1204:66,y=96
  c.save();c.translate(x,y)
  c.beginPath();c.arc(0,0,35,0,Math.PI*2);c.fillStyle=ink;c.fill()
  c.lineWidth=2;c.strokeStyle=paper;c.stroke()
  for(let i=0;i<8;i++){
   const h=i%2?24:45
   c.beginPath();c.moveTo(-6,0);c.lineTo(0,-h);c.lineTo(6,0);c.fillStyle=i===0?'#ff643b':paper;c.fill()
   c.rotate(Math.PI/4)
  }
  c.restore();text('N',x,y-51,shot?30:16,sheet?paper:ink,'center','serif')
 }
 if(sheet&&cam.z<.1){
  const project=v=>[640+(v.x-cam.x)*cam.z,360+(v.y-cam.y)*cam.z]
  c.save()
  c.beginPath()
  for(const v of g.route)c.lineTo(...project(v))
  const [px,py]=project(p)
  c.lineTo(px,py);c.strokeStyle=ink;c.lineWidth=7;c.stroke()
  c.setLineDash([10,6]);c.lineWidth=4;c.strokeStyle='#fff2a9';c.stroke();c.restore()
  const anchors=[[4550,680],[3440,2270],[3450,5130],[5800,3540],[8310,4430],[4750,8580],[990,3400]]
  biomes.forEach(([name],i)=>{
   const [x,y]=project({x:anchors[i][0],y:anchors[i][1]})
   tag(shot?name:name.toUpperCase(),x,y)
  })
  for(const [radius,col] of [[21,ink],[17,paper],[11,'#ec4126']]){
   c.beginPath();c.arc(px,py,radius,0,Math.PI*2);c.fillStyle=col;c.fill()
  }
 }
 if(!sheet&&!g.atlas&&(!shot||shot==='transform'))map(1048,22,210)
 if(g.focus!=null&&!sheet&&!g.atlas){
  const id=g.focus
  for(let side=0;side<2;side++){
   const x=side?660:174,r=rivers[id*2+side],now=g.water[r.id].state
   const {future}=preview(g,id,side),current=g.settings[id]===side
   if(shot){
    const left=side?652:36
    const price=current?'Free · current':g.unlocked[id]?'Free':'1 key'
    box(left,597,592,94);box(left,597,592,6,side?'#ffcd55':'#65fbe4')
    text(side?'2   East':'1   West',left+20,638,30)
    text(price,left+572,638,30,gold,'right')
    const color=side?'#ffdf7b':'#89fff1'
    text(now,left+20,677,30,color)
    const arrow=left+37+c.measureText(now).width
    c.save();c.strokeStyle=color;c.lineWidth=4;c.beginPath()
    c.moveTo(arrow,666);c.lineTo(arrow+34,666)
    c.moveTo(arrow+23,655);c.lineTo(arrow+34,666);c.lineTo(arrow+23,677)
    c.stroke();c.restore()
    text(future[r.id].state,arrow+52,677,30,color)
    continue
   }
   const title=(side?'[ 2 ]   EAST':'[ 1 ]   WEST')+'   /   '+r.role
   const detail=now+' → '+future[r.id].state+'   •   '+(current?'CURRENT':g.unlocked[id]?'FREE':'1 KEY')
   c.font='bold 18px sans-serif'
   const width=Math.max(446,Math.ceil(Math.max(c.measureText(title).width,c.measureText(detail).width))+34)
   box(x,597,width,78);box(x,597,width,4,side?'#ffcd55':'#65fbe4')
   text(title,x+17,629,18)
   text(detail,x+17,658,18,gold)
  }
 }else if(g.hint&&!shot&&!sheet&&!g.atlas&&!(g.deltaUntil>g.time))tag(g.hint,640,637)
 if(!sheet&&!g.atlas){
  if(g.deltaUntil>g.time&&g.focus==null)tag('+  '+(shot?g.delta:g.delta.toUpperCase()),640,shot?674:641,gold)
  else if(g.until>g.time&&!shot)tag(g.message,640,155,gold)
  if(g.discoveryUntil>g.time&&!shot)tag(g.discovery,640,198)
 }
 if(g.atlas&&!sheet){
  map(340,58,600)
  tag(objective,640,35)
  biomes.forEach(([name],i)=>tag(name,166,170+i*54))
 }
 if(g.record){
  const bars=standing(g)
  const rows=[['Weirs set',count,forks],['Landmarks',Object.keys(g.visited).length,g.sites],['Species',Object.keys(g.seen).length,species],['Contracts',Object.keys(g.done).length,contracts]]
  if(shot){
   box(831,-18,430,705,'#102e34ef')
   box(831,-18,430,7,gold)
   text('Charter sealed',853,39,41,paper,'left','Georgia, serif')
   text(g.score+' / 100 prestige',855,81,32,gold)
   factions.forEach((name,i)=>{
    const y=138+i*62
    text(name,855,y,30)
    text(bars[i]+' pts',1236,y,30,gold,'right')
    box(855,y+12,381,10,'#49605c')
    box(855,y+12,381*Math.min(1,bars[i]/6),10,['#57d7d6','#ed9960','#ffca4f','#aedd78'][i])
   })
   rows.forEach(([name,value,list],i)=>{
    text(name,855,396+i*43,30)
    text(value+' / '+list.length,1236,396+i*43,30,paper,'right')
   })
   box(854,555,384,61,gold)
   text('Continue Roaming',1046,597,31,ink,'center')
   text('New Charter',1046,660,30,paper,'center')
  }else{
  box(872,20,386,650,'#102e34eb')
  box(872,20,386,5,gold)
  text('THE CHARTER',898,79,36,paper,'left','Georgia, serif')
  text((g.charter?'SEALED':'IN PROGRESS')+'   /   '+g.score+' PRESTIGE',900,110,18,gold)
  factions.forEach((name,i)=>{
   const y=155+i*60
   text(name,900,y,19);text(bars[i]+' pts',1226,y,18,gold,'right')
   box(900,y+12,326,9,'#49605c');box(900,y+12,326*Math.min(1,bars[i]/6),9,['#57d7d6','#ed9960','#ffca4f','#aedd78'][i])
  })
  rows.forEach(([n,v,a],i)=>{text(n,900,397+29*i);text(v+'  /  '+a.length,1226,397+29*i,18,paper,'right')})
  const [task,need]=job(g).split('   ·   ')
  text('Q   '+task,900,513,18,gold)
  if(need)text(need,900,537,18)
  box(900,552,326,44,gold);text('Continue Roaming',1063,580,18,ink,'center')
  text(g.reset?'Confirm New Charter':'New Charter',1063,635,18,paper,'center')
  }
 }
 if(shot){
  box(0,704,1280,56,'#112e34fa')
  c.fillStyle=paper;c.textAlign='center';c.font='bold 30px sans-serif'
  c.fillText(census(g),640,742,1248)
 }else{
  box(0,685,1280,35,'#112e34ed')
  text(census(g),640,710,20,paper,'center')
 }
}
