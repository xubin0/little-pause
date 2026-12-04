import {Texture,Rectangle} from 'pixi.js';

export interface VerticalPose {body:Texture;left:Texture;right:Texture}
export interface CatArtwork {
 vertical:{down:VerticalPose;up:VerticalPose};
 walk:Texture[];
 down:Texture[];
 up:Texture;
 portrait:HTMLCanvasElement;
}
let pending:Promise<CatArtwork>|undefined;
const CELL=48;

function imageAt(url:string):Promise<HTMLImageElement>{
 return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error(`Could not load cat artwork: ${url}`));image.src=url;});
}

// Chroma key at runtime: the downloaded originals remain untouched.
function cutout(image:HTMLImageElement,x:number,y:number,w:number,h:number){
 const canvas=document.createElement('canvas');canvas.width=Math.round(w);canvas.height=Math.round(h);
 const ctx=canvas.getContext('2d',{willReadFrequently:true})!;
 ctx.drawImage(image,x,y,w,h,0,0,canvas.width,canvas.height);
 const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
 let left=canvas.width,top=canvas.height,right=0,bottom=0;
 for(let py=0;py<canvas.height;py++)for(let px=0;px<canvas.width;px++){
  const i=(py*canvas.width+px)*4,[r,g,b]=pixels.data.subarray(i,i+3);
  const pink=r>70&&b>r*.65&&b>g*1.3&&r>g*1.2;
  if(pink){pixels.data[i+3]=0;}else{left=Math.min(left,px);right=Math.max(right,px);top=Math.min(top,py);bottom=Math.max(bottom,py);}
 }
 ctx.putImageData(pixels,0,0);
 return {canvas,left,top,width:Math.max(1,right-left+1),height:Math.max(1,bottom-top+1)};
}
function normalize(source:ReturnType<typeof cutout>,scale:number){
 const canvas=document.createElement('canvas');canvas.width=CELL;canvas.height=CELL;
 const ctx=canvas.getContext('2d')!;ctx.imageSmoothingEnabled=false;
 const w=Math.round(source.width*scale),h=Math.round(source.height*scale);
 ctx.drawImage(source.canvas,source.left,source.top,source.width,source.height,Math.round((CELL-w)/2),38-h,w,h);
 return canvas;
}
function verticalPose(full:Texture):VerticalPose{
 return {body:new Texture({source:full.source,frame:new Rectangle(0,0,48,31)}),left:new Texture({source:full.source,frame:new Rectangle(0,31,24,17)}),right:new Texture({source:full.source,frame:new Rectangle(24,31,24,17)})};
}
function texture(canvas:HTMLCanvasElement){const result=Texture.from(canvas);result.source.scaleMode='nearest';return result;}

export function loadCatArtwork():Promise<CatArtwork>{
 if(!pending)pending=Promise.all([
  imageAt('/animals/orange-cat/source-walk.jpeg'),
  imageAt('/animals/orange-cat/source-reference.jpeg'),
 ]).then(([walk,reference])=>{
  const strips=Array.from({length:6},(_,i)=>cutout(walk,Math.round(i*walk.width/6),0,Math.round((i+1)*walk.width/6)-Math.round(i*walk.width/6),walk.height));
  // Use one source rectangle for the entire strip, rather than recentering each silhouette.
  const left=Math.min(...strips.map(s=>s.left)),top=Math.min(...strips.map(s=>s.top));
  const width=Math.max(...strips.map(s=>s.left+s.width))-left,height=Math.max(...strips.map(s=>s.top+s.height))-top;
  const scale=Math.min(42/width,36/height);
  const walkFrames=strips.map(s=>texture(normalize({...s,left,top,width,height},scale)));
  const front=cutout(reference,0,0,reference.width/4,reference.height/2);
  const frontStep=cutout(reference,0,reference.height/2,reference.width/4,reference.height/2);
  const back=cutout(reference,reference.width*3/4,0,reference.width/4,reference.height/2);
  const frontScale=36/Math.max(front.height,frontStep.height,back.height);
  const frontPose=normalize(front,frontScale);
  const down=texture(frontPose),up=texture(normalize(back,frontScale));
  return {walk:walkFrames,down:[down],up,vertical:{down:verticalPose(down),up:verticalPose(up)},portrait:frontPose};
 }).catch(error=>{pending=undefined;throw error;});
 return pending;
}
