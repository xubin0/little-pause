import type {RoomDefinition, Point, Furniture, Save, Exit} from './types';
const width=20,height=15;
const CLOCK_POSITIONS: Record<string,Point> = {
  sunroom:{x:9,y:8}, garden:{x:3,y:8}, 'animal-farm':{x:3,y:7},
  'plant-farm':{x:10,y:12}, 'flower-garden':{x:12,y:2},
};
export function roomClock(roomId:string):Furniture {
  return {id:'alarm-clock',kind:'clock',...(CLOCK_POSITIONS[roomId]??{x:17,y:12}),w:1,h:1,solid:false};
}

const floor=()=>Array.from({length:width*height},(_,i)=>i%width===0||i%width===width-1||i<width*2||i>=width*(height-1)?1:0);
const plots=Array.from({length:30},(_,i)=>({id:`plot-${i+1}`,kind:'plot' as const,x:2+(i%6)*3,y:3+Math.floor(i/6)*2,w:2,h:1,solid:false}));
const starter:RoomDefinition={id:'sunroom',name:'The Sunroom',description:'A sunny little corner for your companions.',width,height,floor:floor(),accent:'#7d8d68',entrances:{front:{x:10,y:13},garden:{x:18,y:8}},exits:[{id:'garden-door',at:{x:18,y:8},targetRoomId:'garden',targetEntranceId:'sunroom',label:'Outdoor garden'}],spawnPoints:[{x:10,y:12},{x:6,y:8},{x:14,y:10},{x:10,y:6}],furniture:[{id:'reading-sofa',kind:'sofa',x:2,y:3,w:5,h:3,solid:true},{id:'bookshelf',kind:'shelf',x:14,y:2,w:4,h:2,solid:true},{id:'monstera',kind:'plant',x:2,y:10,w:2,h:2,solid:true},{id:'window-plant',kind:'plant',x:11,y:2,w:2,h:2,solid:true},{id:'tea-table',kind:'table',x:8,y:7,w:3,h:2,solid:true},roomClock('sunroom'),{id:'sleepy-bed',kind:'bed',x:14,y:11,w:3,h:2,solid:false},{id:'water-bowl',kind:'bowl',x:16,y:7,w:1,h:1,solid:false},{id:'woven-rug',kind:'rug',x:5,y:6,w:9,h:6,solid:false}]};
const room=(id:string,name:string,description:string,exits:Exit[],furniture:Furniture[],entrances:Record<string,Point>,spawnPoints=starter.spawnPoints):RoomDefinition=>({id,name,description,width,height,floor:floor(),accent:'#7d8d68',entrances,exits,spawnPoints,furniture:[roomClock(id),...furniture]});
const garden=room('garden','Outdoor Garden','A lively garden full of small visitors.',[
 {id:'sunroom-door',at:{x:1,y:7},targetRoomId:'sunroom',targetEntranceId:'garden',label:'Sunroom'},
 {id:'animal-farm-gate',at:{x:18,y:7},targetRoomId:'animal-farm',targetEntranceId:'garden',label:'Animal farm'},
 {id:'plant-farm-gate',at:{x:10,y:2},targetRoomId:'plant-farm',targetEntranceId:'garden',label:'Plant farm'},
 {id:'flower-garden-gate',at:{x:10,y:13},targetRoomId:'flower-garden',targetEntranceId:'garden',label:'Flower garden'}],
 [{id:'garden-pond',kind:'pond',x:3,y:4,w:4,h:3,solid:true},{id:'garden-fence-west',kind:'fence',x:8,y:3,w:2,h:1,solid:true},{id:'garden-fence-east',kind:'fence',x:11,y:3,w:5,h:1,solid:true}],{sunroom:{x:1,y:8},'animal-farm':{x:18,y:7},'plant-farm':{x:10,y:2},'flower-garden':{x:10,y:13}});
const farm=room('animal-farm','Animal Farm','A cosy pasture for gentle farm animals.',[{id:'garden-gate',at:{x:1,y:7},targetRoomId:'garden',targetEntranceId:'animal-farm',label:'Outdoor garden'}],[{id:'farm-fence',kind:'fence',x:4,y:3,w:12,h:1,solid:true},{id:'farm-trough',kind:'bowl',x:8,y:10,w:2,h:1,solid:false}],{garden:{x:1,y:7}});
const plantFarm=room('plant-farm','Plant Farm','Thirty plots where plants can take root.',[{id:'garden-gate',at:{x:10,y:13},targetRoomId:'garden',targetEntranceId:'plant-farm',label:'Outdoor garden'}],plots,{garden:{x:10,y:13}});
const flowerGarden=room('flower-garden','Flower Garden','Ten ready-made pots for bright flowers.',[{id:'garden-gate',at:{x:10,y:2},targetRoomId:'garden',targetEntranceId:'flower-garden',label:'Outdoor garden'}],Array.from({length:10},(_,i)=>({id:`pot-${i+1}`,kind:'pot' as const,x:2+(i%5)*3,y:4+Math.floor(i/5)*5,w:2,h:2,solid:false})),{garden:{x:10,y:2}});
export class RoomRegistry {
 private definitions=new Map<string,RoomDefinition>();
 register(room:RoomDefinition){if(this.definitions.has(room.id))throw new Error(`Duplicate room: ${room.id}`);if(room.floor.length!==room.width*room.height)throw new Error('Invalid map');if(!room.spawnPoints.length||room.spawnPoints.some(p=>!walkable(room,p)))throw new Error('Room needs walkable spawn points');if(Object.values(room.entrances).some(p=>!walkable(room,p)))throw new Error('Entrances must be walkable');this.definitions.set(room.id,room);return this;}
 get(id:string){return this.definitions.get(id);}
 all(){return [...this.definitions.values()];}
}
export const rooms=new RoomRegistry().register(starter).register(garden).register(farm).register(plantFarm).register(flowerGarden);
export function walkable(room:RoomDefinition,p:Point,furniture:Furniture[]=room.furniture){return Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.y>=0&&p.x<room.width&&p.y<room.height&&room.floor[p.y*room.width+p.x]===0&&!furniture.some(f=>f.solid&&p.x>=f.x&&p.x<f.x+f.w&&p.y>=f.y&&p.y<f.y+f.h);}
// Breadth-first search has uniform tile costs and never cuts through furniture.
export function findPath(room:RoomDefinition,start:Point,end:Point,furniture:Furniture[]=room.furniture):Point[]{
 if(!walkable(room,end,furniture))return [];
 const key=(p:Point)=>`${p.x},${p.y}`;const queue=[start];const previous=new Map<string,Point|null>([[key(start),null]]);
 for(let i=0;i<queue.length;i++){const p=queue[i];if(key(p)===key(end)){const path:Point[]=[];let cursor:Point|null=end;while(cursor&&key(cursor)!==key(start)){path.unshift(cursor);cursor=previous.get(key(cursor))??null;}return path;}
 for(const d of [{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}]){const n={x:p.x+d.x,y:p.y+d.y};if(walkable(room,n,furniture)&&!previous.has(key(n))){previous.set(key(n),p);queue.push(n);}}}return [];
}
export function navigateRoom(save:Save,exitId:string,now=Date.now()):Save{if(save.session.status==='running'||save.session.status==='paused')return save;const current=rooms.get(save.currentRoomId);const exit=current?.exits.find(e=>e.id===exitId);const target=exit&&rooms.get(exit.targetRoomId);if(!exit||!target||!target.entrances[exit.targetEntranceId])return save;const entrance=target.entrances[exit.targetEntranceId];return {...save,currentRoomId:target.id,player:{...entrance},rooms:{...save.rooms,[target.id]:save.rooms[target.id]??{furniture:structuredClone(target.furniture),visitors:[],lastVisitedAt:now}}};}

export function doorDirection(room:RoomDefinition,exit:Exit):Point{
 if(exit.at.x===1)return {x:-1,y:0};
 if(exit.at.x===room.width-2)return {x:1,y:0};
 return {x:0,y:exit.at.y<=2?-1:1};
}

export function resolvePlayerMove(
 room:RoomDefinition,from:Point,to:Point,furniture:Furniture[],exitsLocked:boolean,
 facing:Point,fresh:boolean
):{position:Point;exitId?:string;locked?:boolean}{
 const dx=to.x-from.x,dy=to.y-from.y;
 if(Math.abs(dx)+Math.abs(dy)!==1)return {position:from};

 const door=room.exits.find(exit=>exit.at.x===from.x&&exit.at.y===from.y);
 if(door){
  const outward=doorDirection(room,door);
  if(dx===outward.x&&dy===outward.y){
   if(!fresh)return {position:from};
   if(exitsLocked)return {position:from,locked:true};
   if(facing.x===dx&&facing.y===dy)return {position:from,exitId:door.id};
   return {position:from};
  }
 }
 return {position:walkable(room,to,furniture)?to:from};
}
