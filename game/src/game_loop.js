import {size,clamp,dist,cliff,states,inland,biomes} from './world_blueprint.js'
import {rivers,forks,point,nearest} from './river_network.js'
import {solve,advance} from './hydrology_sim.js'
import {travel,traffic} from './traversal_and_traffic.js'
import {ecology,explore,puzzles} from './ecology_and_ruins.js'
import {pivot} from './weir_decisions.js'
import {progress,contracts} from './quest_contracts.js'
import {render} from './terrain_renderer.js'
import {hud} from './hud_and_atlas.js'
import {audio} from './sound_engine.js'
import {species} from './species_registry.js'
function validate(g){
 const lines=[]
 function check(label,ok){
  const msg=(ok?'PASS ':'FAIL ')+label
  lines.push(msg);console.log(msg)
 }
 check('acyclic',rivers.every(r=>r.b.id==null||r.b.id>r.a.id))
 const reachable=new Set()
 for(let i=0;i<2**forks.length;i++)solve(forks.map(f=>i>>f.id&1)).forEach(w=>reachable.add(w.state))
 check('water states',states.every(s=>reachable.has(s)))
 check('fork vertices',forks.every(f=>rivers.filter(r=>r.a===f).length===2&&dist(g.sites[f.id],f)===0))
 check('channel placement',g.sites.every(s=>dist(s,point(rivers[s.channelId],s.t,s.bankOffset))<.01&&(s.kind==='Weir'||nearest(s).d>150)))
 check('cliff clearance',g.sites.every(s=>!cliff(s,90)))
 check('inland landmarks',g.sites.every(s=>inland(s)))
 check('census',[biomes,forks,rivers,g.sites,species,contracts].every((list,i)=>list.length===[7,10,20,64,36,24][i]))
 document.querySelector('#status').textContent=lines.join('\n')
}
function stage(g){
 const cover=g.shot==='cover',wide=g.shot==='continent'
 g.time=3.5
 if(cover||wide)g.settings[1]=0
 if(cover){
  g.settings[4]=1
  g.unlocked[4]=true
 }
 g.water=solve(g.settings)
 g.cam=cover?{x:3050,y:4360,z:.37}:wide?{x:7980,y:5000,z:.075}:{x:4800,y:1810,z:.42}
 if(g.shot==='decision'){
  g.focus=1
  g.moored={...point(rivers[3],.084),r:3,t:.084,angle:-.78}
  Object.assign(g.p,point(rivers[3],.084,-226),{boat:false})
 }
 if(cover||g.shot==='transform'){
  pivot(g,cover?4:1,0)
  advance(g,g.ride.r.distance[cover?37:46]/550)
  travel(g,0,0,0)
 }
 for(const i of [1,2,3,8,9,10])g.surveyed[i]=true
 if(wide){
  for(const f of forks.slice(0,6))g.set[f.id]=g.unlocked[f.id]=true
  for(const s of g.sites.slice(0,42))g.visited[s.id]=true
  for(const s of species.filter((_,i)=>i%4!==3))g.seen[s.name]=true
  for(const s of g.sites.filter(s=>s.kind==='Ruin').slice(0,5)){
   g.dials[s.id]=2;g.relics[s.id]=true
  }
  g.route=[...rivers[3].path,...rivers[10].path,...rivers[9].path.slice().reverse(),
   ...rivers[8].path,...rivers[14].path.slice(0,29)]
  Object.assign(g.p,g.route.at(-1))
  progress(g)
 }
}
function controls(g,canvas){
 const pos=e=>{
  const b=canvas.getBoundingClientRect()
  return [(e.clientX-b.left)*1280/b.width,(e.clientY-b.top)*720/b.height]
 }
 function hit(x,y){
  const {x:a,y:b,z}=g.cam
  return forks.find(f=>dist({x:a+(x-640)/z,y:b+(y-360)/z},f)<175)
 }
 canvas.onpointermove=e=>{
  g.hover=hit(...pos(e))?.id
  canvas.style.cursor=g.hover!=null||g.record||g.focus!=null?'pointer':'default'
 }
 canvas.onpointerdown=e=>{
  g.sound()
  const [x,y]=pos(e)
  if(g.record){
   if(x>900&&x<1226&&y>=552&&y<597)g.record=false
   if(x>900&&x<1226&&y>604&&y<657){
    if(g.reset){try{localStorage.removeItem(g.slot)}catch{}location.reload()}
    g.reset=true
   }
   return
  }
  if(g.atlas){g.atlas=false;return}
  if(g.focus!=null&&y>590&&y<680){
   if(x>174&&x<620)pivot(g,g.focus,0)
   if(x>660&&x<1106)pivot(g,g.focus,1)
   return
  }
  const f=hit(x,y)
  if(f&&dist(f,g.p)<280)g.focus=f.id
  else if(f)g.say('Move closer to '+f.name)
  else g.walk={x:g.cam.x+(x-640)/g.cam.z,y:g.cam.y+(y-360)/g.cam.z}
 }
 window.onkeydown=e=>{
  const k=e.key.toLowerCase()
  if(e.repeat)return
  g.sound();g.held[k]=true
  if(k==='escape'){g.focus=null;g.record=g.atlas=g.reset=false}
  if(k==='r'){g.record=!g.record;g.reset=false}
  if(k==='q')g.job=((g.job??contracts.findIndex(q=>!g.done[q.id]))+1)%contracts.length
  if(g.record)return
  if(k==='m'){g.atlas=!g.atlas;g.focus=null}
  if(k==='v')g.zoom=g.zoom===1?.43:1
  if(k==='e'){g.walk=null;explore(g,true)}
  if(g.focus!=null&&(k==='1'||k==='2'))pivot(g,g.focus,+k-1)
 }
 window.onkeyup=e=>g.held[e.key.toLowerCase()]=false
 window.onblur=()=>g.held={}
 canvas.onwheel=e=>{e.preventDefault();g.zoom=clamp(g.zoom*Math.exp(-e.deltaY*.001),.32,1.3)}
}
export function start(g,canvas,checks){
 const ctx=canvas.getContext('2d')
 g.say=msg=>{g.message=msg;g.until=g.time+3}
 audio(g)
 if(g.shot)g.sound=()=>{}
 if(checks)validate(g)
 if(g.shot)stage(g)
 else{
  Object.assign(g.cam,{x:g.p.x,y:g.p.y})
  controls(g,canvas)
 }
 let last=0,saved=0
 function frame(ms){
  const dt=Math.min(.05,(ms-last)/1000)
  last=ms
  if(!g.shot&&!g.record&&!g.atlas){
   g.time+=dt
   traffic(g,dt)
   const k=g.held
   let x=+(!!(k.d||k.arrowright))-!!(k.a||k.arrowleft)
   let y=+(!!(k.s||k.arrowdown))-!!(k.w||k.arrowup)
   if(x||y)g.walk=null
   if(g.walk){
    if(dist(g.walk,g.p)<15)g.walk=null
    else{x=g.walk.x-g.p.x;y=g.walk.y-g.p.y}
   }
   if(g.focus==null)travel(g,dt,x,y)
   else g.walk=null
   if(!g.route.length||dist(g.route.at(-1),g.p)>100){
    g.route.push({x:g.p.x,y:g.p.y})
    if(g.route.length>1500)g.route.shift()
   }
   explore(g,false);puzzles(g);progress(g);g.ambient()
   if(ms-saved>2000){
    saved=ms
    const data={}
    for(const key of 'p route settings unlocked set keys visited seen dials relics chains surveyed done charter score'.split(' '))data[key]=g[key]
    try{localStorage.setItem(g.slot,JSON.stringify(data))}catch{}
   }
  }
  if(!g.shot){
   const z=g.record?.069:g.atlas?.069:g.focus!=null?.42:g.zoom
   const mix=1-Math.exp(-dt*6)
   g.cam.z+=(z-g.cam.z)*mix
   for(const key of ['x','y']){
    const target=g.record?(key==='x'?7600:4980):g.atlas?size/2:g.focus!=null?forks[g.focus][key]+(key==='y'?560:0):g.p[key]
    g.cam[key]+=(target-g.cam[key])*mix
   }
  }else traffic(g,0)
  ecology(g,dt)
  ctx.save()
  if(g.shot)ctx.translate(0,40)
  render(ctx,g);hud(ctx,g)
  ctx.restore()
  if(!g.shot)requestAnimationFrame(frame)
 }
 frame(0)
}
