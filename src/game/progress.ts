import {COLLECTION,collectibleId} from './collectibles';
import type {Kitten,Save,Session} from './types';

export const VISITOR_INTERVAL=15*60;
export const FOCUS_PRESETS=[15,25,50] as const;
export const DEFAULT_FOCUS_SECONDS=25*60;

export function arrivalProgress(session:Session,seconds:number){
  const elapsed=Math.max(0,Math.min(seconds,session.duration));
  const next=(session.arrivals+1)*VISITOR_INTERVAL;
  const scheduled=session.kind==='focus'&&next<=session.duration;
  return scheduled?{
    untilNext:Math.max(0,next-elapsed),
    fraction:Math.max(0,Math.min(1,(elapsed-(next-VISITOR_INTERVAL))/VISITOR_INTERVAL)),
  }:undefined;
}

export function invitationChance(guest:Pick<Kitten,'affection'>){
  return Math.min(95,70+guest.affection*5)/100;
}

export function roomGoals(save:Save,roomId:string){
  const known=new Set([...(save.discovered??[]),...save.kittens.map(collectibleId)]);
  const catalog=COLLECTION.filter(entry=>entry.roomId===roomId);
  return [
    {label:'Finish a focus session',target:1,value:Number(save.history?.some(record=>record.roomId===roomId)??false)},
    {label:'Discover local collectibles',target:Math.min(3,catalog.length),value:catalog.filter(entry=>known.has(entry.id)).length},
    {label:'Welcome a resident',target:1,value:save.kittens.filter(pet=>pet.roomId===roomId).length},
  ];
}
