import {Container, Graphics, Text, Sprite} from 'pixi.js';
import {rect} from './art';
import type {CatArtwork} from './catSprites';
import type {Kitten} from './types';
import {lifeStage, speciesOf, WORLD_SPECIES} from './companions';
import {collectibleId,FLOWERS,PLANTS} from './collectibles';
import {paintFarmPet} from './farmPets';
import {paintSunroomPet} from './sunroomPets';
import {hasWorm,isRooted} from './world';
export type Species=NonNullable<Kitten['species']>;
import type {Reaction} from './behavior';
export type {Reaction} from './behavior';
export {chooseReaction,reactionLog} from './behavior';
export type Direction='down'|'up'|'left'|'right';
export const SPECIES = WORLD_SPECIES;
export {speciesOf};
export function animalScale(k:Pick<Kitten,'size'|'species'|'playSeconds'>){
 const build=k.size==='large'?1.25:k.size==='small'?.78:1;
 return build*(isRooted(k)?1:[.78,.88,.98,1.1][lifeStage(k)]);
}
export type PixelPainter=(x:number,y:number,w:number,h:number,color:number,alpha?:number)=>void;
export function usesImportedCat(pet:Pick<Kitten,'species'|'coat'|'playSeconds'>){
 return speciesOf(pet)==='cat'&&pet.coat===0&&lifeStage(pet)===3;
}
export interface CatRig {sprite:Sprite;paws:[Sprite,Sprite]}
export function animalArt(k:Kitten,artwork?:CatArtwork){
 const view=new Container(),body=new Graphics();let catRig:CatRig|undefined;
 if(artwork&&usesImportedCat(k)){
  const sprite=new Sprite(artwork.down[0]);sprite.anchor.set(.5,38/48);sprite.y=10;
  const paws:[Sprite,Sprite]=[new Sprite(artwork.vertical.down.left),new Sprite(artwork.vertical.down.right)];
  view.addChild(sprite,...paws);view.scale.set(animalScale(k));catRig={sprite,paws};
 }
 view.addChild(body);
 const name=new Text({text:k.name,style:{fontFamily:'system-ui',fontSize:8,fontWeight:'600',fill:0x665e4e}});name.anchor.set(.5,0);name.y=17;name.visible=false;view.addChild(name);
 return {view,body,catRig};
}
function pixelHeart(r:PixelPainter,time:number){
 const y=-34-Math.min(time,1.5)*3;
 r(-5,y,4,3,0xc98576);r(1,y,4,3,0xc98576);r(-5,y+3,10,3,0xc98576);r(-3,y+6,6,2,0xc98576);r(-1,y+8,2,2,0xc98576);
}
function reactionPixels(r:PixelPainter,reaction:Reaction|null,time:number){
 if(reaction==='happy')pixelHeart(r,time);
 if(reaction==='play'){
  const x=Math.round(Math.sin(time*8)*11),y=-27-Math.abs(Math.round(Math.sin(time*8)*9));
  r(x-3,y,6,5,0xc86d72);r(x-2,y-1,4,2,0xe9a2a3);r(x,y+4,3,2,0xf5c987);
 }
 if(reaction==='treat'){
  const y=-26-Math.round(time*4);
  r(-4,y,8,5,0xb67d4d);r(-3,y-1,6,4,0xf0cd90);
  r(-1,y,2,1,0x996341);r(7,y+5,2,2,0xdaaa63);r(-9,y+8,2,2,0xe1ad75);
 }
}

export function paintAnimal(k:Kitten,direction:Direction,frame:number,moving:boolean,reaction:Reaction|null,time:number,r:PixelPainter){
 const hop=reaction==='play'?Math.round(Math.abs(Math.sin(time*8))*4):0;
 drawAnimal(k,direction,frame,moving,reaction,time,(x,y,w,h,c,a)=>r(x,y-hop,w,h,c,a));
 reactionPixels(r,reaction,time);
}

// Draw discrete pixel poses: paws alternate across a four-frame contact / passing cycle.
function drawAnimal(k:Kitten,direction:Direction,frame:number,moving:boolean,reaction:Reaction|null,time:number,r:PixelPainter){
 const species=speciesOf(k),palettes=[[0xd9a16b,0xf2c98d,0xb47d51],[0xe7e3d3,0xfff5de,0xbdb9ad],[0x9a968c,0xc0beb1,0x6a6964],[0xd7bd94,0xead5ad,0xaa916c],[0x55595a,0x7b8180,0x3b4244],[0xc19179,0xe4bfa0,0x986c59]];
 const age=lifeStage(k);
 let [body,light,dark]=palettes[k.coat%6];
 if(species==='duck'||species==='chicken'){
  body=species==='chicken'?[0xf5d58d,0xe4bd83,0xe9dfc3,0xf5eee0][age]:[0xf2d67e,0xe5c183,0xb29d7a,0xd8c4a3][age];
  light=0xffedb0;dark=0xd7a54f;
 }
 if(['cow','sheep','pig'].includes(species)){
  body=species==='cow'?0xf4eee0:species==='sheep'?0xf3eee1:0xe9a5a0;
  light=0xffffff;dark=species==='cow'?0x6b5144:0x9b6b5c;
 }
 if(species==='plant'||species==='flower'){
  const variants=species==='flower'?FLOWERS:PLANTS;
  const variant=collectibleId(k).split(':')[1];
  const index=Math.max(0,variants.findIndex(name=>name===variant));
  const growth=k.growth??0,height=6+growth*5,top=7-height;
  const greens=[0x61894c,0x87a658,0x54846e,0x496f52,0x74914e];
  const leaf=greens[index%greens.length],light=greens[(index+1)%greens.length];
  r(-1,top,2,height,leaf);
  r(-6,5-Math.floor(height/2),5,3,light);r(2,2-Math.floor(height/2),6,3,leaf);
  if(growth>=2){
   if(species==='flower'){
    const petals=[0xd76277,0xeeb75d,0xfff4de,0xffd4c7,0x8f88cb,0xa177bf,0xe59943,0xe89eaf,0xdf656d,0xce85b8];
    const shade=petals[index];
    if(index===1||index===3||index===9){r(-6,top-5,12,5,shade);r(-4,top,8,4,shade);r(-6,top-7,3,4,shade);r(3,top-7,3,4,shade);}
    else if(index===4||index===5){r(-5,top-8,10,13,shade);r(-9,top-3,18,5,shade);}
    else {r(-8,top-3,16,7,shade);r(-5,top-6,10,13,shade);}
    r(-2,top-1,4,4,index===8?0x64434c:0xf5d77e);
    if(hasWorm(k)){r(2,top+2,7,3,0x59763f);r(7,top,3,3,0x9eba63);r(8,top,1,1,0x423e30);}
   }else{
    r(-9,top+4,8,4,light);r(2,top+1,8,4,leaf);
    const tips=[0x96b871,0xaec58a,0xda6452,0xda8b4c,0xf0bd56,0xd75364,0xa582bb,0x77968b,0x9bb767,0xd56e46];
    if([2,5,8,9].includes(index)){r(-7,top+5,5,5,tips[index]);r(4,top+3,5,5,tips[index]);}
    else if(index===4){r(-6,top-6,12,10,tips[index]);r(-3,top-3,6,5,0x77543c);}
    else if(index===3){r(-4,3,8,5,tips[index]);r(-2,8,4,3,tips[index]);}
    else{r(-3,top-4,6,7,tips[index]);r(-6,top-1,4,3,tips[index]);r(2,top-3,4,3,tips[index]);}
   }
  }
  if(reaction==='water'){for(let i=0;i<3;i++){const y=-25+((time*15+i*7)%26);r(-8+i*8,y,2,4,0x69a9bd);r(-9+i*8,y+2,4,2,0x69a9bd);}}
  return;
 }
 if(species==='snail'){
  const left=direction==='left';
  const px=(x:number,y:number,w:number,h:number,c:number)=>r(left?-x-w:x,y,w,h,c);
  const head=direction==='up'||direction==='down'?1:7;
  const stretch=moving?frame%2:0;
  r(-13,10,27,3,0x62704d,.2);
  px(-12,4,24+stretch,6,0x718758);px(-9,3,22+stretch,4,0xb1bf7c);
  const shell=[0xe5b390,0xda9a75,0xbf816e,0x9c6c83][age];
  px(-10,-7,15,14,0xa96a55);px(-8,-8-age,10+age,12+age,shell);px(-7,-8,12,11,shell);
  px(-6,-6,6+age,2,0xf1c39b);px(-6,-4,2,3+age,0xf1c39b);
  if(age>=1)px(-4,0,6,2,0xf1c39b);
  if(age===3)px(1,-5,2,5,0xe6aeac);
  if(age>=2)px(-2,-3,3,3,0xf2d3a7);
  px(head,-1,7,7,0x9bab70);px(head,-6,2,6,0x9bab70);px(head+4,-5,2,5,0x9bab70);
  if(direction!=='up'){px(head,-7,2,2,0x4e5140);px(head+4,-6,2,2,0x4e5140);px(head+3,2,3,2,0xd49b84);}
  return;
 }
 if(species==='frog'){
  const green=[0x97ae71,0x8db468,0x779e59,0x689655][age],foot=4+age;
  r(-11,9,23,4,0x63774b,.2);r(-10,-3,21,13,green);
  r(-8-foot,5,foot,6,0x527944);r(7,5,foot,6,0x527944);
  r(-10,-8-age,8,7+age,0x8bb56a);r(4,-8-age,8,7+age,0x8bb56a);
  if(age===0)r(-2,9,5,4,green);
  if(direction!=='up'){
   if(direction!=='right')r(-7,-6-age,3,3,0x374a33);
   if(direction!=='left')r(6,-6-age,3,3,0x374a33);
   r(-4,3,10,2,0x45683d);r(-9,0,3,2,0xd9a58b);r(8,0,3,2,0xd9a58b);
  }
  if(moving)r(frame%2?-13:8,9,6,3,0x527944);
  if(age>=2){r(-3,-4,6,2,0xa7c586);r(-6,-1,3,2,0x527944);}
  if(age===3){r(0,-1,4,2,0xb4ce91);r(4,1,3,2,0x527944);}
  return;
 }
 if(species==='bee'||species==='butterfly'){
  const base=r;
  const turn=species==='bee'?{right:0,down:1,left:2,up:3}[direction]:{up:0,right:1,down:2,left:3}[direction];
  r=(x,y,w,h,c,a)=>turn===1?base(-y-h,x,h,w,c,a):turn===2?base(-x-w,-y-h,w,h,c,a):turn===3?base(y,-x-w,h,w,c,a):base(x,y,w,h,c,a);
  const flutter=Math.round(Math.sin(time*12)*2);
  base(-7,10,15,3,0x63774b,.12);
  const wingSize=6+age*2;
  if(species==='bee'){
   r(-wingSize-1,-10+flutter,wingSize,8+age,0xd6e6d5);r(3,-10-flutter,wingSize,8+age,0xd6e6d5);
   r(-7,-3,16,10,age===0?0xf2d283:0xe3bb57);
   r(4,-3,3,10,0x675642);
   if(age>=1)r(-2,-3,3,10,0x675642);
   if(age>=2)r(-6,-2,2,8,0x816b4a);
   r(8,-2,5,7,0x675642);r(10,0,2,2,0xf4edcf);
   if(age===3){r(-10,0,3,2,0x675642);r(0,-8+flutter,3,2,0xf4ead2);}
  }else{
   const wing=[0xc3a0cc,0xd8a191,0xe0bc72][k.coat%3];
   r(-wingSize-4,-11-age+flutter,wingSize,13+age,wing);r(4,-11-age-flutter,wingSize,13+age,wing);
   r(-wingSize-2,2+flutter,wingSize-2,6+age,wing);r(4,2-flutter,wingSize-2,6+age,wing);
   r(-1,-12,4,21,0x665440);r(-5,-16,3,6,0x665440);r(4,-16,3,6,0x665440);
   if(age>=2){r(-9,-5+flutter,3,2,0xf4e6c6);r(7,-5-flutter,3,2,0xf4e6c6);}
   if(age===3){r(-9,4+flutter,4,3,0x77567d);r(6,4-flutter,4,3,0x77567d);}
  }
  return;
 }
 const gait=moving?[0,3,0,-3][frame%4]:0,bob=moving?(frame%2?1:0):0;
 r(-11,9,24,4,0x775b43,.18);

 const side=direction==='left'||direction==='right',flip=direction==='left'?-1:1;
 const px=(x:number,y:number,w:number,h:number,c:number)=>r(side&&flip<0?-x-w:x,y+bob,w,h,c);
 if(paintSunroomPet(species,k.coat%6,age,direction,gait,px)||paintFarmPet(species,k.coat%6,age,direction,gait,px))return;
 if(species==='hamster'){
  const fur=[0xc88e5d,0xe3c1a2,0xb79c88,0xe8c58a,0x96857c,0xd39c7e][k.coat%6];
  px(-9-age,-12-age,18+age*2,20+age,0x8f664e);px(-7-age,-14-age,14+age*2,21+age,fur);
  const ears=-17-age;
  px(-9,ears,5,7,fur);px(4,ears,5,7,fur);px(-8,ears+1,3,3,0xe6ae9f);px(5,ears+1,3,3,0xe6ae9f);
  if(age>=2)px(-8,-14-age,16,3,0xffebcf);
  if(age===3){px(-11,-3,6,6,fur);px(6,-4,6,7,fur);}
  px(-8+gait,6,5,4,0xa97760);px(3-gait,6,5,4,0xa97760);
  if(direction!=='up'){
   px(-7,-6,14,11,0xffebcf);px(-10,-5,5,4,0xe6a89a);px(5,-5,5,4,0xe6a89a);
   if(!side)px(-5,-9,3,3,0x513936);
   px(3,-9,3,3,0x513936);px(side?8:-1,-4,3,2,0xb76765);
   if(age>=2)px(-4,0,8,2,0xe9c8a8);
   if(age===3)px(-1,2,3,3,0xd9a473);
  }else px(-4,-5,8,9,0xab7e60);
  return;
 }
 if(species==='turtle'){
  px(-9+gait,4,5,5,0x6b8d57);px(5-gait,4,5,5,0x6b8d57);
  px(-10-age,-6-age,20+age*2,14+age,0x576247);
  px(-8-age,-8-age,16+age*2,14+age,0x81965d);px(-5,-8,10,10,0xa9af71);
  if(age>=1){px(-6,-7,2,6,0x667b52);px(3,-7,2,6,0x667b52);px(-6,-2,11,2,0x667b52);}
  if(age===3){px(-10,-4,2,6,0xd0be85);px(8,-4,2,6,0xd0be85);}
  if(age>=2)px(-4,-8,7,2,0xd0be85);
  if(age===3)px(-3,-5,5,2,0xd0be85);
  const x=side?8:-5,y=direction==='up'?-17:side?-7:1;
  px(x,y,12,8,0x72945e);px(x+2,y,8,5,0x9bb47a);
  if(direction!=='up'){px(x+8,y+2,2,2,0x3b4936);if(!side)px(x+2,y+2,2,2,0x3b4936);px(x+8,y+5,3,1,0xe1ad92);}
  return;
 }
 if(species==='fox'){body=0xcf754d;light=0xffe6bb;dark=0x874f41;}
 if(species==='goat'){body=0xdbd3bc;light=0xf8eed9;dark=0x807768;}
 // Back and front paws move in opposing phases while the torso stays grounded.
 if(species==='duck'||species==='chicken'){px(-7+gait,6,7,4,0xd99043);px(3-gait,6,7,4,0xd99043);}
 else {px(-8+gait,3,4,8,dark);px(5-gait,3,4,8,dark);if(side){px(-4-gait,4,4,7,light);px(9+gait,4,4,7,light);}}
 const torso=9+age;
 px(-torso,-6-age,torso*2+2,14+age,dark);
 px(1-torso,-5-age,torso*2,12+age,body);
 px(-6,-2,13+age,7,light);
 if(species==='cow'){
  px(-7,-5-age,4+age,5+age,0x6b5144);
  if(age>=1)px(4,-1,4+age,5,0x6b5144);
 }
 if(species==='sheep')for(let x=-9-age;x<9+age;x+=5){
  px(x,-7-age,5,4+age,0xffffff);px(x,2,5,4+Math.floor(age/2),0xe8e4d4);
 }
 if(species==='fox'){
  px(-15-age,-5-age,9+age,6+age,body);px(-17-age,-8-age,6+age,5+age,light);
 }else if(species==='rabbit'){
  px(-13-age,-1,4+age,5+Math.floor(age/2),light);
 }else if(species==='duck'||species==='chicken'){
  px(-9,-3,10+age,6,age>=2?light:dark);
  if(age>=1)px(-13-age,-4-age,7+age,5,dark);
 }else if(['cow','sheep','pig'].includes(species)){
  px(-13-age,-5,5+age,4,dark);
  if(species==='pig'&&age>=2)px(-15-age,-8,3,5,body);
 }else{
  const wag=Math.round(Math.sin(time*5)*3);
  px(-13-age,-5+wag,6+age,4,body);px(-14-age,-8-age+wag,4,6+age,body);
 }
 const headX=side?3:-10,headY=-16-Math.floor(age/2);
 px(headX-1,headY-1,21,17+Math.floor(age/2),dark);px(headX,headY,19,15+Math.floor(age/2),body);
 if(species==='chicken'&&age>=1){
  px(headX+5,-19-age,4+age*2,3+age,0xbd6755);
  if(age===3)px(headX+13,-4,4,4,0xc47160);
 }
 if(species==='pig'){
  px(headX+1,-20-age,5,5+age,0xd48b86);px(headX+13,-20-age,5,5+age,0xd48b86);
  px(headX+7,-7,7+age,4+Math.floor(age/2),0xd18a85);
 }
 if(species==='cow'){
  px(headX-3,-17,5,5,body);px(headX+17,-17,5,5,body);
  if(age>=1){px(headX-2,-18-age,4,age+2,0xe4d6ac);px(headX+17,-18-age,4,age+2,0xe4d6ac);}
  if(age===3){px(headX-3,-22,2,4,0xe4d6ac);px(headX+20,-22,2,4,0xe4d6ac);}
 }
 if(species==='rabbit'){
  const height=8+age*3;
  px(headX+1,-16-height,5,height+3,body);px(headX+12,-15-height,5,height+2,body);
  px(headX+2,-14-height,2,height-1,0xe8b3a5);px(headX+13,-13-height,2,height-2,0xe8b3a5);
 }else if(species==='fox'){
  px(headX,-22-age,6+Math.floor(age/2),8+age,body);px(headX+13,-22-age,6,8+age,body);
  px(headX+2,-20-age,3,4+age,0xf6af96);px(headX+14,-20-age,3,4+age,0xf6af96);px(headX+3,-7,13,6,light);
 }else if(species==='goat'){
  px(headX-3,-17,6,6,dark);px(headX+16,-17,6,6,dark);
  if(age>=1){px(headX+2,-19-age*2,3,3+age*2,0xbe9e77);px(headX+14,-19-age*2,3,3+age*2,0xbe9e77);}
  if(age>=2)px(headX+7,-3,5,age*2,light);
 }else if(species==='dog'){
  px(headX-3,-16,6,7+age*2,dark);px(headX+16,-16,6,7+age*2,dark);
  if(age>=1)px(headX+6,-8,8+age,5+age,light);
  if(age===3)px(headX+7,0,7,5,light);
 }else if(species==='cat'){
  px(headX,-20-age,6,7+age,body);px(headX+13,-20-age,6,7+age,body);
  px(headX+2,-19-age,2,3+age,0xe8b3a5);px(headX+14,-19-age,2,3+age,0xe8b3a5);
  if(age>=2){px(headX+7,-16,5,2,dark);px(headX+9,-14,2,2,dark);}
  if(age===3){px(headX-2,-4,5,4,light);px(headX+16,-4,5,4,light);}
 }else if(species==='sheep'){
  px(headX+2,-18-age,15,5+age,light);
 }
 if(direction!=='up'){
 const eyes=reaction==='happy'||reaction==='treat',blink=!moving&&Math.floor(time*2)%9===8;
 if(side){px(headX+12,-11,3,eyes||blink?1:3,0x454338);}else {px(-6,-11,3,eyes||blink?1:3,0x454338);px(5,-11,3,eyes||blink?1:3,0x454338);}
 if(!eyes&&!blink){px(side?headX+13:-5,-11,1,1,0xfff4de);if(!side)px(6,-11,1,1,0xfff4de);}
 if(!side&&species!=='duck'&&species!=='chicken'){px(-8,-7,3,2,0xe3a399);px(6,-7,3,2,0xe3a399);}
 px(side?headX+15:-1,-6,(species==='duck'||species==='chicken')?5+age:3,3,(species==='duck'||species==='chicken')?0xe59a42:0xb77467);
 }else {px(-6,-14,2,5,dark);px(4,-14,2,5,dark);}
 if(k.adopted){
  const collar=[0xb48382,0x819671,0x758aab,0x987ba3][age];
  px(-7,-1,15,2,collar);
  px(0,0,age===3?5:3,age===3?5:3,0xf1cf79);
 }

}

export function poseAnimal(g:Graphics,k:Kitten,direction:Direction,frame:number,moving:boolean,reaction:Reaction|null,time:number){
 g.clear();g.scale.set(animalScale(k));g.rotation=0;
 paintAnimal(k,direction,frame,moving,reaction,time,(...args)=>rect(g,...args));
}

// Use the supplied poses for orange cats; other coats retain their original artwork.
export function poseCatSprite(rig:CatRig,body:Graphics,artwork:CatArtwork,direction:Direction,frame:number,moving:boolean,reaction:Reaction|null,time:number,adopted:boolean,stage=0){
 const {sprite,paws}=rig;
 body.clear();rect(body,-12,9,24,4,0x775b43,.18);
 const side=direction==='left'||direction==='right';
 sprite.rotation=0;sprite.y=10;sprite.scale.set(direction==='left'?-1:1,1);
 if(side){
  sprite.texture=artwork.walk[moving?frame%artwork.walk.length:3];sprite.anchor.set(.5,38/48);
  paws.forEach(paw=>{paw.visible=false;});
 }else{
  const pose=artwork.vertical[direction==='up'?'up':'down'];sprite.texture=pose.body;sprite.anchor.set(.5,38/31);
  const gait=moving?[0,-2,0,2][frame%4]:0;
  paws[0].texture=pose.left;paws[1].texture=pose.right;
  paws.forEach((paw,i)=>{paw.visible=true;paw.position.set(i===0?-24:0,3+(i===0?gait:-gait));});
 }
 if(reaction==='play'){
  const hop=Math.round(Math.abs(Math.sin(time*8))*4);
  sprite.y-=hop;paws.forEach(paw=>{paw.y-=hop;});
 }
 reactionPixels((...args)=>rect(body,...args),reaction,time);
 if(adopted)rect(body,10,-3,4+stage,4,[0xe4a4a0,0xf1cf79,0xaab9dc,0xd9a8d7][stage]);
}
