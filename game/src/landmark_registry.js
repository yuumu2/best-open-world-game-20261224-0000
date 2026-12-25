import {rivers,point,nearest,forks} from './river_network.js'
import {dist,cliff,inland} from './world_blueprint.js'
export function landmarks(){
 const sites=forks.map(f=>({...f,kind:'Weir',channelId:2*f.id,t:0,bankOffset:0}))
 function add(kind,names,start){
  names.split('|').forEach((name,i)=>{
   const channelId=(start+i)%rivers.length,r=rivers[channelId]
   for(let j=0;j<100;j++){
    const origin=name==='Canopy'?64:kind==='Town'&&i===1?44:i===0&&['Town','Ruin'].includes(kind)?14:(i*23+sites.length*8)%65
    const t=(18+(origin+j*17)%65)/100
    const bankOffset=(j%2?-1:1)*(channelId%2?1:-1)*(205+j%4*35)
    const p=point(r,t,bankOffset)
    if(p.x<180||p.x>9420||cliff(p,105)||nearest(p).d<(kind==='Ruin'?204:162)||sites.some(s=>dist(p,s)<310))continue
    if(!inland(p,200)||!inland(point(r,t),85))continue
    sites.push({...p,kind,name,channelId,t,bankOffset,id:sites.length})
    return
   }
   throw Error(name)
  })
 }
 add('Town','Red Quay|Sol|Amber|Boiler|Liana|Mint|Jade Port|Bell|Sedge|Cinder|Flue|Kiln',2)
 add('Ruin','Golden Observatory|Mirror|Obsidian|Moss|Fern|Emerald|Sundial|Annex|Vault IX|Coal|Basalt|Marsh|Pale Hall|Winding Temple|Ibis|Last Arch',3)
 add('Wonder','Frost Teeth|Ice Garden|Copper Needle|Sun Tree|Salt Pillars|Lava Bud|Canopy|Fan Rock|Twin Pines|Shell|Tall Reeds|Fire Bloom|Dark Spire|Pumice|Willow|White Rock',0)
 add('Lookout','Lantern|Needle|Watch|Gong|Bell Tower|West Light|Shrine|Beacon|North Light|Spires',10)
 return sites
}
