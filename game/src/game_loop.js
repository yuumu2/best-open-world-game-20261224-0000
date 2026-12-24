import {size,clamp,dist,cliff,states} from './world_blueprint.js'
import {rivers,forks,point,nearest} from './river_network.js'
import {solve,water} from './hydrology_sim.js'
import {travel,traffic} from './traversal_and_traffic.js'
import {ecology,explore,puzzles} from './ecology_and_ruins.js'
import {pivot} from './weir_decisions.js'
import {progress} from './quest_contracts.js'
import {render} from './terrain_renderer.js'
import {hud} from './hud_and_atlas.js'
function audio(g){
 let ac,filter,gain
 g.sound=kind=>{
  try{
   if(!ac){
    ac=new AudioContext()
    const buffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
    const samples=buffer.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
    const src=ac.createBufferSource();src.buffer=buffer;src.loop=true
    filter=ac.createBiquadFilter();filter.type='bandpass'
    gain=ac.createGain();gain.gain.value=.03
    src.connect(filter).connect(gain).connect(ac.destination);src.start()
   }
   if(ac.state==='suspended')ac.resume().catch(()=>{})
   if(!kind)return
   const osc=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime
   const gate=kind==='gate'
   osc.type=gate?'triangle':'sine'
   osc.frequency.value=gate?195:[523,587,659,784,880][Object.keys(g.visited).length%5]
   if(gate)osc.frequency.exponentialRampToValueAtTime(38,t+.23)
   v.gain.value=gate?.4:.1;v.gain.exponentialRampToValueAtTime(.0001,t+.6)
   osc.connect(v).connect(ac.destination);osc.start();osc.stop(t+.61)
  }catch{}
 }
 g.ambient=()=>{
  if(!filter||!gain)return
  const {r,d}=nearest(g.p),i=d>270?0:states.indexOf(water(g,r).state)
  filter.frequency.setTargetAtTime([780,1400,180,5600][i],ac.currentTime,.3)
  filter.Q.value=i===0?14:1
  gain.gain.setTargetAtTime([.04,.065,.25,.045][i],ac.currentTime,.3)
 }
}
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
 document.querySelector('#status').textContent=lines.join('\n')
}
function stage(g){
 const cover=g.shot==='cover',wide=g.shot==='continent'
 g.time=3.5
 if(g.shot!=='decision')g.settings[1]=0
 g.water=solve(g.settings)
 g.cam=cover?{x:3350,y:4060,z:.46}:wide?{x:6520,y:4760,z:.073}:{x:4800,y:1710,z:.42}
 const r=rivers[cover?8:2],t=cover?.227:.275
 Object.assign(g.p,point(r,t),{angle:.61,boat:true})
 if(g.shot==='decision'){g.focus=1;Object.assign(g.p,point(rivers[3],.155),{angle:-.68})}
 if(g.shot==='transform')g.waves=[{r,t}]
 for(const i of [1,2,3,8,9,10])g.surveyed[i]=true
 if(wide){
  g.record=g.charter=true
  for(const f of forks.slice(0,6))g.set[f.id]=true
  for(const s of g.sites.slice(0,42))g.visited[s.id]=true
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
  if(g.record)return
  if(k==='m')g.atlas=!g.atlas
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
   explore(g,false);puzzles(g);progress(g);g.ambient()
   if(ms-saved>2000){
    saved=ms
    const data={}
    for(const key of 'p settings unlocked set keys visited seen dials relics chains surveyed done charter score'.split(' '))data[key]=g[key]
    try{localStorage.setItem(g.slot,JSON.stringify(data))}catch{}
   }
  }
  if(!g.shot){
   const z=g.atlas?.078:g.focus!=null?.42:g.zoom
   const mix=1-Math.exp(-dt*6)
   g.cam.z+=(z-g.cam.z)*mix
   for(const key of ['x','y']){
    const target=g.atlas?size/2:g.focus!=null?forks[g.focus][key]+(key==='y'?455:0):g.p[key]
    g.cam[key]+=(target-g.cam[key])*mix
   }
  }else traffic(g,0)
  ecology(g,dt)
  render(ctx,g);hud(ctx,g)
  if(!g.shot)requestAnimationFrame(frame)
 }
 frame(0)
}
