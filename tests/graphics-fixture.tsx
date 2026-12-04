import React from 'react';
import {createRoot} from 'react-dom/client';
import {Application,Text} from 'pixi.js';
import {animalArt,poseAnimal,poseCatSprite} from '../src/game/animals';
import {loadCatArtwork} from '../src/game/catSprites';
import {visitor} from '../src/game/state';
import {CatPortrait} from '../src/RoomCanvas';
const species=['cat','dog','rabbit','duck','chicken','frog','bee','butterfly','cow','sheep','pig','plant','flower'] as const;
const coats=new URLSearchParams(location.search).has('coats');
const app=new Application();
await app.init({width:coats?700:1100,height:species.length*86+55,background:0xf4efde,antialias:false,resolution:1});
document.body.appendChild(app.canvas);
const artwork=await loadCatArtwork();
const columns=coats?['coat 0','coat 1','coat 2','coat 3','coat 4','coat 5']:['down','left','right','up','walk 0','walk 1','walk 2','walk 3','happy / water','small','large'];
const text=(label:string,x:number,y:number)=>{const t=new Text({text:label,style:{fontFamily:'system-ui',fontSize:12,fill:0x534e40}});t.position.set(x,y);app.stage.addChild(t);};
columns.forEach((label,i)=>text(label,120+i*87,8));
for(const [row,kind] of species.entries()){
 text(kind,8,65+row*86);
 for(let col=0;col<columns.length;col++){
  const k={...visitor('garden',coats?col:0,kind),adopted:true,growth:kind==='plant'||kind==='flower'?(coats?3:col%4):undefined,size:col===9?'small' as const:col===10?'large' as const:undefined};
  const {view,body,catRig}=animalArt(k,artwork);
  const direction=(['down','left','right','up'] as const)[coats?0:col<4?col:col<8?2:0];
  const reaction=col===8?(kind==='plant'||kind==='flower'?'water':'happy'):null;
  if(catRig)poseCatSprite(catRig,body,artwork,direction,col%4,!coats&&col>=4&&col<8,reaction,col/8,true);
  else poseAnimal(body,k,direction,col%4,!coats&&col>=4&&col<8,reaction,col/8);
  view.position.set(150+col*87,90+row*86);app.stage.addChild(view);
 }
}
createRoot(document.getElementById('root')!).render(<div style={{display:'flex',gap:12,padding:10}}>{species.map(kind=><div key={kind}>{kind}<br/><CatPortrait species={kind}/></div>)}</div>);
app.render();
(window as any).graphicsReady=true;
