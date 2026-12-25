import {states} from './world_blueprint.js'
import {nearest} from './river_network.js'
import {localWater} from './hydrology_sim.js'

export function audio(g){
 let ac,filter,gain
 g.sound=kind=>{
  try{
   if(kind&&!ac)return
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
   osc.frequency.value=gate?195:[523,587,659,784,880][Object.keys(g.seen).length%5]
   if(gate)osc.frequency.exponentialRampToValueAtTime(38,t+.23)
   v.gain.value=gate?.4:.1;v.gain.exponentialRampToValueAtTime(.0001,t+.6)
   osc.connect(v).connect(ac.destination);osc.start();osc.stop(t+.61)
  }catch{}
 }
 g.ambient=()=>{
  if(!filter||!gain)return
  try{
   const {r,t,d}=nearest(g.p),i=d>270?0:states.indexOf(localWater(g,r,t).state)
   filter.frequency.setTargetAtTime([780,1400,180,5600][i],ac.currentTime,.3)
   filter.Q.value=i===0?14:1
   gain.gain.setTargetAtTime([.04,.065,.25,.045][i],ac.currentTime,.3)
  }catch{}
 }
}
