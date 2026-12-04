import {useEffect,useRef,useState} from 'react';
import type {ReactNode,PointerEvent} from 'react';
import {ChevronDown,ChevronLeft,ChevronRight,ChevronUp,Hand,Droplets,Heart,Clock3} from 'lucide-react';
import {Application,Container,Graphics,Rectangle} from 'pixi.js';
import {findPath,walkable} from './game/rooms';
import {roomArt,TILE,furnitureArt,groundFurniture} from './game/art';
import {animalArt,poseAnimal,poseCatSprite,speciesOf,paintAnimal,animalScale,usesImportedCat} from './game/animals';
import {loadCatArtwork} from './game/catSprites';
import type {CatArtwork} from './game/catSprites';
import {hasWorm,interactionPosition,isRooted,rootedArtPosition} from './game/world';
import {playerPixels} from './game/player';
import {lifeStage,petDetails} from './game/companions';
import {acceptsWorldKey} from './game/input';
import {escapePath,reactionOrigin} from './game/behavior';
import type {CatRig} from './game/animals';
import type {Reaction,Direction} from './game/animals';
import type {Furniture,Kitten,Point,RoomDefinition,PlayerProfile} from './game/types';
interface Props{room:RoomDefinition;furniture:Furniture[];kittens:Kitten[];player:Point;profile?:PlayerProfile;controlsDisabled:boolean;exitsLocked:boolean;interactionKind?:'pet'|'water'|'clock';interactionId?:string;reducedMotion:boolean;onMove:(delta:Point,fresh:boolean)=>Point|undefined;onInteract:()=>void;onPet:(id:string)=>void;onSnailEat:(snailId:string,flowerId:string)=>void;onAlarm:()=>void;companionId?:string;careId?:string;onPosition:(id:string,p:Point)=>void;selected:string|null;interaction:{id:string;reaction:Reaction;sequence:number}|null}
type Actor={view:Container;body:Graphics;marker:Graphics;catRig?:CatRig;tile:Point;path:Point[];wait:number;step:number;label:string;direction:Direction;phase:number;reaction:Reaction|null;reactionTime:number};
export function RoomCanvas(props:Props){
 const host=useRef<HTMLDivElement>(null),latest=useRef(props);latest.current=props;
 const pressedKeys=useRef(new Map<string,Point>());
 const pointerMove=useRef<{direction:Point;stop:()=>void}|null>(null);
 const queued=useRef<{direction:Point;fresh:boolean}|null>(null);
 const walking=useRef(false);
 function clearMovement(){
  pressedKeys.current.clear();pointerMove.current?.stop();queued.current=null;
 }
 function queueMovement(direction:Point){queued.current={direction,fresh:!walking.current};}
 useEffect(()=>{if(props.controlsDisabled)clearMovement();},[props.controlsDisabled]);
 const [error,setError]=useState(false),[ready,setReady]=useState(false);
 useEffect(()=>{setReady(false);setError(false);let disposed=false;let removeInput:(()=>void)|undefined;const app=new Application();const actors=new Map<string,Actor>();let lastInteraction=latest.current.interaction?.sequence??0;
 async function init(){
 let catArtwork:CatArtwork|undefined;try{catArtwork=await loadCatArtwork();}catch{/* Procedural artwork keeps the room usable if an asset cannot load. */}
 if(disposed)return;
 await app.init({width:props.room.width*TILE,height:props.room.height*TILE,backgroundAlpha:0,antialias:false,resolution:2,autoDensity:true,preference:'webgl'});
 if(disposed){app.destroy(true,{children:true});return;}
 host.current?.appendChild(app.canvas);const root=new Container();app.stage.addChild(root);root.addChild(roomArt(props.room,props.furniture,false));const characters=new Container();characters.sortableChildren=true;root.addChild(characters);for(const f of props.furniture.filter(f=>!groundFurniture(f))){const view=furnitureArt(f);view.zIndex=(f.y+f.h)*TILE;if(f.kind==='clock'){
  view.eventMode='static';view.cursor='pointer';view.hitArea=new Rectangle(-2,-10,28,34);
  view.on('pointertap',()=>latest.current.onAlarm());
  for(const surface of props.furniture)if(surface.solid&&f.x>=surface.x&&f.x<surface.x+surface.w&&f.y>=surface.y&&f.y<surface.y+surface.h)view.zIndex=Math.max(view.zIndex,(surface.y+surface.h)*TILE+1);}characters.addChild(view);}
 app.stage.eventMode='static';app.stage.hitArea=new Rectangle(0,0,app.screen.width,app.screen.height);
 const player=new Container(),playerBody=new Graphics();player.addChild(playerBody);characters.addChild(player);
 let playerTile={...latest.current.player},stepTarget:Point|undefined;
 let playerStep=0,playerPhase=0,playerDirection:Direction='down',retryIn=0;
 const locks=new Graphics();root.addChild(locks);let lockState:boolean|undefined;
 const drawLocks=()=>{if(lockState===latest.current.exitsLocked)return;lockState=latest.current.exitsLocked;locks.clear();if(!lockState)return;for(const exit of latest.current.room.exits){const x=(exit.at.x+.5)*TILE,y=(exit.at.y+.5)*TILE;locks.rect(x-4,y-3,8,7).fill(0xe3c78d);locks.rect(x-3,y-7,6,5).stroke({color:0x7e6c50,width:2});locks.rect(x-1,y,2,2).fill(0x7e6c50);}};
 const drawPlayer=(dt:number)=>{
  const p=latest.current;
  retryIn-=dt;
  if(!stepTarget){
   playerTile=p.player;
   if(!p.controlsDisabled){
    const held=pointerMove.current?.direction??Array.from(pressedKeys.current.values()).at(-1);
    const intent=queued.current??(held&&retryIn<=0?{direction:held,fresh:false}:null);
    queued.current=null;
    if(intent){
     const {x,y}=intent.direction;
     playerDirection=x>0?'right':x<0?'left':y<0?'up':'down';
     stepTarget=p.onMove(intent.direction,intent.fresh);
     if(!stepTarget)retryIn=.075;
    }
   }
  }
  const moving=stepTarget!==undefined;
  if(stepTarget){
   playerStep=Math.min(1,playerStep+dt*7);
   const fraction=p.reducedMotion?1:playerStep;
   player.position.set((playerTile.x+.5+(stepTarget.x-playerTile.x)*fraction)*TILE,(playerTile.y+.5+(stepTarget.y-playerTile.y)*fraction)*TILE);
   playerPhase+=dt*11;
   if(playerStep===1){playerTile=stepTarget;stepTarget=undefined;playerStep=0;}
  }else player.position.set((playerTile.x+.5)*TILE,(playerTile.y+.5)*TILE);
  walking.current=stepTarget!==undefined;
  player.zIndex=player.y+12;playerBody.clear();const g=playerBody;
  const stride=moving&&!p.reducedMotion?Math.sin(playerPhase*5)*2:0;
  g.ellipse(0,10,9,3).fill({color:0x5b4637,alpha:.2});
  for(const pixel of playerPixels(latest.current.profile?.characterId,playerDirection,stride))g.rect(pixel.x,pixel.y,pixel.w,pixel.h).fill(pixel.color);
 };
 const moves:Record<string,Point>={w:{x:0,y:-1},ArrowUp:{x:0,y:-1},s:{x:0,y:1},ArrowDown:{x:0,y:1},ArrowLeft:{x:-1,y:0},d:{x:1,y:0},ArrowRight:{x:1,y:0}};
 const keydown=(event:KeyboardEvent)=>{
  if(!acceptsWorldKey(event,latest.current.controlsDisabled))return;
  if(event.key.toLowerCase()==='a'||event.key===' '||event.key==='Enter'){
   event.preventDefault();if(!event.repeat)latest.current.onInteract();return;
  }
  const move=moves[event.key]??moves[event.key.toLowerCase()];
  if(!move)return;
  event.preventDefault();
  if(event.repeat)return;
  pressedKeys.current.set(event.code||event.key,move);
  queueMovement(move);
 };
 const keyup=(event:KeyboardEvent)=>pressedKeys.current.delete(event.code||event.key);
 window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);
 window.addEventListener('blur',clearMovement);document.addEventListener('visibilitychange',clearMovement);
 removeInput=()=>{
  window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);
  window.removeEventListener('blur',clearMovement);document.removeEventListener('visibilitychange',clearMovement);
 };
 app.ticker.add(t=>{const dt=Math.min(t.deltaMS/1000,.05),p=latest.current;const ids=new Set(p.kittens.map(k=>k.id));
 drawPlayer(dt);drawLocks();
 for(const [key,a] of actors)if(!ids.has(key)){a.view.destroy({children:true});actors.delete(key);}
 for(const kitten of p.kittens){
 let a=actors.get(kitten.id);const label=`${kitten.name}:${kitten.adopted}:${speciesOf(kitten)}:${kitten.coat}:${kitten.size}:${usesImportedCat(kitten)}`;
 if(!a||a.label!==label){a?.view.destroy({children:true});const {view,body,catRig}=animalArt(kitten,catArtwork);
  const marker=new Graphics();view.addChildAt(marker,0);
  view.hitArea=new Rectangle(-19,-32,38,45);view.eventMode='static';view.cursor='pointer';
  view.on('pointertap',()=>{if(!latest.current.controlsDisabled)latest.current.onPet(kitten.id);});
  view.position.set((kitten.position.x+.5)*TILE,(kitten.position.y+.5)*TILE);characters.addChild(view);a={view,body,catRig,marker,tile:{...kitten.position},path:[],wait:2+Math.random()*5,step:0,label,direction:'down',phase:0,reaction:null,reactionTime:0};actors.set(kitten.id,a);}
 const companion=kitten.id===p.companionId;
 const gettingCare=kitten.id===p.careId;
 const interaction=p.interaction;
 if(interaction&&interaction.sequence!==lastInteraction&&interaction.id===kitten.id){
 a.reaction=interaction.reaction;a.reactionTime=0;a.wait=3;
 const origin=reactionOrigin(a.tile,a.path,a.step);
 a.tile={...origin};a.step=0;a.path=[];
 a.view.position.set((origin.x+.5)*TILE,(origin.y+.5)*TILE);
 p.onPosition(kitten.id,origin);
 if(a.reaction==='run'&&!isRooted(kitten)&&!p.reducedMotion)a.path.push(...escapePath(p.room,origin,p.furniture));
 }
 a.wait-=dt;a.reactionTime+=dt;
 if(((a.reaction==='happy'||a.reaction==='water'||a.reaction==='play'||a.reaction==='treat')&&a.reactionTime>2)||(a.reaction==='run'&&!a.path.length)){a.reaction=null;a.wait=2+Math.random()*3;}
 const snail=kitten.species==='snail'&&p.room.id==='flower-garden';
 if(snail&&!gettingCare&&!a.path.length&&!a.reaction&&a.wait<=0){
  const pests=p.kittens.filter(flower=>hasWorm(flower)).map(flower=>{
   const soil=interactionPosition(flower,p.furniture);
   const distance=Math.abs(soil.x-a.tile.x)+Math.abs(soil.y-a.tile.y);
   return {flower,soil,distance};
  }).sort((left,right)=>left.distance-right.distance);
  for(const pest of pests){
   if(pest.distance<=1){
    p.onSnailEat(kitten.id,pest.flower.id);
    a.reaction='treat';a.reactionTime=0;
    break;
   }
   const route=findPath(p.room,a.tile,pest.soil,p.furniture);
   if(route.length){a.path=route.slice(0,-1);break;}
  }
  if(pests.length)a.wait=1;
 }
 if(companion&&!p.reducedMotion&&!a.path.length&&!a.reaction&&a.wait<=0){
  if(Math.abs(a.tile.x-p.player.x)+Math.abs(a.tile.y-p.player.y)>2){
   a.path=findPath(p.room,a.tile,p.player,p.furniture).slice(0,-1);
  }
  a.wait=.5;
 }
 if(!companion&&!gettingCare&&!isRooted(kitten)&&(!p.reducedMotion||snail)&&!a.path.length&&!a.reaction&&a.wait<=0){const target={x:1+Math.floor(Math.random()*(p.room.width-2)),y:2+Math.floor(Math.random()*(p.room.height-3))};if(walkable(p.room,target,p.furniture))a.path=findPath(p.room,a.tile,target,p.furniture);a.wait=5+Math.random()*8;}
 const moving=!isRooted(kitten)&&(!p.reducedMotion||snail)&&!gettingCare&&(!a.reaction||a.reaction==='run')&&a.path.length>0;
 if(moving){const target=a.path[0];const dx=target.x-a.tile.x,dy=target.y-a.tile.y;a.direction=dx>0?'right':dx<0?'left':dy<0?'up':'down';const speed=a.reaction==='run'?5.5:snail?1.35:speciesOf(kitten)==='duck'?1.5:2.2;a.step=Math.min(1,a.step+dt*speed);a.phase+=dt*speed*(a.catRig&&(a.direction==='left'||a.direction==='right')?6:4);a.view.position.set((a.tile.x+.5+dx*(p.reducedMotion?0:a.step))*TILE,(a.tile.y+.5+dy*(p.reducedMotion?0:a.step))*TILE);if(a.step===1){a.tile=target;a.path.shift();a.step=0;if(p.reducedMotion)a.view.position.set((target.x+.5)*TILE,(target.y+.5)*TILE);p.onPosition(kitten.id,target);}}
 else a.phase+=dt;
 if(isRooted(kitten)){const point=rootedArtPosition(kitten,p.furniture,TILE);a.view.position.set(point.x,point.y);}
 if(p.reducedMotion&&!snail&&a.path.length){a.view.position.set((a.tile.x+.5)*TILE,(a.tile.y+.5)*TILE);a.path=[];a.step=0;}
 a.marker.clear();
 const reachable=kitten.id===p.interactionId&&!p.controlsDisabled;
 if(companion||reachable){
  a.marker.ellipse(0,10,14,5).stroke({color:reachable?0x356d5a:0xb0855c,width:reachable?2:1.5,alpha:.9});
 }
 if(!kitten.adopted){
  const y=isRooted(kitten)?-31:-37*(a.catRig?1:animalScale(kitten));
  a.marker.poly([0,y-3,3,y,0,y+3,-3,y]).fill(0xd28e44).stroke({color:0xffefd0,width:1});
 }
 if(a.catRig&&catArtwork){
  a.view.scale.set(animalScale(kitten));
  poseCatSprite(a.catRig,a.body,catArtwork,a.direction,Math.floor(a.phase),moving,a.reaction,p.reducedMotion?0:a.reactionTime,kitten.adopted,lifeStage(kitten));
 }else poseAnimal(a.body,kitten,a.direction,Math.floor(a.phase),moving,a.reaction,p.reducedMotion?0:a.reactionTime);
 a.view.zIndex=a.view.y+(isRooted(kitten)?7:10*animalScale(kitten));a.view.label=`${kitten.name}: ${a.reaction??(moving?'walking':'idle')}`;
 }
 if(p.interaction)lastInteraction=p.interaction.sequence;

 });setReady(true);
 }
 init().catch(()=>{if(!disposed)setError(true);});return ()=>{disposed=true;removeInput?.();clearMovement();walking.current=false;if(app.renderer)app.destroy(true,{children:true});};
 },[props.room.id,props.furniture]);
 const holdMove=(direction:Point)=>(event:PointerEvent<HTMLButtonElement>)=>{
  if(event.button!==0||latest.current.controlsDisabled)return;
  pointerMove.current?.stop();const button=event.currentTarget,id=event.pointerId;
  button.setPointerCapture(id);queueMovement(direction);
  const stop=()=>{
   button.removeEventListener('pointerup',stop);button.removeEventListener('pointercancel',stop);
   button.removeEventListener('lostpointercapture',stop);
   if(pointerMove.current?.stop===stop)pointerMove.current=null;
  };
  pointerMove.current={direction,stop};
  button.addEventListener('pointerup',stop);button.addEventListener('pointercancel',stop);button.addEventListener('lostpointercapture',stop);
 };
 const moveButton=(label:string,direction:Point,icon:ReactNode)=><button aria-label={label} disabled={props.controlsDisabled} onPointerDown={holdMove(direction)} onClick={e=>{if(e.detail===0)queueMovement(direction);}}>{icon}</button>;
 return <div className="room-canvas" ref={host} data-player-character={props.profile?.characterId??'fern'} data-player-x={props.player.x} data-player-y={props.player.y} role="group" aria-label={`${props.room.name}: use the movement pad or arrow keys to walk. Press A to interact.`}>
  <div className="room-joystick" aria-label="Movement controls">
   {moveButton('Move up',{x:0,y:-1},<ChevronUp/>)}
   <div>{moveButton('Move left',{x:-1,y:0},<ChevronLeft/>)}{moveButton('Move down',{x:0,y:1},<ChevronDown/>)}{moveButton('Move right',{x:1,y:0},<ChevronRight/>)}</div>
  </div>
  <button className="room-interact" aria-label="Interact with nearby animal, plant, or alarm clock" aria-keyshortcuts="A" disabled={props.controlsDisabled||!props.interactionKind} onClick={props.onInteract}>{props.interactionKind==='water'?<Droplets size={25}/>:props.interactionKind==='pet'?<Heart size={25}/>:props.interactionKind==='clock'?<Clock3 size={25}/>:<Hand size={25}/>}<span><kbd>A</kbd> {props.interactionKind==='water'?'Water':props.interactionKind==='pet'?'Pet':props.interactionKind==='clock'?'Timer':'Interact'}</span></button>
  {!ready&&!error&&<div className="canvas-loading">Opening the curtains…</div>}{error&&<div className="canvas-loading">The room needs WebGL to open. You can still use the timer and animal list.</div>}
 </div>;
}
export function CatPortrait({
 coat=0,className='',species='cat',variant,playSeconds,adopted=false,
}:{coat?:number;className?:string;species?:Kitten['species'];variant?:string;playSeconds?:number;adopted?:boolean}){
 const el=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=el.current;if(!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;
  ctx.clearRect(0,0,48,48);ctx.imageSmoothingEnabled=false;
  const k:Kitten={id:'portrait',name:'',coat,species,variant,roomId:'',position:{x:0,y:0},
   affection:0,lastPetAt:0,growth:3,playSeconds,adopted};
  if(playSeconds===undefined){const milestones=petDetails(k)?.milestones;if(milestones)k.playSeconds=milestones[2]*60;}
  const scale=.85*animalScale(k);
  paintAnimal(k,'down',0,false,null,0,(x,y,w,h,color,alpha=1)=>{
   ctx.globalAlpha=alpha;ctx.fillStyle=`#${color.toString(16).padStart(6,'0')}`;
   const left=Math.round(24+x*scale),top=Math.round(34+y*scale);
   ctx.fillRect(left,top,Math.round(24+(x+w)*scale)-left,Math.round(34+(y+h)*scale)-top);
  });ctx.globalAlpha=1;
  let active=true;
  if(usesImportedCat(k))void loadCatArtwork().then(art=>{
   if(!active)return;ctx.clearRect(0,0,48,48);ctx.drawImage(art.portrait,0,0);
  }).catch(()=>{});
  return ()=>{active=false;};
 },[coat,species,variant,playSeconds,adopted]);
 return <canvas ref={el} width={48} height={48} className={`cat-portrait ${className}`} aria-hidden="true"/>;
}
