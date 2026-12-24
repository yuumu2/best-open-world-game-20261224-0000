import {ink,paper,gold,biomes,states,dist} from './world_blueprint.js'
import {rivers,forks} from './river_network.js'
import {factions,contracts,standing} from './quest_contracts.js'
import {species} from './species_registry.js'
import {preview} from './weir_decisions.js'
export function census(g){
 return [[biomes,'Biomes'],[forks,'Weirs'],[rivers,'Channels'],[g.sites,'Landmarks'],[species,'Species'],[contracts,'Contracts']].map(([a,n])=>a.length+' '+n).join('     ◆     ')
}
export function hud(c,g){
 const {shot,cam,p}=g
 const box=(x,y,w,h,color=ink+'ef')=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function text(str,x,y,sz=15,col=paper,align='left',face='sans-serif'){
  c.fillStyle=col;c.textAlign=align;c.font='bold '+sz+'px '+face;c.fillText(str,x,y)
 }
 function tag(str,x,y,col=paper){
  const w=16+str.length*8.4
  box(x-w/2,y-18,w,27);text(str,x,y+1,13,col,'center')
 }
 function map(x,y,w){
  c.save();c.translate(x,y);box(-4,-4,w+8,w+8,ink);box(0,0,w,w,'#f3dfae')
  const k=w/9600
  for(const r of rivers){
   const known=g.surveyed[r.id],wet=g.water[r.id].flow
   c.beginPath()
   for(const v of r.path)c.lineTo(v.x*k,v.y*k)
   c.strokeStyle=known?wet?'#087e96':'#bc754b':'#9c8868'
   c.lineWidth=known?Math.max(2,w/90):1.5
   c.setLineDash(known?[]:[3,4]);c.stroke()
  }
  c.setLineDash([])
  for(const f of forks){
   box(f.x*k-3,f.y*k-3,6,6,g.set[f.id]?'#b0631f':ink)
   if(w>300)text(f.name,f.x*k,f.y*k-10,13,ink,'center')
  }
  for(const s of g.sites)if(g.visited[s.id]&&w>300)box(s.x*k-2,s.y*k-2,5,5,'#a3572c')
  box(p.x*k-4,p.y*k-4,9,9,'#ef381a')
  c.restore()
 }
 const count=Object.keys(g.set).length
 const needKey=!g.keys&&!forks.some(f=>!g.set[f.id]&&g.unlocked[f.id])
 const candidates=needKey?g.sites.filter(s=>['Town','Lookout'].includes(s.kind)&&!g.visited[s.id]):[]
 const target=(candidates.length?candidates:forks.filter(f=>!g.set[f.id])).sort((a,b)=>dist(a,p)-dist(b,p))[0]
 const objective=g.charter?'Charter sealed   •   R  Records':count+'/5 weirs   ·   '+g.score+'/100 prestige   /   '+(target?target.name+'  '+Math.round(dist(target,p)/10)+' m':'')
 if(shot==='cover'){
  box(30,28,415,112)
  box(30,28,6,112,gold)
  text('WATERSHED',52,92,54,paper,'left','Georgia, serif')
  text('大 陸 の 水 門     /     GREAT CONFLUENCE',55,121,15,gold)
 }else if(shot==='decision'||shot==='transform'){
  box(28,26,310,75)
  text('REDGAP',46,67,34,paper,'left','Georgia, serif')
  text(shot==='decision'?'01    /    DIVERSION PREVIEW':'02    /    SURGE IN PROGRESS',48,89,13,gold)
  tag('RED QUAY  •  '+(g.water[2].flow?'OPEN':'STRANDED'),192,567)
  tag('OBSERVATORY  •  '+(g.water[3].flow?'FLOODED':'EXPOSED'),866,496)
 }else if(!shot){
  box(16,16,510,67)
  text('CHARTER    /    '+(needKey&&target&&!g.charter?'Find a key at '+target.name+'   ·   '+Math.round(dist(target,p)/10)+' m':objective),32,42,16)
  text('◆  '+g.keys+' keys     M  Atlas     V  Vista     R  Records     WASD  Move',32,68,14,gold)
  if(target&&!g.charter){
   const angle=Math.atan2(target.y-p.y,target.x-p.x)
   c.save();c.translate(498,50);c.rotate(angle);c.fillStyle=gold;c.beginPath()
   c.moveTo(12,0);c.lineTo(-9,8);c.lineTo(-5,0);c.lineTo(-9,-8);c.fill();c.restore()
  }
  if(cam.z>.28)for(const s of g.sites){
   const x=640+(s.x-cam.x)*cam.z,y=360+(s.y-cam.y)*cam.z
   if(x>60&&x<1220&&y>90&&y<610)tag(s.name+(s.kind==='Weir'?'  ◆':s.kind==='Town'&&!g.visited[s.id]?'  + KEY':''),x,y+80*cam.z)
  }
 }
 if(shot==='cover'||shot==='continent'){
  const x=shot==='cover'?1204:66,y=96
  c.save();c.translate(x,y)
  c.beginPath();c.arc(0,0,35,0,Math.PI*2);c.fillStyle=ink;c.fill()
  c.lineWidth=2;c.strokeStyle=paper;c.stroke()
  for(let i=0;i<8;i++){
   const h=i%2?24:45
   c.beginPath();c.moveTo(-6,0);c.lineTo(0,-h);c.lineTo(6,0);c.fillStyle=i===0?'#ff643b':paper;c.fill()
   c.rotate(Math.PI/4)
  }
  c.restore();text('N',x,y-51,16,ink,'center','serif')
 }
 if(shot==='continent'){
  for(const [name,x,y] of [['GLACIER CROWN',504,47],['REDGAP',403,198],['STEAM CALDERA',756,253],['EMERALD REACH',394,383],['BRASS DELTA',512,628]])tag(name,x,y)
 }
 if(!shot||shot==='transform')map(1104,25,150)
 if(g.focus!=null){
  const id=g.focus,{future}=preview(g,id)
  for(let side=0;side<2;side++){
   const x=side?660:174,r=rivers[id*2+side],now=g.water[r.id].state
   box(x,597,446,78);box(x,597,446,4,side?'#ffcd55':'#65fbe4')
   text((side?'[ 2 ]   EAST':'[ 1 ]   WEST')+'     /     '+r.role,x+17,629,18)
   text(now+'  →  '+future[r.id].state+'    •    '+(g.unlocked[id]?'FREE':'1 KEY')+(g.settings[id]===side?'    •    CURRENT':''),x+17,656,14,gold)
  }
 }else if(g.hint&&!shot)tag(g.hint,640,637)
 if(shot==='transform')tag('+  RED QUAY ONLINE     /     GOLDEN VAULT REVEALED',640,641,gold)
 else if(g.until>g.time&&!shot)tag(g.message,640,117,gold)
 if(g.atlas)map(340,58,600)
 if(g.record){
  box(872,20,386,650,'#102e34eb')
  box(872,20,386,5,gold)
  text('THE CHARTER',898,79,36,paper,'left','Georgia, serif')
  text((g.charter?'SEALED':'IN PROGRESS')+'     /     '+g.score+' PRESTIGE',900,110,14,gold)
  const bars=standing(g)
  factions.forEach((name,i)=>{
   const y=155+i*60
   text(name,900,y,17);text(bars[i]+' pts',1226,y,14,gold,'right')
   box(900,y+12,326,9,'#49605c');box(900,y+12,326*Math.min(1,bars[i]/6),9,['#57d7d6','#ed9960','#ffca4f','#aedd78'][i])
  })
  const rows=[['Weirs set',count,forks],['Landmarks',Object.keys(g.visited).length,g.sites],['Species',Object.keys(g.seen).length,species],['Contracts',Object.keys(g.done).length,contracts]]
  rows.forEach(([n,v,a],i)=>{text(n,900,404+31*i);text(v+'  /  '+a.length,1226,404+31*i,16,paper,'right')})
  const q=contracts.find(q=>!g.done[q.id])
  if(q)text('Next  ·  '+factions[q.f]+'  '+q.need+' pts + '+q.need*2+' sites',900,534,13,gold)
  box(900,552,326,44,gold);text('Continue Roaming',1063,580,18,ink,'center')
  text(g.reset?'Confirm New Charter':'New Charter',1063,635,16,paper,'center')
 }
 box(0,685,1280,35,'#112e34ed')
 text(census(g),640,708,15,paper,'center')
}
