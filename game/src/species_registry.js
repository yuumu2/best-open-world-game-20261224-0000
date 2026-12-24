import {states} from './world_blueprint.js'
const families=[
 'Fox Hare Antelope Lizard Beetle Jackal Lynx Tortoise Gecko',
 'Heron Egret Stork Gull Kingfisher Ibis Crane Duck Pelican',
 'Salmon Trout Darter Otter Pike Carp Eel Bass Barbel',
 'Salamander Gecko Newt Toad Skink Iguana Frog Drake Crab']
export const species=families.flatMap((family,type)=>family.split(' ').map((animal,i)=>({
 name:['Ochre','River','Silver','Cinder'][type]+' '+animal,state:states[type],type,i
})))
