import type {Furniture,Kitten,Point,Save} from './types';
export const isRooted=(k:Pick<Kitten,'species'>)=>k.species==='plant'||k.species==='flower';
export const habitat=(k:Pick<Kitten,'species'>)=>k.species==='flower'?'flower-garden':'plant-farm';
const WORM_INTERVAL=45000;
export const hasWorm=(flower:Kitten,now=Date.now())=>flower.species==='flower'&&flower.wormsAt!==undefined&&now>=flower.wormsAt;
export function plantingSlots(species:Kitten['species'],furniture:Furniture[]){return furniture.filter(f=>f.kind===(species==='flower'?'pot':'plot'));}
export function slotPosition(slot:Furniture):Point{return {x:slot.x+Math.floor(slot.w/2),y:slot.y+slot.h-1};}
// Saves use walkable tiles; artwork is centered on the actual soil opening.
// This uses slot dimensions rather than room ids so new rooms can reuse it.
export function rootedArtPosition(k:Kitten,furniture:Furniture[],tileSize:number):Point{
 const slot=furniture.find(f=>f.id===k.slotId);
 if(!isRooted(k)||!slot)return {x:(k.position.x+.5)*tileSize,y:(k.position.y+.5)*tileSize};
 return {x:(slot.x+slot.w/2)*tileSize,y:slot.y*tileSize+(slot.kind==='pot'?8:tileSize/2-7)};
}
export function interactionPosition(k:Kitten,furniture:Furniture[]):Point{
 const slot=isRooted(k)?furniture.find(f=>f.id===k.slotId):undefined;
 return slot?{x:slot.x+Math.floor(slot.w/2),y:slot.y}:k.position;
}
export function placeRooted(k:Kitten,furniture:Furniture[],occupants:Kitten[]):Kitten|null{
 if(!isRooted(k))return k;
 const slots=plantingSlots(k.species,furniture),used=new Set(occupants.filter(isRooted).map(item=>item.slotId));
 const slot=slots.find(f=>f.id===k.slotId&&!used.has(f.id))??slots.find(f=>!used.has(f.id));
 return slot?{...k,slotId:slot.id,position:slotPosition(slot),growth:k.growth??0,lastWateredAt:k.lastWateredAt??0,
  wormsAt:k.species==='flower'&&(k.growth??0)>=2?(k.wormsAt??(k.lastWateredAt??0)+WORM_INTERVAL):undefined}:null;
}
export function water(save:Save,id:string,now=Date.now()):Save{
 const update=(k:Kitten)=>{
  if(k.id!==id||!isRooted(k)||now-(k.lastWateredAt??0)<10000)return k;
  const infested=hasWorm(k,now);
  const growth=Math.min(3,(k.growth??0)+(infested?0:1));
  const wormsAt=k.species==='flower'&&growth>=2
    ?(infested?now+WORM_INTERVAL:k.wormsAt??now+WORM_INTERVAL):undefined;
  return {...k,lastWateredAt:now,growth,wormsAt,affection:Math.min(5,k.affection+1)};
 };
 return {...save,kittens:save.kittens.map(update),rooms:Object.fromEntries(Object.entries(save.rooms).map(([key,r])=>[key,{...r,visitors:r.visitors.map(update)}]))};
}

export function tendFlower(save:Save,snailId:string,flowerId:string,now=Date.now()):Save{
 const roomId='flower-garden',room=save.rooms[roomId];
 if(save.currentRoomId!==roomId||!room)return save;
 const entities=[...save.kittens.filter(k=>k.roomId===roomId),...room.visitors];
 const snail=entities.find(k=>k.id===snailId&&k.species==='snail');
 const flower=entities.find(k=>k.id===flowerId);
 if(!snail||!flower||!hasWorm(flower,now))return save;
 const soil=interactionPosition(flower,room.furniture);
 if(Math.abs(snail.position.x-soil.x)+Math.abs(snail.position.y-soil.y)>1)return save;
 const update=(k:Kitten)=>k.id===flowerId?{...k,wormsAt:now+WORM_INTERVAL}:k;
 return {...save,kittens:save.kittens.map(update),
  rooms:{...save.rooms,[roomId]:{...room,visitors:room.visitors.map(update)}}};
}
