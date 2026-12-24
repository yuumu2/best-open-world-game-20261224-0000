import {states} from './world_blueprint.js'
export const factions=['River Guild','Silt Archivists','Steamwrights','Naturalists']
export function standing(g){
 const [dry,wet,fast,hot]=states.map(s=>g.water.filter(v=>v.state===s).length)
 return [wet,Math.max(0,dry-8),fast*2+hot, new Set(g.water.map(v=>v.state)).size+Math.min(2,fast,hot)]
}
export const contracts=factions.flatMap((name,f)=>Array.from({length:6},(_,i)=>({
 f,id:f*6+i,need:i+1,name:name+' • '+['Soundings','First light','Crossing','Passage','Accord','Mastery'][i]
})))
export function progress(g){
 const bars=standing(g)
 for(const q of contracts){
  if(!g.done[q.id]&&bars[q.f]>=q.need&&Object.keys(g.visited).length>=q.need*2){
   g.done[q.id]=true
   g.say(q.name+'  +3 prestige')
  }
 }
 g.score=Object.keys(g.done).length*3+Object.keys(g.relics).length*7+Object.keys(g.visited).length
 if(!g.charter&&(Object.keys(g.set).length>=5||g.score>=100)){
  g.charter=true;g.record=true
 }
}
