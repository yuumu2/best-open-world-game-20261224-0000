import {states} from './world_blueprint.js'
export const factions=['River Guild','Silt Archivists','Steamwrights','Naturalists']
export function standing(g){
 const [dry,wet,fast,hot]=states.map(s=>g.water.filter(v=>v.state===s).length)
 return [wet,Math.max(0,dry-8),fast*2+hot, new Set(g.water.map(v=>v.state)).size+Math.min(2,fast,hot)]
}
const count=o=>Object.keys(o).length
const visited=(g,kind)=>g.sites.filter(s=>s.kind===kind&&g.visited[s.id]).length
const jobs=[
 ['Visit Red Quay',g=>g.visited[10]],['Survey both Redgap arms',g=>g.surveyed[2]&&g.surveyed[3]],
 ['Visit four ports',g=>visited(g,'Town')>=4],['Set Great Confluence',g=>g.set[4]],
 ['Chart ten channels',g=>count(g.surveyed)>=10],['Visit eight ports',g=>visited(g,'Town')>=8],
 ['Visit Golden Observatory',g=>g.visited[22]],['Turn a sluice dial',g=>count(g.dials)>0],
 ['Recover two relics',g=>count(g.relics)>=2],['Restore a spillway',g=>count(g.chains)>0],
 ['Survey eight ruins',g=>visited(g,'Ruin')>=8],['Recover six relics',g=>count(g.relics)>=6],
 ['Visit Steam Caldera',g=>g.surveyed[12]||g.surveyed[13]],['Set Fumarole',g=>g.set[6]],
 ['Chart both thermal arms',g=>g.surveyed[12]&&g.surveyed[13]],['Set the Ember fork',g=>g.set[9]],
 ['Visit five lookouts',g=>visited(g,'Lookout')>=5],['Restore three spillways',g=>count(g.chains)>=3],
 ['Record three species',g=>count(g.seen)>=3],['Find two wonders',g=>visited(g,'Wonder')>=2],
 ['Record a Cinder species',g=>Object.keys(g.seen).some(n=>n.startsWith('Cinder'))],
 ['Find six wonders',g=>visited(g,'Wonder')>=6],['Record 24 species',g=>count(g.seen)>=24],
 ['Find twelve wonders',g=>visited(g,'Wonder')>=12]
]
export const contracts=jobs.map(([name,test],id)=>({name,test,id,f:Math.floor(id/6),need:id%6+1}))
export function objective(g){
 const q=contracts[g.job]||contracts.find(q=>!g.done[q.id])
 if(!q)return 'All contracts complete'
 return q.name+'   ·   '+factions[q.f]+' '+Math.min(q.need,standing(g)[q.f])+'/'+q.need+(g.done[q.id]?'  ✓':'')
}
export function progress(g){
 const bars=standing(g)
 for(const q of contracts){
  if(!g.done[q.id]&&bars[q.f]>=q.need&&q.test(g)){
   g.done[q.id]=true
   g.say(q.name+'  +3 prestige')
  }
 }
 g.score=count(g.done)*3+count(g.relics)*7+count(g.visited)+count(g.seen)+count(g.chains)*3
 if(!g.charter&&(Object.keys(g.set).length>=5||g.score>=100)){
  g.charter=true;g.record=true
 }
}
