import type {Direction, PixelPainter} from './animals';
import type {WorldSpecies} from './types';

export function paintSunroomPet(
 species:WorldSpecies,coat:number,age:number,direction:Direction,gait:number,pixel:PixelPainter,
) {
 const side=direction==='left'||direction==='right',back=direction==='up';
 const faceX=side?6:0,noseX=faceX+(side?5:0);
 const eye=0x433542,cream=0xffe7ce;

 switch(species){
  case 'guinea-pig': {
   const fur=[0xb87958,0xc49771,0x8a6d69,0xe1ae72,0x878083,0xc68d78][coat];
   const width=10+age,faceY=-13+Math.min(2,age);
   pixel(-width,-9,width*2,16,fur);
   pixel(-width+3,-12,width*2-6,7,fur);
   pixel(-7+gait,5,5,5,0x91675a);pixel(3-gait,5,5,5,0x91675a);
   pixel(faceX-8,faceY,16,15,cream);
   pixel(faceX-9,faceY-2,5,5,0x9d6d66);pixel(faceX+4,faceY-3,5,5,0xb07d74);
   if(age>=1)pixel(-width+1,-7,5+age,10,0x815c51);
   if(age>=2){pixel(-width,-9,5,12,fur);pixel(-width+4,-13,4,5,fur);}
   if(age===3){pixel(-width-3,-4,6,7,0xa16a55);pixel(faceX+2,-3,7,10,0xf4c7a9);}
   if(!back){
    if(!side)pixel(-5,-7,2,3,eye);
    pixel(faceX+3,-7,2,3,eye);pixel(noseX-2,-3,4,2,0xc48a83);
   }
   return true;
  }
  case 'ferret': {
   const fur=[0xb9987d,0xe1be95,0xad908c,0xd7b88d,0x8c7778,0xc49882][coat];
   const length=9+age*2,tip=4+age*2;
   pixel(-length,0,length+9,7,fur);
   pixel(-length+2,-4,length+5,8,fur);pixel(-length+3,3,length+2,4,cream);
   pixel(-length-tip,2+Math.sign(gait),tip+4,4,age>=2?0x6f5158:fur);
   pixel(-length-tip,-1+Math.sign(gait),4,4,fur);
   pixel(-7+gait,4,4,6,0x85615b);pixel(4-gait,3,4,7,0x85615b);
   pixel(faceX-7,-13,14,15,fur);pixel(faceX-6,-14,12,16,cream);
   pixel(faceX-7,-16,4,4,fur);pixel(faceX+4,-16,4,4,fur);
   if(!back){
    if(age>=1)pixel(faceX-6,-10,12,age===1?4:6,0x97736c);
    if(age>=2){pixel(faceX-5,-8,4,4,0x70515d);pixel(faceX+2,-8,4,4,0x70515d);}
    if(!side)pixel(-4,-8,2,2,eye);
    pixel(faceX+3,-8,2,2,eye);pixel(noseX-1,-3,3,2,0xc48783);
   }
   if(age===3){pixel(-length+4,-5,8,3,0x836265);pixel(-length-1,0,3,5,0xe7c6a8);}
   return true;
  }
  case 'chinchilla': {
   const fur=[0x9295ac,0xb3a9bb,0x8c899d,0xb6a5a4,0x74768f,0xb7a3ad][coat];
   const width=8+age,ear=5+age;
   pixel(-width,-12,width*2+1,19,fur);pixel(-width-2,-7,width*2+5,11,fur);
   pixel(-7+gait,5,5,5,0x707083);pixel(4-gait,5,5,5,0x707083);
   pixel(-width-4,-5-age,6,9+age,fur);pixel(-width-7,-6-age,5,4+age,0x74778f);
   pixel(faceX-9,-14-ear,ear,ear+6,fur);pixel(faceX+3,-14-ear,ear,ear+6,fur);
   pixel(faceX-8,-13-ear,ear-2,ear-1,0xd4a9b5);pixel(faceX+4,-13-ear,ear-2,ear-1,0xd4a9b5);
   pixel(faceX-8,-15,17,13,fur);
   if(!back){
    pixel(faceX-5,-6,11,10,0xe7daea);pixel(noseX-1,-3,3,2,0x8a657a);
    if(!side)pixel(-5,-10,3,3,eye);
    pixel(faceX+4,-10,3,3,eye);
    if(age>=2){pixel(faceX-9,-4,5,1,0xf0e4e8);pixel(faceX+6,-3,5,1,0xf0e4e8);}
   }
   if(age===3){pixel(-width-2,-10,5,5,0xc7bbd2);pixel(width-2,-8,5,5,0xc7bbd2);}
   return true;
  }
  case 'parakeet': {
   const wing=[0x649a83,0x729bb4,0x7ca45e,0xc3a85c,0x7c8aa7,0x9f8eb4][coat];
   const face=[0xe1d88c,0xd8e8df,0xe5dd89,0xffe6a3,0xdae1ed,0xe8def0][coat];
   const feather=age===0?0xaeb6a0:wing;
   pixel(-6+gait,6,4,4,0x9d7b67);pixel(2-gait,6,4,4,0x9d7b67);
   pixel(-13-age,-1,6+age,3,feather);pixel(-13-age,2,4+age,2,feather);
   if(age===3)pixel(-18,0,7,2,0x516e86);
   pixel(-8,-10,17,17,feather);pixel(-6,-13,13,19,feather);
   pixel(-7,-4,13,7,age>=2?0x517e74:0x858f80);
   for(let stripe=0;stripe<age;stripe++)pixel(-6+stripe*3,-3,2,4,0xc7d2ae);
   pixel(faceX-7,-18,14,13,face);
   if(age===0){pixel(faceX-4,-19,8,3,0x9ca797);pixel(faceX-6,-17,3,4,0x9ca797);}
   if(age>=2)pixel(faceX-6,-20,11,3,face);
   if(!back){
    if(!side)pixel(-4,-13,2,2,eye);
    pixel(faceX+4,-13,2,2,eye);pixel(noseX-1,-9,4,3,0xd39b61);
    if(age===3){pixel(faceX-6,-10,3,2,0x8b8abe);pixel(faceX+5,-10,3,2,0x8b8abe);}
   }
   return true;
  }
  default:
   return false;
 }
}
