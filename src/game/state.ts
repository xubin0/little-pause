import {roomClock,rooms,walkable} from './rooms';
import {isRooted,placeRooted,habitat} from './world';
import {createProfile} from './player';
import {MAX_DURATION} from './time';
import {PETS,PET_SPECIES,WORLD_SPECIES,petDetails} from './companions';
import {collectibleId,FLOWERS,isCollectibleId,PLANTS} from './collectibles';
import {VISITOR_INTERVAL,invitationChance} from './progress';
import type {FocusRecord,Save,Kitten,Session} from './types';
const ROOM_SPECIES: Record<string, NonNullable<Kitten['species']>[]> = {
  sunroom: PET_SPECIES.filter(species => PETS[species].roomId === 'sunroom'),
  garden: PET_SPECIES.filter(species => PETS[species].roomId === 'garden'),
  'animal-farm': PET_SPECIES.filter(species => PETS[species].roomId === 'animal-farm'),
  'plant-farm': ['plant'],
  'flower-garden': ['flower'],
};
export const SAVE_KEY='little-pause:save:v1';
export const COATS=['Marmalade','Cloud','Sesame','Biscuit','Pepper','Peaches'];
const id=()=>crypto.randomUUID();
export const MAX_TASK_LABEL=80;
export const cleanTaskLabel=(label:string)=>label.trim().slice(0,MAX_TASK_LABEL)||undefined;
const validTaskLabel=(label:unknown)=>label===undefined||typeof label==='string'&&label.length<=MAX_TASK_LABEL;
export function sessionDeadline(session:Session) {
 return session.status==='running'&&session.runningSince!==null
   ?session.runningSince+(session.duration-session.elapsed)*1000
   :undefined;
}

export function visitor(roomId:string,index=0,species?:Kitten['species']):Kitten{const room=rooms.get(roomId)!;const chosen=species??ROOM_SPECIES[roomId]?.[index%(ROOM_SPECIES[roomId]?.length??1)]??'cat';const names:Record<string,readonly string[]>={cat:['Maine Coon','Siamese','Persian','Bengal','Ragdoll'],dog:['Beagle','Corgi','Husky','Poodle','Dachshund'],hamster:['Nibbles'],'guinea-pig':['Crumble','Biscuit','Truffle'],ferret:['Noodle','Miso','Scout'],chinchilla:['Dusty','Pom','Puff'],parakeet:['Pip','Kiwi','Sunny'],fox:['Ember'],turtle:['Pebble'],goat:['Clover'],duck:['Puddle'],chicken:['Peck'],rabbit:['Clover'],frog:['Moss'],bee:['Buzz'],butterfly:['Flutter'],cow:['Calf','Cow','Bull'],sheep:['Lamb','Sheep','Ram'],pig:['Piglet','Pig','Boar'],horse:['Chestnut','Maple','Clover'],donkey:['Dusty','Bramble','Bean'],alpaca:['Fleece','Mochi','Cotton'],turkey:['Acorn','Hazel','Copper'],snail:['Pip','Dewdrop','Spiral'],plant:PLANTS,flower:FLOWERS};const sizes:Kitten['size'][]=['small','medium','large'];return {id:id(),species:chosen,variant:names[chosen]?.[index% (names[chosen]?.length??1)],size:['cow','sheep','pig'].includes(chosen)?sizes[index%3]:undefined,name:names[chosen]?.[index%(names[chosen]?.length??1)]??COATS[index%COATS.length],coat:index%COATS.length,adopted:false,roomId,position:{...room.spawnPoints[index%room.spawnPoints.length]},affection:0,lastPetAt:0};}
export function idleSession(duration=0):Session{return {id:id(),kind:'focus',duration,elapsed:0,runningSince:null,status:'idle',arrivals:0,adoptionAvailable:false};}
export function initialSave():Save{return {version:1,currentRoomId:'sunroom',rooms:{sunroom:{furniture:structuredClone(rooms.get('sunroom')!.furniture),visitors:[],lastVisitedAt:Date.now()}},kittens:[],session:idleSession(),stats:{sessions:0,focusSeconds:0,adoptions:0},settings:{duration:25,reducedMotion:false,sound:false},lastCompletedAt:null};}
export function elapsed(session:Session,now=Date.now()){return Math.min(session.duration,session.elapsed+(session.runningSince===null?0:Math.max(0,(now-session.runningSince)/1000)));}
export function reconcile(save:Save,now=Date.now()):Save{
 const s=save.session;if(s.status!=='running')return save;const seconds=elapsed(s,now);let next=save;
 const arrivals=s.kind==='focus'?Math.floor(seconds/VISITOR_INTERVAL):0;
 if(arrivals>s.arrivals){
  const roomId=save.currentRoomId,room=save.rooms[roomId],added:Kitten[]=[];
  const startIndex=room.arrivalIndex??save.stats.sessions;
  const residents=save.kittens.filter(k=>k.roomId===roomId);
  const count=arrivals-s.arrivals;
  for(let i=0;i<Math.min(count,Math.max(0,200-room.visitors.length));i++){
   const index=startIndex+i;
   const guest=roomId==='flower-garden'
    ?(index%3===2?visitor(roomId,Math.floor(index/3),'snail'):visitor(roomId,index-Math.floor(index/3),'flower'))
    :visitor(roomId,index);
   const placed=placeRooted(guest,room.furniture,[...residents,...room.visitors,...added]);
   if(placed)added.push(placed);
  }
  const discovered=new Set(save.discovered);
  const discoveries=[...(s.discoveries??[])];
  for(const guest of added){
   const entry=collectibleId(guest);
   if(!discovered.has(entry))discoveries.push(entry);
   discovered.add(entry);
  }
  next={...save,discovered:[...discovered],
    rooms:{...save.rooms,[roomId]:{...room,arrivalIndex:startIndex+count,visitors:[...room.visitors,...added]}},
    session:{...s,arrivals,visitorsMet:(s.visitorsMet??Math.min(s.arrivals,room.visitors.length))+added.length,discoveries}};
 }
 if(seconds<s.duration)return next;
 const completedAt=Math.max(0,sessionDeadline(s)??now);
 const session:Session={...next.session,status:'complete',elapsed:s.duration,runningSince:null,adoptionAvailable:s.kind==='focus'};
 if(s.kind==='break')return {...next,session,lastCompletedAt:completedAt};

 const companion=next.kittens.find(k=>k.id===s.petId&&k.roomId===save.currentRoomId&&petDetails(k));
 const record:FocusRecord={id:s.id,completedAt,seconds:s.duration,roomId:save.currentRoomId};
 if(s.taskLabel)record.taskLabel=s.taskLabel;
 if(companion)record.playedWith=companion.name;
 return {
   ...next,
   session,
   lastCompletedAt:completedAt,
   history:[...(next.history??[]),record],
   kittens:companion?next.kittens.map(k=>k.id===companion.id?{...k,playSeconds:(k.playSeconds??0)+s.duration}:k):next.kittens,
   stats:{...next.stats,sessions:next.stats.sessions+1,focusSeconds:next.stats.focusSeconds+s.duration},
 };
}
export function start(save:Save,now=Date.now()):Save{const s=save.session;if(s.status==='running'||s.status==='complete'||s.duration<1)return save;return {...save,session:{...s,status:'running',runningSince:now}};}
export function dismissVisitors(save:Save):Save{return {...save,rooms:Object.fromEntries(Object.entries(save.rooms).map(([key,room])=>[key,{...room,visitors:[]}]))};}
export function pause(save:Save,now=Date.now()):Save{const next=reconcile(save,now);if(next.session.status!=='running')return next;return {...next,session:{...next.session,status:'paused',elapsed:elapsed(next.session,now),runningSince:null}};}
export function newSession(save:Save,kind:'focus'|'break'='focus',duration=0,petId?:string,taskLabel=''):Save{
 const companion=kind==='focus'&&save.kittens.find(k=>k.id===petId&&k.roomId===save.currentRoomId&&petDetails(k));
 return {...dismissVisitors(save),session:{...idleSession(duration),kind,petId:companion?companion.id:undefined,taskLabel:kind==='focus'?cleanTaskLabel(taskLabel):undefined}};
}
export function pet(save:Save,kittenId:string,now=Date.now(),points=1):Save{const update=(k:Kitten)=>k.id===kittenId&&now-k.lastPetAt>=10000?{...k,affection:Math.min(5,k.affection+points),lastPetAt:now}:k;return {...save,kittens:save.kittens.map(update),rooms:Object.fromEntries(Object.entries(save.rooms).map(([key,r])=>[key,{...r,visitors:r.visitors.map(update)}]))};}
export function adopt(save:Save,kittenId:string,name:string,random=Math.random):{save:Save;success:boolean}{
 if(!save.session.adoptionAvailable||save.session.kind!=='focus'||save.session.status!=='complete')return {save,success:false};
 let candidate:Kitten|undefined;for(const room of Object.values(save.rooms))candidate??=room.visitors.find(k=>k.id===kittenId);if(!candidate)return {save,success:false};
 const success=random()<invitationChance(candidate);const next={...save,session:{...save.session,adoptionAvailable:false}};
 if(!success)return {save:dismissVisitors(next),success:false};
 const resident={...candidate,variant:isRooted(candidate)?collectibleId(candidate).split(':')[1]:candidate.variant,name:name.trim().slice(0,20)||candidate.name,adopted:true};
 return {success:true,save:{...next,kittens:[...save.kittens,resident],rooms:dismissVisitors(save).rooms,
   history:save.history?.map(record=>record.id===save.session.id?{...record,adopted:resident.name}:record),
   stats:{...save.stats,adoptions:save.stats.adoptions+1}}};
}
export function parseSave(raw:string):Save{
 const data=JSON.parse(raw);if(data?.version!==1||!rooms.get(data.currentRoomId)||!Array.isArray(data.kittens)||data.kittens.length>200||!data.rooms||!data.session||!data.settings||!data.stats)throw new Error('This is not a Little Pause save.');
 if(data.profile!==undefined){if(!data.profile||typeof data.profile.characterId!=='string'||typeof data.profile.name!=='string')throw new Error('Invalid player profile.');data.profile=createProfile(data.profile.characterId,data.profile.name);}
 const number=(v:unknown,min=0,max=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
 const s=data.session;if(!validTaskLabel(s.taskLabel)||s.kind==='break'&&s.taskLabel!==undefined||!['idle','running','paused','complete'].includes(s.status)||!['focus','break'].includes(s.kind)||!number(s.duration,s.status==='idle'?0:1,MAX_DURATION)||!number(s.elapsed,0,s.duration)||!(s.runningSince===null||number(s.runningSince))||!number(s.arrivals,0,Math.floor(s.duration/VISITOR_INTERVAL))||typeof s.adoptionAvailable!=='boolean'||typeof s.id!=='string'||(s.status==='running'&&s.runningSince===null))throw new Error('Invalid timer data.');
 if(s.visitorsMet!==undefined&&(!Number.isInteger(s.visitorsMet)||!number(s.visitorsMet,0,s.arrivals))||
    s.discoveries!==undefined&&(!Array.isArray(s.discoveries)||s.discoveries.length>s.arrivals||s.discoveries.some((entry:unknown)=>!isCollectibleId(entry))||new Set(s.discoveries).size!==s.discoveries.length))throw new Error('Invalid session rewards.');
 if(data.settings.notifications!==undefined&&typeof data.settings.notifications!=='boolean'||!number(data.settings.duration,15,120)||typeof data.settings.reducedMotion!=='boolean'||typeof data.settings.sound!=='boolean'||!number(data.stats.sessions)||!number(data.stats.focusSeconds)||!number(data.stats.adoptions))throw new Error('Invalid settings or stats.');
 const ids=new Set<string>();  const validateKitten=(k:Kitten,roomId?:string)=>{if(k.species!==undefined&&!WORLD_SPECIES.includes(k.species))throw new Error('Invalid animal species.');if(k.wormsAt!==undefined&&(k.species!=='flower'||!number(k.wormsAt)))throw new Error('Invalid flower pest data.');if(k.playSeconds!==undefined&&(!number(k.playSeconds)||!Number.isInteger(k.playSeconds)||!petDetails(k)))throw new Error('Invalid companion playtime.');if(k.growth!==undefined&&(!number(k.growth,0,3)||!Number.isInteger(k.growth))||k.lastWateredAt!==undefined&&!number(k.lastWateredAt)||k.slotId!==undefined&&typeof k.slotId!=='string')throw new Error('Invalid planting data.');const room=rooms.get(k.roomId);if(!room||roomId&&roomId!==k.roomId||typeof k.id!=='string'||ids.has(k.id)||typeof k.name!=='string'||k.name.length>20||!number(k.coat,0,5)||!Number.isInteger(k.coat)||typeof k.adopted!=='boolean'||!number(k.affection,0,5)||!number(k.lastPetAt)||!k.position||!walkable(room,k.position,data.rooms[k.roomId]?.furniture))throw new Error('Invalid world entity data.');ids.add(k.id);};
 for(const room of rooms.all()){const r=data.rooms[room.id];if(!r){data.rooms[room.id]={furniture:structuredClone(room.furniture),visitors:[],lastVisitedAt:0};continue;}if(!Array.isArray(r.furniture)||!Array.isArray(r.visitors)||r.visitors.length>200||!number(r.lastVisitedAt)||r.arrivalIndex!==undefined&&(!number(r.arrivalIndex)||!Number.isInteger(r.arrivalIndex)))throw new Error('Invalid room data.');for(const f of r.furniture)if(!['sofa','shelf','plant','table','bed','bowl','desk','rug','plot','pot','fence','pond','clock'].includes(f.kind)||typeof f.id!=='string'||typeof f.solid!=='boolean'||!number(f.x,0,room.width-1)||!number(f.y,0,room.height-1)||!number(f.w,1,room.width-f.x)||!number(f.h,1,room.height-f.y))throw new Error('Invalid furniture.');if(room.id==='garden')r.furniture=r.furniture.flatMap((f:import('./types').Furniture)=>f.id==='garden-fence'&&f.x===8&&f.y===3&&f.w===8?[{...f,id:'garden-fence-west',w:2},{...f,id:'garden-fence-east',x:11,w:5}]:[f]);r.furniture=r.furniture.map((f:import('./types').Furniture)=>f.id==='alarm-clock'&&f.kind==='clock'?roomClock(room.id):f);r.visitors.forEach((k:Kitten)=>validateKitten(k,room.id));}data.kittens.forEach((k:Kitten)=>{validateKitten(k);if(!k.adopted)throw new Error('Invalid adopted kitten.');});if(data.player&&!walkable(rooms.get(data.currentRoomId)!,data.player,data.rooms[data.currentRoomId].furniture))throw new Error('Invalid player position.');
 if(s.petId!==undefined&&(s.kind!=='focus'||typeof s.petId!=='string'||!data.kittens.some((k:Kitten)=>k.id===s.petId&&petDetails(k)&&(s.status==='complete'||k.roomId===data.currentRoomId))))throw new Error('Invalid focus companion.');
 if(data.history!==undefined){
   if(!Array.isArray(data.history))throw new Error('Invalid focus history.');
   const recordIds=new Set<string>();
   for(const record of data.history){
     if(!record||!validTaskLabel(record.taskLabel)||typeof record.id!=='string'||recordIds.has(record.id)||!number(record.completedAt,0,8.64e15)||!number(record.seconds,1,MAX_DURATION)||!Number.isInteger(record.seconds)||!rooms.get(record.roomId)||
         [record.playedWith,record.adopted].some(name=>name!==undefined&&(typeof name!=='string'||name.length>20)))throw new Error('Invalid focus record.');
     recordIds.add(record.id);
   }
 }
 if(data.discovered!==undefined&&(!Array.isArray(data.discovered)||data.discovered.some((entry:unknown)=>!isCollectibleId(entry))))throw new Error('Invalid pet discoveries.');
 data.discovered=[...new Set([...(data.discovered??[]),...[...data.kittens,...Object.values(data.rooms).flatMap(r=>(r as import('./types').RoomSave).visitors)].map(collectibleId)])];
 // Attach legacy plants to actual plots; residents stay in their own habitat.
 const placed:Kitten[]=[];
 const anchor=(k:Kitten)=>{if(!isRooted(k))return k;const roomId=habitat(k);const next=placeRooted({...k,roomId,variant:collectibleId(k).split(':')[1]},data.rooms[roomId].furniture,placed.filter(k=>k.roomId===roomId));if(!next)throw new Error('No free planting slots.');placed.push(next);return next;};
 data.kittens=data.kittens.map(anchor);
 const rootedVisitors:Kitten[]=[];for(const r of Object.values(data.rooms) as import('./types').RoomSave[]){rootedVisitors.push(...r.visitors.filter(isRooted));r.visitors=r.visitors.filter(k=>!isRooted(k));}
 for(const k of rootedVisitors){const next=anchor(k);data.rooms[next.roomId].visitors.push(next);}
 return data as Save;
}
export function load():{save:Save;error:string|null}{try{const raw=localStorage.getItem(SAVE_KEY);return {save:raw?reconcile(parseSave(raw)):initialSave(),error:null};}catch{return {save:initialSave(),error:'Your saved room could not be opened. The original save is still stored; export it from Settings before saving a new one.'};}}
