import {test} from 'node:test';
import assert from 'node:assert/strict';
import {paintAnimal,SPECIES,usesImportedCat} from './animals';
import {PETS,PET_SPECIES,petDetails} from './companions';
import {visitor} from './state';
import {rootedArtPosition,slotPosition,interactionPosition} from './world';
import {reactionOrigin,withinReach} from './behavior';
import {rooms} from './rooms';

test('every species and coat renders finite, positive pixel rectangles in every direction and reaction',()=>{
 for(const species of SPECIES)for(let coat=0;coat<6;coat++)for(const direction of ['down','up','left','right'] as const)for(const reaction of [null,'happy','run','water','play','treat'] as const)for(let frame=0;frame<4;frame++){
  const animal=visitor('garden',coat,species);
  const k={...animal,coat,growth:frame,playSeconds:(petDetails(animal)?.milestones[frame-1]??0)*60};let count=0;
  paintAnimal(k,direction,frame,true,reaction,.51,(x,y,w,h,color,alpha=1)=>{
   assert.ok([x,y,w,h,color,alpha].every(Number.isFinite),`${species} has invalid pixels`);
   assert.ok(w>0&&h>0&&alpha>=0&&alpha<=1);count++;
  });assert.ok(count>0);
 }
});
test('wildlife directions and walking legs produce distinct poses',()=>{
 const pose=(species:typeof SPECIES[number],direction:'down'|'up'|'left'|'right',frame=0)=>{
  const pixels:number[][]=[];
  paintAnimal(visitor('garden',0,species),direction,frame,true,null,.5,(...args)=>pixels.push(args as number[]));return pixels;
 };
 for(const species of ['frog','bee','butterfly'] as const){assert.notDeepEqual(pose(species,'down'),pose(species,'up'));assert.notDeepEqual(pose(species,'left'),pose(species,'right'));}
 for(const species of ['cat','dog','rabbit','duck','chicken','cow','sheep','pig','hamster','fox','turtle','goat'] as const)assert.notDeepEqual(pose(species,'right',0),pose(species,'right',1));
});
test('every life stage changes the rendered sprite even at the same scale and without a collar',()=>{
 for(const species of PET_SPECIES){
  const details=PETS[species],pet=visitor(details.roomId,0,species);
  for(const direction of ['down','up','left','right'] as const){
   let previous:Uint32Array|undefined;
   for(const minutes of [0,...details.milestones]){
    const sprite=new Uint32Array(64*64);
    paintAnimal({...pet,playSeconds:minutes*60},direction,0,false,null,0,(x,y,w,h,color)=>{
     for(let row=Math.round(y)+42;row<Math.round(y)+42+h;row++)
      for(let col=Math.round(x)+32;col<Math.round(x)+32+w;col++)sprite[row*64+col]=color;
    });
    if(previous){
     const old=previous;
     const difference=sprite.reduce((count,color,index)=>count+Number(color!==old[index]),0);
     assert.ok(difference>=8,`${species} ${direction} at ${minutes} min changed just ${difference} pixels`);
    }
    previous=sprite;
   }
  }
 }
 const orange=visitor('sunroom',0,'cat');
 assert.equal(usesImportedCat({...orange,playSeconds:PETS.cat.milestones[2]*60-1}),false);
 assert.equal(usesImportedCat({...orange,playSeconds:PETS.cat.milestones[2]*60}),true);
});
test('plant artwork roots meet soil at the center of slots of different widths',()=>{
 for(const kind of ['pot','plot'] as const)for(const w of [2,3,4]){
  const slot={id:'custom-slot',kind,x:4,y:6,w,h:kind==='pot'?2:1,solid:false};
  const k={...visitor('garden',0,kind==='pot'?'flower':'plant'),slotId:slot.id,position:slotPosition(slot)};
  const point=rootedArtPosition(k,[slot],24);
  assert.equal(point.x,(slot.x+slot.w/2)*24);
  assert.equal(point.y+7,slot.y*24+(kind==='pot'?15:12));
  assert.deepEqual(interactionPosition(k,[slot]),{x:slot.x+Math.floor(slot.w/2),y:slot.y});
  assert.deepEqual(k.position,slotPosition(slot),'rendering must not move saved tiles');
 }
});
test('interrupted reactions settle to a reachable tile on either half of a step',()=>{
 const tile={x:7,y:8},next={x:7,y:9};
 assert.deepEqual(reactionOrigin(tile,[next],.2),tile);
 assert.deepEqual(reactionOrigin(tile,[next],.8),next);
 assert.deepEqual(reactionOrigin(tile,[],0),tile);
});
test('pet and water range respects furniture instead of reaching through barriers',()=>{
 const room=rooms.get('garden')!;
 assert.ok(withinReach(room,{x:10,y:5},{x:10,y:7},[]));
 const fence={id:'barrier',kind:'fence' as const,x:9,y:6,w:3,h:1,solid:true};
 assert.equal(withinReach(room,{x:10,y:5},{x:10,y:7},[fence]),false);
 assert.equal(withinReach(room,{x:10,y:5},{x:10,y:8},[]),false);
});
