import {landmarks} from './landmark_registry.js'
import {solve} from './hydrology_sim.js'
import {start} from './game_loop.js'
const params=new URLSearchParams(location.search)
const seed=Number(params.get('seed'))||1
const scene=params.get('scene')||params.get('shot')
const g={seed,shot:scene==='transformation'?'transform':scene,sites:landmarks(),time:0,
 settings:[1,1,1,0,0,0,0,0,1,0],waves:[],p:{x:4800,y:460,vx:0,vy:0},
 unlocked:{1:true},set:{},keys:0,visited:{},seen:{},dials:{},relics:{},chains:{},
 surveyed:{},done:{},cool:{},held:{},route:[],zoom:1,cam:{x:4800,y:460,z:1}}
g.slot='watershed-v1-'+seed
if(!g.shot)try{Object.assign(g,JSON.parse(localStorage.getItem(g.slot)||'{}'))}catch{}
g.water=solve(g.settings)
const canvas=document.querySelector('canvas')
if(g.shot){
 canvas.height=800
 canvas.style.width='min(100vw,160dvh)'
}
start(g,canvas,params.has('validate'))
