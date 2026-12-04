import {Container,Graphics,Text} from 'pixi.js';
import {doorDirection} from './rooms';
import type {Furniture,Kitten,RoomDefinition} from './types';
export const TILE=24;
const C={outline:0x715744,wood:0xc49365,light:0xf1d6a7,green:0x8c9c70,darkGreen:0x526d4d,cream:0xf4e8cd};
export function rect(g:Graphics,x:number,y:number,w:number,h:number,color:number,alpha=1){g.rect(Math.round(x),Math.round(y),w,h).fill({color,alpha});}
function outlined(g:Graphics,x:number,y:number,w:number,h:number,color:number,border=C.outline){rect(g,x,y,w,h,border);rect(g,x+2,y+2,w-4,h-4,color);}
export function furnitureArt(f:Furniture){const g=new Graphics(),w=f.w*TILE,h=f.h*TILE;g.position.set(f.x*TILE,f.y*TILE);if(f.kind!=='rug')rect(g,3,5,w,h,0x6b4c32,.12);
 switch(f.kind){
 case 'rug':outlined(g,0,0,w,h,0xc3c9a0,0xa2ad82);outlined(g,5,5,w-10,h-10,0xe9dfbb,0xe1cda1);outlined(g,10,10,w-20,h-20,0xd9b58d,0xb68c6e);for(let x=15;x<w-10;x+=12)for(let y=15;y<h-10;y+=12){rect(g,x,y,3,3,0xe8ccaa);rect(g,x+4,y+4,2,2,0xc39978);}for(let y=3;y<h;y+=6){rect(g,-4,y,4,2,0xc4b48a);rect(g,w,y,4,2,0xc4b48a);}break;
 case 'sofa':outlined(g,0,0,w,h,0x899c79);outlined(g,5,5,w-10,16,0xb3bf99);outlined(g,6,24,33,h-30,0xa9b78c);outlined(g,41,24,33,h-30,0xa9b78c);outlined(g,76,24,w-82,h-30,0xa9b78c);outlined(g,-4,15,13,h-17,0x8b9e78);outlined(g,w-9,15,13,h-17,0x8b9e78);outlined(g,12,27,22,22,0xf2ddaf);rect(g,17,32,12,12,0xf7e9c9);outlined(g,79,26,23,23,0xc88d6f);for(let x=83;x<99;x+=5)rect(g,x,30,2,15,0xe1ae8a);break;
 case 'shelf':outlined(g,0,0,w,h,0xb48358);rect(g,4,7,w-8,h-15,0x846044);for(let x=8;x<w-12;x+=10){const colors=[0xa5b18c,0xd7b180,0xb57158,0xe8d6aa];rect(g,x,12+(x%3)*2,7,23,colors[(x/10|0)%4]);rect(g,x+1,16,5,2,0xf4e5c7);}rect(g,0,h-7,w,7,0xd2a270);rect(g,4,2,w-8,4,0xe0b78b);break;
 case 'plant':outlined(g,w/2-10,h-19,22,18,0xb47d5d);rect(g,w/2-12,h-21,26,5,0xe1ad87);rect(g,w/2,h-40,3,23,C.darkGreen);for(const [x,y]of [[-17,-36],[3,-42],[-15,-53],[4,-57],[-3,-64]]){rect(g,w/2+x,h+y,15,10,C.darkGreen);rect(g,w/2+x+2,h+y-3,11,11,0x819b63);rect(g,w/2+x+5,h+y-2,2,8,0xa6b77e);}break;
 case 'table':
  outlined(g,0,0,w,h,0xc39568);outlined(g,4,3,w-8,h-10,0xe3bb87);rect(g,7,7,w-14,2,0xf0d1a0);
  // Leave the centre column clear for the twin-bell clock.
  outlined(g,8,12,15,21,0xe9e0ba);rect(g,10,14,11,17,0xf9edcc);rect(g,15,14,1,17,0xbaa07b);
  for(let y=17;y<29;y+=4){rect(g,11,y,3,1,0xc1ac83);rect(g,17,y,3,1,0xc1ac83);}
  outlined(g,w-20,12,12,13,0xf7ecd3);rect(g,w-17,15,6,5,0x8c6350);outlined(g,w-9,15,5,7,0xf4e6c5);break;
 case 'bed':outlined(g,0,0,w,h,0xb89876);outlined(g,4,4,w-8,h-8,0xe5c39c);outlined(g,9,9,w-18,h-18,0xd4ab8b);rect(g,14,14,w-28,h-28,0xf4d9b6);break;
 case 'bowl':outlined(g,1,3,w-2,h-5,0x8a9c92);outlined(g,4,5,w-8,h-10,0xb8d2c9);rect(g,7,8,w-14,h-16,0xe0eee3);break;
 case 'desk':outlined(g,0,0,w,h,C.wood);break;
 case 'plot':outlined(g,0,0,w,h,0x805737,0xb7986c);rect(g,4,3,w-8,h-6,0x64452f);for(let y=6;y<h-4;y+=5)rect(g,6,y,w-12,2,0x986845);rect(g,4,h-5,w-8,2,0x527d76);break;
 case 'pot':outlined(g,5,15,w-10,h-18,0xc48c72,0x95644e);outlined(g,2,10,w-4,12,0xe2b195,0xb17e62);rect(g,7,12,w-14,5,0x634c3a);rect(g,10,25,3,h-32,0xe9bc9f);break;
 case 'fence':for(let x=3;x<w;x+=12){rect(g,x,0,4,h,0xb48358);rect(g,x-2,2,8,4,0xd1a16d);rect(g,x-2,h-6,8,4,0xd1a16d);}break;
 case 'pond':outlined(g,0,0,w,h,0x8b9c84,0x6a826f);outlined(g,5,5,w-10,h-10,0x579b9e,0x789c90);rect(g,10,10,w-20,h-20,0x71b7b7);for(let y=15;y<h-10;y+=15){rect(g,14+y%17,y,20,2,0xa2d5c7);rect(g,w-36,y+5,13,2,0x529898);}rect(g,17,h-24,16,8,0x648c56);rect(g,20,h-27,8,5,0x83a764);rect(g,24,h-27,3,3,0xf1c6ce);for(let y=9;y<h-5;y+=16){rect(g,-2,y,6,8,0xa9af95);rect(g,w-3,y+4,6,7,0x8d9c84);}break;
 case 'clock': {
  const ink=0x67443e,red=0xb96255,highlight=0xe39876,face=0xffebbf;
  rect(g,-1,18,27,5,ink,.23);
  rect(g,2,15,4,6,ink);rect(g,18,15,4,6,ink);
  rect(g,9,-9,6,5,ink);rect(g,10,-8,4,4,0xdbad71);
  rect(g,0,-6,8,6,ink);rect(g,16,-6,8,6,ink);
  rect(g,1,-7,6,4,highlight);rect(g,17,-7,6,4,highlight);
  rect(g,2,0,20,17,ink);rect(g,5,-3,14,23,ink);
  rect(g,3,1,18,15,red);rect(g,6,-2,12,21,red);
  rect(g,5,3,14,11,face);rect(g,7,1,10,15,face);
  for(const [x,y] of [[11,3],[7,8],[16,8],[11,13]])rect(g,x,y,1,1,0xbc926a);
  rect(g,11,5,2,5,ink);rect(g,12,8,4,2,ink);
  rect(g,6,-1,4,2,highlight);rect(g,13,17,5,1,0x924a44);
  break;
 }
 }return g;}
export function roomArt(room:RoomDefinition,furniture:Furniture[],includeFurniture=true){const c=new Container();const g=new Graphics();c.addChild(g);const w=room.width*TILE,h=room.height*TILE;
 if(room.id!=='sunroom')return outdoorArt(room,furniture,includeFurniture);
 rect(g,0,0,w,h,0x9d795b);rect(g,5,5,w-10,h-10,0xd9bc8d);rect(g,8,8,w-16,40,0xe6d7b6);
 // Individually laid timber floor tiles, with alternating joins.
 const shades=[0xe8cda1,0xe4c597,0xebd0a5,0xe5c79b,0xe9cca0];for(let y=2;y<room.height-1;y++)for(let x=1;x<room.width-1;x++){rect(g,x*TILE,y*TILE,TILE,TILE,shades[(x*7+y*13)%shades.length]);rect(g,x*TILE,y*TILE+23,24,1,0xc8a77d,.6);if((x+y%2)%3===0)rect(g,x*TILE,y*TILE,1,24,0xc8a77d,.6);if((x+y)%4===0)rect(g,x*TILE+5,y*TILE+7,11,1,0xf6dfb9,.7);if(room.floor[y*room.width+x]!==0){rect(g,x*TILE,y*TILE,TILE,TILE,0xb79b75);rect(g,x*TILE,y*TILE,TILE,3,0xe2cba1);rect(g,x*TILE,y*TILE+TILE-3,TILE,3,0x967653);}}
 rect(g,8,40,w-16,8,0xb7936a);rect(g,8,40,w-16,2,0xf3e4c6);rect(g,0,h-24,w,24,0x9b7754);rect(g,8,h-24,w-16,8,0xe0bd8c);rect(g,0,0,9,h,0x88684f);rect(g,w-9,0,9,h,0x88684f);
 // Two north-facing windows and stitched curtains.
 for(const x of [64,218]){if(room.exits.some(exit=>exit.at.y<=2&&Math.abs(exit.at.x*TILE-x)<TILE*3))continue;outlined(g,x,8,75,31,0xa5c6bc);rect(g,x+5,12,65,23,0xc9ddd0);rect(g,x+12,12,3,23,0xe9f0d9);rect(g,x+36,10,3,28,0xf8ebcd);rect(g,x+4,23,67,3,0xf8ebcd);rect(g,x-5,5,8,36,0xe4c39d);rect(g,x+72,5,8,36,0xe4c39d);for(let a=0;a<6;a++){rect(g,x-4+a*2,7,1,31,0xf6deba);rect(g,x+72+a*2,7,1,31,0xf6deba);}rect(g,x-3,38,82,5,0x896849);rect(g,x-4,37,84,3,0xf4deba);}
 // Framed botanical print.
 outlined(g,165,10,27,28,0xf5e9cb);rect(g,177,17,2,16,0x829269);rect(g,171,18,6,6,0x96a576);rect(g,179,23,6,6,0x96a576);
 // Sunshine in the room, kept translucent over the wood.
 g.poly([230,48,290,48,357,167,259,167]).fill({color:0xfff5cf,alpha:.23});g.poly([70,48,127,48,176,130,98,130]).fill({color:0xfff5cf,alpha:.18});
 // Entrance and the future garden threshold.
 for(const entrance of Object.values(room.entrances)){const x=entrance.x*TILE,y=entrance.y*TILE;rect(g,x-12,y+5,48,16,0xc5b58e);for(let a=0;a<45;a+=6)rect(g,x-10+a,y+7,1,12,0xac9f7b);if(entrance.y>=room.height-2){rect(g,x-TILE,h-TILE,3*TILE,TILE,0xd3b58a);for(let a=x-TILE;a<x+2*TILE;a+=8)rect(g,a,h-20,1,16,0xb99871);}}
 for(const exit of room.exits){const {x,y}=exit.at;const nearest=Math.min(x,room.width-x-1,y,room.height-y-1);const horizontal=nearest===room.width-x-1||nearest===x;const outward=horizontal?(nearest===x?'←':'→'):(nearest===y?'↑':'↓');if(horizontal){const px=nearest===x?2:w-26;outlined(g,px,(y-1)*TILE,22,3*TILE,0x6d4d36);rect(g,px+4,(y-1)*TILE+4,14,3*TILE-8,0xa8754e);rect(g,px+7,y*TILE,3,3,0xf1d28c);rect(g,px+14,y*TILE,3,3,0xf1d28c);}else{const py=nearest===y?2:h-26;outlined(g,(x-1)*TILE,py,3*TILE,22,0x6d4d36);rect(g,(x-1)*TILE+4,py+4,3*TILE-8,14,0xa8754e);rect(g,x*TILE,py+7,3,3,0xf1d28c);rect(g,x*TILE,py+14,3,3,0xf1d28c);}const arrow=new Text({text:outward,style:{fontFamily:'system-ui',fontSize:14,fontWeight:'700',fill:{color:0x526d4d,alpha:.55}}});arrow.anchor.set(.5);arrow.position.set((x+.5)*TILE,(y+.5)*TILE);c.addChild(arrow);const label=new Text({text:exit.label,style:{fontFamily:'system-ui',fontSize:7,fontWeight:'600',fill:{color:0x526d4d,alpha:.68}}});label.anchor.set(.5);label.position.set(horizontal?(nearest===x?38:w-38):(x+.5)*TILE,horizontal?(y+.5)*TILE:(nearest===y?38:h-38));c.addChild(label);}
 const rugs=furniture.filter(f=>f.kind==='rug'),rest=furniture.filter(f=>f.kind!=='rug'&&(includeFurniture||['plot','pot','pond'].includes(f.kind))).sort((a,b)=>(a.y+a.h)-(b.y+b.h));[...rugs,...rest].forEach(f=>c.addChild(furnitureArt(f)));return c;}
const palettes=[[0xd9a16b,0xf2c98d,0xb47d51],[0xe7e3d3,0xfff5de,0xbdb9ad],[0x9a968c,0xc0beb1,0x6a6964],[0xd7bd94,0xead5ad,0xaa916c],[0x55595a,0x7b8180,0x3b4244],[0xc19179,0xe4bfa0,0x986c59]];
export function kittenArt(k:Pick<Kitten,'coat'|'adopted'|'name'>,label=true){const c=new Container();const g=new Graphics();c.addChild(g);const [body,light,dark]=palettes[k.coat%palettes.length];rect(g,-11,8,24,5,0x775b43,.2);rect(g,-8,-4,19,15,dark);rect(g,-9,-6,19,15,body);rect(g,-7,4,4,7,light);rect(g,5,4,4,7,light);rect(g,9,-1,7,4,body);rect(g,13,-6,4,7,body);rect(g,-10,-15,20,17,body);rect(g,-10,-19,6,8,body);rect(g,4,-19,6,8,body);rect(g,-8,-17,3,4,0xe8b3a5);rect(g,6,-17,2,4,0xe8b3a5);rect(g,-7,-7,3,3,0x454338);rect(g,4,-7,3,3,0x454338);rect(g,-5,-7,1,1,0xf8f2da);rect(g,4,-7,1,1,0xf8f2da);rect(g,-1,-3,3,2,0xb77467);rect(g,-4,-1,3,1,light);rect(g,3,-1,3,1,light);if(k.coat%3===0){rect(g,-4,-13,2,4,dark);rect(g,1,-13,2,4,dark);rect(g,-3,0,7,4,light);}if(k.adopted){rect(g,-7,0,14,2,0x8d9c75);rect(g,-1,1,3,3,0xf1cf79);}if(label){const name=new Text({text:k.name,style:{fontFamily:'system-ui',fontSize:8,fontWeight:'600',fill:0x665e4e}});name.anchor.set(.5,0);name.position.set(0,16);c.addChild(name);}return c;}

export const groundFurniture=(f:Furniture)=>['rug','plot','pot','pond'].includes(f.kind);
function outdoorArt(room:RoomDefinition,furniture:Furniture[],includeFurniture:boolean){
 const c=new Container(),g=new Graphics();c.addChild(g);const w=room.width*TILE,h=room.height*TILE;
 const farm=room.id==='animal-farm',crops=room.id==='plant-farm',flowers=room.id==='flower-garden';
 const grass=farm?[0xa6ad72,0xaeb57a,0xa0aa70]:flowers?[0xb4c59e,0xb8c9a4,0xaec199]:crops?[0x9b9869,0xa39d70,0x949363]:[0x8eaf7c,0x96b783,0x88a975];
 rect(g,0,0,w,h,grass[0]);
 for(let y=0;y<room.height;y++)for(let x=0;x<room.width;x++){
  rect(g,x*TILE,y*TILE,TILE,TILE,grass[(x*7+y*11)%3]);
  if((x*3+y)%4===0){rect(g,x*TILE+5,y*TILE+13,2,4,0x6f9464,.5);rect(g,x*TILE+8,y*TILE+11,2,6,0x789f6a,.6);}
 }
 // The paths follow actual door approaches; flat ground never adds invisible obstacles.
 const pathColor=flowers?0xe3d8bd:farm?0xc8b486:crops?0xbca47b:0xc8c49b;
 for(let y=2;y<room.height-1;y++)for(let x=1;x<room.width-1;x++){
  const path=crops?x%3===1:flowers?x===10||y===7:farm?y===7||x===2:x===10||y===8||y===7;
  if(path){rect(g,x*TILE,y*TILE,TILE,TILE,pathColor);rect(g,x*TILE+4,y*TILE+5,3,2,0xf4e7c6,.45);rect(g,x*TILE+14,y*TILE+16,4,2,0x887b5a,.22);}
 }
 // Dense hedges sit on the blocked edge tiles, framing the open-air rooms.
 for(let x=0;x<w;x+=18){rect(g,x,3,18,25,0x536f50);rect(g,x+2,1,13,18,0x739263);rect(g,x+6,4,5,7,0x8eab78);}
 for(let y=25;y<h;y+=18)for(const x of [0,w-12]){rect(g,x,y,12,20,0x5c7c53);rect(g,x+2,y+2,8,11,0x81a16b);}
 rect(g,8,h-12,w-16,12,0x668550);
 if(farm){
  // Red barn, cream trim and stacked hay in the north border.
  outlined(g,54,7,135,34,0xb56f53,0x78523b);rect(g,48,3,147,8,0x795a49);rect(g,61,12,121,3,0xe8d9af);outlined(g,105,16,35,26,0x795645,0xe8d9af);rect(g,121,18,3,23,0xe8d9af);
  for(let x=240;x<365;x+=37){outlined(g,x,10,32,28,0xd2b36d,0x9d814c);rect(g,x+5,14,2,18,0xe7cd85);rect(g,x+24,14,2,18,0xb18c4d);}
 }else if(crops){
  // Irrigation channel, seed trays, and a small tool shelf.
  rect(g,24,47,w-48,5,0x728e89);rect(g,25,48,w-50,2,0xb5d2b8);
  outlined(g,50,9,155,28,0xb99a6b,0x796443);for(let x=58;x<190;x+=22){rect(g,x,15,16,16,0x665039);rect(g,x+5,12,5,14,0x8fa361);rect(g,x+3,14,10,4,0xb5bc80);}
  rect(g,355,12,4,25,0xa9a995);rect(g,346,9,23,5,0x677d73);rect(g,346,9,3,9,0x677d73);rect(g,366,9,3,9,0x677d73);
 }else if(flowers){
  // Pale arbor and blossom border distinguish the ornamental garden.
  for(const x of [105,330]){rect(g,x,6,8,39,0xd8cfb3);rect(g,x+2,6,3,39,0xf2ead1);}rect(g,96,8,251,8,0xe9dfc3);for(let x=105;x<340;x+=19)rect(g,x,3,5,17,0xf3ead0);
  for(let x=36;x<w-25;x+=23){rect(g,x,27,2,13,0x5c8050);rect(g,x-3,24,8,7,[0xd99aa6,0xdfbd6f,0xb5a0c6][Math.floor(x/23)%3]);rect(g,x,26,2,2,0xf6e0a0);}
 }else{
  // Garden canopy and low wildflower borders, with open sky light on the pond.
  for(const x of [35,380]){rect(g,x+19,18,10,28,0x7d6845);rect(g,x,0,47,29,0x4f7751);rect(g,x+5,0,37,21,0x71935c);rect(g,x+12,3,18,8,0x91ab70);}
  for(let x=36;x<w-25;x+=31){rect(g,x,h-21,2,8,0x6d8d57);rect(g,x-2,h-24,6,5,[0xd8c57f,0xb8a8c3,0xe0aa9c][Math.floor(x/31)%3]);}
 }
 // Every gate gets a visible threshold and a path into the room.
 for(const exit of room.exits){const {x,y}=exit.at,px=x*TILE,py=y*TILE;
  if(x<=1||x>=room.width-2){rect(g,x<=1?0:w-24,py-12,24,48,pathColor);for(const fy of [py-15,py+27]){rect(g,x<=1?5:w-10,fy,6,12,0x8f7452);rect(g,x<=1?3:w-12,fy,10,3,0xd3b88b);}}
  else{rect(g,px-12,y<=2?0:h-24,48,y<=2?72:24,pathColor);for(const fx of [px-16,px+27]){rect(g,fx,y<=2?30:h-20,6,17,0x8f7452);rect(g,fx-2,y<=2?30:h-20,10,3,0xd3b88b);}}
  const facing=doorDirection(room,exit);
  const arrow=new Text({text:facing.x<0?'←':facing.x>0?'→':facing.y<0?'↑':'↓',style:{fontFamily:'system-ui',fontSize:12,fontWeight:'700',fill:0x52664b}});
  arrow.anchor.set(.5);arrow.position.set(px+12,py+12);c.addChild(arrow);
  const marker=new Text({text:exit.label,style:{fontFamily:'system-ui',fontSize:7,fill:0x4e674b}});marker.anchor.set(.5);marker.position.set(x<=1?45:x>=room.width-2?w-45:px+12,y<=2?76:y>=room.height-2?h-42:py-9);c.addChild(marker);
 }
 furniture.filter(f=>includeFurniture||groundFurniture(f)).sort((a,b)=>a.y+a.h-b.y-b.h).forEach(f=>c.addChild(furnitureArt(f)));
 return c;
}
