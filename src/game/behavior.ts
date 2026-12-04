import {findPath,walkable} from './rooms';
import type {Furniture,Point,RoomDefinition} from './types';
export type Reaction='happy'|'run'|'water'|'play'|'treat';
export const reactionLog:Record<Reaction,string>={water:'was watered.',play:'pounces on the toy!',treat:'munches a snack.',happy:'likes the pat. ♥',run:'didn’t feel like a pat and runs off to find some space.'};
export function chooseReaction(random=Math.random):Reaction{return random()<.5?'happy':'run';}

// Settle an interrupted step at the nearest tile before reacting.
export function reactionOrigin(tile:Point,path:Point[],step:number):Point{
 return step>=.5&&path.length?path[0]:tile;
}

export function withinReach(room:RoomDefinition,from:Point,to:Point,furniture:Furniture[],range=2):boolean{
 const distance=Math.abs(from.x-to.x)+Math.abs(from.y-to.y);
 if(distance>range)return false;
 if(distance===0)return true;
 const path=findPath(room,from,to,furniture);
 return path.length>0&&path.length<=range;
}

// Sample from the connected floor, so a refusal can never route through furniture.
export function escapePath(room:RoomDefinition,start:Point,furniture:Furniture[],random=Math.random):Point[]{
 const queue=[{point:start,distance:0}],seen=new Set([`${start.x},${start.y}`]);
 for(let i=0;i<queue.length;i++){
  const {point,distance}=queue[i];
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){
   const p={x:point.x+dx,y:point.y+dy},key=`${p.x},${p.y}`;
   if(!seen.has(key)&&walkable(room,p,furniture)){seen.add(key);queue.push({point:p,distance:distance+1});}
  }
 }
 const distant=queue.filter(p=>p.distance>=4),choices=distant.length?distant:queue.slice(1);
 if(!choices.length)return [];
 const target=choices[Math.min(choices.length-1,Math.floor(random()*choices.length))].point;
 return findPath(room,start,target,furniture);
}
