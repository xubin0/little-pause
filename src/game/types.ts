export type Point = {x:number;y:number};
export type FurnitureKind = 'sofa'|'shelf'|'plant'|'table'|'bed'|'bowl'|'desk'|'rug'|'plot'|'pot'|'fence'|'pond'|'clock';
export interface Furniture {id:string;kind:FurnitureKind;x:number;y:number;w:number;h:number;solid:boolean}
export interface Exit {id:string;at:Point;targetRoomId:string;targetEntranceId:string;label:string}
export interface RoomDefinition {id:string;name:string;description:string;width:number;height:number;floor:number[];furniture:Furniture[];entrances:Record<string,Point>;exits:Exit[];spawnPoints:Point[];accent:string}
export type WorldSpecies='cat'|'dog'|'hamster'|'guinea-pig'|'ferret'|'chinchilla'|'parakeet'|'rabbit'|'duck'|'chicken'|'frog'|'bee'|'butterfly'|'fox'|'turtle'|'cow'|'sheep'|'pig'|'goat'|'horse'|'donkey'|'alpaca'|'turkey'|'snail'|'plant'|'flower';
export type AnimalSize='small'|'medium'|'large';
export interface Kitten {slotId?:string;growth?:number;lastWateredAt?:number;wormsAt?:number;playSeconds?:number;species?:WorldSpecies;variant?:string;size?:AnimalSize;id:string;name:string;coat:number;adopted:boolean;roomId:string;position:Point;affection:number;lastPetAt:number}
export interface RoomSave {furniture:Furniture[];visitors:Kitten[];lastVisitedAt:number;arrivalIndex?:number}
export interface Session {id:string;kind:'focus'|'break';duration:number;elapsed:number;runningSince:number|null;status:'idle'|'running'|'paused'|'complete';arrivals:number;adoptionAvailable:boolean;petId?:string;taskLabel?:string;visitorsMet?:number;discoveries?:string[]}
export interface FocusRecord {id:string;completedAt:number;seconds:number;roomId:string;playedWith?:string;adopted?:string;taskLabel?:string}
export interface PlayerProfile {characterId:string;name:string}
export interface Save {profile?:PlayerProfile;player?:Point;version:1;currentRoomId:string;rooms:Record<string,RoomSave>;kittens:Kitten[];session:Session;stats:{sessions:number;focusSeconds:number;adoptions:number};settings:{duration:number;reducedMotion:boolean;sound:boolean;notifications?:boolean};lastCompletedAt:number|null;history?:FocusRecord[];discovered?:string[]}
