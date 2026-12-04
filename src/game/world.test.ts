import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initialSave,newSession,start,reconcile,visitor,adopt,parseSave} from './state';
import {doorDirection,rooms,resolvePlayerMove,navigateRoom,RoomRegistry,walkable,findPath} from './rooms';
import {isRooted,hasWorm,interactionPosition,placeRooted,slotPosition,tendFlower,water} from './world';
function atRoom(id:string){const s=initialSave(),room=rooms.get(id)!;s.currentRoomId=id;s.rooms[id]={furniture:structuredClone(room.furniture),visitors:[],lastVisitedAt:0};return s;}
test('going through every doorway requires standing at the threshold, facing out, and a fresh outward press',()=>{
 for(const room of rooms.all())for(const exit of room.exits){
  const direction=doorDirection(room,exit),here=exit.at;
  const approach={x:here.x-direction.x,y:here.y-direction.y};
  const outside={x:here.x+direction.x,y:here.y+direction.y};
  const move=(from:typeof here,to:typeof here,locked=false,facing=direction,fresh=true)=>
    resolvePlayerMove(room,from,to,room.furniture,locked,facing,fresh);
  assert.deepEqual(move(approach,here),{position:here},exit.id);
  assert.deepEqual(move(here,outside,false,direction,false),{position:here},exit.id);
  assert.deepEqual(move(here,outside,false,{x:-direction.x,y:-direction.y}),{position:here},exit.id);
  assert.deepEqual(move(here,outside),{position:here,exitId:exit.id});
  assert.deepEqual(move(here,outside,true),{position:here,locked:true});
  assert.deepEqual(move(here,approach),{position:approach});
 }
 for(const kind of ['focus','break'] as const){
  const save=start(newSession(initialSave(),kind,60),1000);
  assert.equal(navigateRoom(save,'garden-door'),save);
  assert.equal(navigateRoom(reconcile(save,61000),'garden-door').currentRoomId,'garden');
 }
});
test('all room entrances and door approaches are reachable on their actual maps',()=>{for(const room of rooms.all())for(const entrance of Object.values(room.entrances)){assert.ok(walkable(room,entrance));for(const exit of room.exits){assert.ok(walkable(room,exit.at));assert.ok(entrance.x===exit.at.x&&entrance.y===exit.at.y||findPath(room,entrance,exit.at).length>0);}}});
test('plant arrivals use unique actual plots, water grows them without changing position',()=>{let s=atRoom('plant-farm');s=reconcile(start(newSession(s,'focus',3600),1000),1801000);const plants=s.rooms['plant-farm'].visitors;assert.equal(plants.length,2);assert.notEqual(plants[0].slotId,plants[1].slotId);for(const k of plants){assert.ok(isRooted(k));assert.deepEqual(k.position,slotPosition(s.rooms['plant-farm'].furniture.find(f=>f.id===k.slotId)!));}const before=plants[0],wet=water(s,before.id,100000);assert.equal(wet.rooms['plant-farm'].visitors[0].growth,1);assert.deepEqual(wet.rooms['plant-farm'].visitors[0].position,before.position);assert.equal(water(wet,before.id,100001).rooms['plant-farm'].visitors[0].growth,1);assert.equal(parseSave(JSON.stringify(wet)).rooms['plant-farm'].visitors[0].growth,1);});
test('flowers occupy pots and rooted arrivals stop when all slots are occupied',()=>{let s=atRoom('flower-garden');const r=s.rooms['flower-garden'];for(let i=0;i<10;i++){const k=placeRooted({...visitor('flower-garden',i),adopted:true},r.furniture,s.kittens);assert.ok(k);s.kittens.push(k!);}assert.equal(placeRooted(visitor('flower-garden',11),r.furniture,s.kittens),null);s=reconcile(start(newSession(s,'focus',1800),1000),901000);assert.equal(s.rooms['flower-garden'].visitors.length,0);assert.equal(s.kittens.length,10);});
test('adopted rooted entities remain in their plot when the player changes rooms',()=>{let s=atRoom('plant-farm');s=reconcile(start(newSession(s,'focus',900),1000),901000);s=adopt(s,s.rooms['plant-farm'].visitors[0].id,'Basil',()=>0).save;const plant=s.kittens[0],next=navigateRoom(s,'garden-gate');assert.equal(next.currentRoomId,'garden');assert.deepEqual(next.kittens[0],plant);});
test('legacy plants get anchored once; invalid growth values are rejected',()=>{let s=atRoom('plant-farm');s.kittens=[{...visitor('plant-farm'),adopted:true}];const restored=parseSave(JSON.stringify(s));assert.ok(restored.kittens[0].slotId);assert.deepEqual(parseSave(JSON.stringify(restored)).kittens,restored.kittens);restored.kittens[0].growth=99;assert.throws(()=>parseSave(JSON.stringify(restored)),/planting/);});
test('registry rejects duplicate room definitions instead of hiding test mistakes',()=>{const registry=new RoomRegistry(),room=rooms.get('garden')!;registry.register(room);assert.throws(()=>registry.register(room),/Duplicate/);});

test('flower arrivals interleave with collectible snails and snails clear only nearby active worms',()=>{
 const seed=atRoom('flower-garden');
 let save=reconcile(start(newSession(seed,'focus',2700),1000),2701000);
 const {visitors,furniture}=save.rooms['flower-garden'];
 assert.deepEqual(visitors.map(k=>k.species),['flower','flower','snail']);
 assert.deepEqual(save.discovered,['flower:Rose','flower:Tulip','snail']);
 const [flower,,snail]=visitors;
 assert.ok(flower.slotId);
 assert.equal(snail.slotId,undefined);

 save=water(water(save,flower.id,10000),flower.id,20000);
 assert.equal(hasWorm(save.rooms['flower-garden'].visitors[0],64999),false);
 assert.equal(hasWorm(save.rooms['flower-garden'].visitors[0],65000),true);
 assert.equal(tendFlower(save,snail.id,flower.id,65000),save);
 snail.position=interactionPosition(flower,furniture);
 const cleaned=tendFlower(save,snail.id,flower.id,65000);
 assert.equal(hasWorm(cleaned.rooms['flower-garden'].visitors[0],65000),false);
 assert.equal(water(cleaned,flower.id,65000).rooms['flower-garden'].visitors[0].growth,3);
 assert.deepEqual(parseSave(JSON.stringify(cleaned)).discovered,cleaned.discovered);
});
