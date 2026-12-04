import type {PlayerProfile} from './types';
export const CHARACTERS=[
 {id:'fern',label:'Fern',description:'Short brown hair and a sage shirt',skin:0xf0c6a2,hair:0x5b4637,shirt:0x718c68,pants:0x645344,style:'short'},
 {id:'river',label:'River',description:'Dark curls and a blue jacket',skin:0x9b654b,hair:0x302f30,shirt:0x668eae,pants:0x454e60,style:'curly'},
 {id:'ember',label:'Ember',description:'Copper bob and a cream sweater',skin:0xf2c9b2,hair:0x9d5237,shirt:0xd8bd89,pants:0x746050,style:'bob'},
 {id:'violet',label:'Violet',description:'Dark ponytail and a lavender shirt',skin:0xc88f69,hair:0x3e3436,shirt:0xa08cac,pants:0x5e586b,style:'ponytail'},
 {id:'sunny',label:'Sunny',description:'Straw hat and a terracotta shirt',skin:0xd6aa80,hair:0x70523c,shirt:0xc28b6c,pants:0x5d735e,style:'hat'},
 {id:'ash',label:'Ash',description:'Silver hair and a charcoal jacket',skin:0x79543e,hair:0xc5c5b6,shirt:0x677279,pants:0x494a4b,style:'short'},
] as const;
export function characterFor(id?:string){return CHARACTERS.find(character=>character.id===id)??CHARACTERS[0];}
export function createProfile(characterId:string,name:string):PlayerProfile{
 const cleaned=name.trim().replace(/\s+/g,' ');
 if(!CHARACTERS.some(character=>character.id===characterId)||!cleaned||cleaned.length>20)throw new Error('Choose a character and a name of 1–20 characters.');
 return {characterId,name:cleaned};
}
export type PlayerPixel={x:number;y:number;w:number;h:number;color:number};
// One shared pixel design powers both the selection previews and the walking player.
export function playerPixels(id:string|undefined,direction:'up'|'down'|'left'|'right'='down',stride=0):PlayerPixel[]{
 const c=characterFor(id),pixels:PlayerPixel[]=[];
 const r=(x:number,y:number,w:number,h:number,color:number)=>pixels.push({x:Math.round(x),y:Math.round(y),w,h,color});
 r(-6,6+stride,5,7,c.pants);r(1,6-stride,5,7,c.pants);r(-7,11+stride,6,3,0x4b4238);r(1,11-stride,6,3,0x4b4238);
 r(-7,-2,14,11,c.shirt);
 r(-9,1-stride,3,7,c.skin);r(7,1+stride,3,7,c.skin);r(-3,-4,6,3,c.skin);
 r(-6,-14,12,12,c.skin);r(-7,-16,14,5,c.hair);
 if(c.style==='curly'){r(-8,-14,3,6,c.hair);r(5,-14,3,6,c.hair);r(-5,-18,4,3,c.hair);r(1,-18,5,3,c.hair);}
 if(c.style==='bob'){r(-8,-14,3,15,c.hair);r(5,-14,3,15,c.hair);r(-5,-13,4,3,c.hair);}
 if(c.style==='ponytail'){r(direction==='left'?7:-10,-13,5,14,c.hair);r(-6,-13,3,5,c.hair);}
 if(direction==='up')r(-6,-12,12,10,c.hair);
 else {if(direction!=='right')r(-4,-8,2,2,0x42362e);if(direction!=='left')r(3,-8,2,2,0x42362e);r(-1,-4,3,1,0xb17d68);}
 if(c.style==='hat'){r(-8,-19,16,6,0xcbb278);r(-11,-14,22,3,0xe4cd8c);r(-8,-15,16,2,0x9c8052);}
 return pixels;
}
