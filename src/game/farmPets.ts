import type {Direction, PixelPainter} from './animals';
import type {WorldSpecies} from './types';

export function paintFarmPet(
 species:WorldSpecies,coat:number,age:number,direction:Direction,gait:number,pixel:PixelPainter,
) {
 const side=direction==='left'||direction==='right';
 const back=direction==='up';
 const headX=side?8:0;
 const ink=0x4a3737;

 switch(species){
  case 'horse':
  case 'donkey': {
   const donkey=species==='donkey';
   const fur=(donkey
    ?[0x8f8b91,0xb0a19b,0x807a83,0xa49b91,0x77737b,0xa59087]
    :[0xb47956,0xd4a471,0x9c6f55,0xad896b,0x78655a,0xc18161])[coat];
   const mane=donkey?0x57545e:0x6c473c;
   const muzzle=donkey?0xd7ccc3:0xdca787;
   const headY=-19-age;
   const length=10+age;
   const earHeight=(donkey?7:4)+age;

   pixel(-length,-9,length*2+2,14,fur);
   pixel(-length-3,-7,5,8+age,mane);
   if(!donkey&&age>=2)pixel(-length-5,-5,4,12,mane);
   pixel(-8+gait,2,4,9,mane);pixel(5-gait,2,4,9,mane);
   if(side){pixel(-4-gait,2,4,7,fur);pixel(9+gait,2,4,8,fur);}

   pixel(headX-6,headY,13,18+age,fur);
   pixel(headX-7,headY+4,4,11+age,mane);
   pixel(headX-5,headY-earHeight,4,earHeight+3,fur);
   pixel(headX+2,headY-earHeight+1,4,earHeight+2,fur);
   if(!back){
    if(donkey){
     pixel(headX-4,headY-earHeight+1,2,earHeight-1,muzzle);
     pixel(headX+3,headY-earHeight+2,2,earHeight-1,muzzle);
    }else if(age>=1){
     pixel(headX-2,headY,4,3+age,mane);
     if(age===3)pixel(headX+1,headY+5,2,6,0xf2d8b2);
    }
    const noseX=headX+(side?3:0);
    pixel(noseX-5,headY+9,11+Math.floor(age/2),6+Math.floor(age/2),muzzle);
    if(!side)pixel(headX-4,headY+6,2,2,ink);
    pixel(headX+4,headY+6,2,2,ink);pixel(noseX+2,headY+12,2,1,ink);
   }
   if(age===3&&donkey)pixel(-length+2,-8,8,2,mane);
   return true;
  }
  case 'alpaca': {
   const fleece=[0xe3ccaa,0xf5e1bd,0xc5a788,0xd1b8a5,0xa69284,0xe4c3a6][coat];
   const shade=0xa98972,headY=-18-age*2;
   pixel(-10-age,-9,21+age*2,15,fleece);
   pixel(-8+gait,3,4,8,shade);pixel(5-gait,3,4,8,shade);
   pixel(headX-4,headY+5,9,16+age*2,fleece);
   pixel(headX-7,headY,15,11,fleece);
   pixel(headX-6,headY-4-age,3,6+age,fleece);
   pixel(headX+4,headY-3-age,3,5+age,fleece);
   pixel(-13-age,-7,5,6,fleece);
   if(age>=1)pixel(headX-4,headY-2,9,4,0xf6e7ca);
   if(age>=2){pixel(-12,-11,7,7,fleece);pixel(-4,-12,7,7,0xf6e7ca);pixel(3,-10,7,5,fleece);}
   if(age===3){pixel(-11,0,7,7,0xf6e7ca);pixel(6,-4,7,8,fleece);pixel(headX+3,headY+10,4,10,0xf6e7ca);}
   if(!back){
    pixel(headX-5+(side?3:0),headY+6,10,6,0xf2dab9);
    if(!side)pixel(headX-4,headY+4,2,2,ink);
    pixel(headX+4,headY+4,2,2,ink);pixel(headX+(side?3:-1),headY+8,3,2,shade);
   }
   return true;
  }
  case 'turkey': {
   const plumage=[0x976b58,0x9e7565,0x8e695f,0xb18c6e,0x795b58,0xa87662][coat];
   const body=age===0?0xc3a080:plumage;
   const tailColor=age===0?0xb48d70:0x714e50;
   const tailX=side?-12:-8;
   for(let feather=0;feather<2+age;feather++){
    const x=tailX+feather*4;
    const peak=-9-age*3+Math.abs(feather-1)*2;
    pixel(x,peak,4,5+age*2,tailColor);
    if(age>=2)pixel(x,peak,4,2,0xe9c39c);
   }
   pixel(-9,-8,19,15,body);pixel(-6,-10,14,16,body);
   pixel(-8,-3,15,6,age===0?0xd7b893:0xb58a6d);
   pixel(-6+gait,5,4,5,0xb0815c);pixel(3-gait,5,4,5,0xb0815c);
   const headY=-14-age*2;
   pixel(headX-3,headY+4,7,10+age*2,age>=2?0xae6e71:body);
   pixel(headX-4,headY,9,8,age>=2?0xa58eaa:body);
   if(!back){
    if(!side)pixel(headX-3,headY+2,2,2,ink);
    pixel(headX+2,headY+2,2,2,ink);
    pixel(headX+(side?4:-1),headY+5,5,3,0xe4ac62);
    if(age>=2)pixel(headX+(side?5:1),headY+8,2+Math.floor(age/3),age+2,0xc47070);
   }
   return true;
  }
  default:
   return false;
 }
}
