import {useEffect,useRef,useState} from 'react';
import {ArrowRight,Check,X} from 'lucide-react';
import {CHARACTERS,createProfile,playerPixels} from './game/player';
import type {PlayerProfile} from './game/types';
export function PlayerPortrait({characterId,className=''}:{characterId:string;className?:string}){
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{const ctx=canvas.current?.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,48,48);for(const p of playerPixels(characterId)){ctx.fillStyle=`#${p.color.toString(16).padStart(6,'0')}`;ctx.fillRect(24+p.x,25+p.y,p.w,p.h);}},[characterId]);
 return <canvas ref={canvas} width={48} height={48} className={`player-portrait ${className}`} aria-hidden="true"/>;
}
export function PlayerSetup({initialProfile,onComplete,onCancel}:{initialProfile?:PlayerProfile;onComplete:(profile:PlayerProfile)=>void;onCancel?:()=>void}){
 const [chosen,setChosen]=useState(initialProfile?.characterId??''),[name,setName]=useState(initialProfile?.name??'');
 const valid=!!chosen&&name.trim().length>0;
 return <main className="character-screen" aria-label={initialProfile?'Edit your character':'Create your character'}>
  <form className="character-card" onSubmit={e=>{e.preventDefault();if(valid)onComplete(createProfile(chosen,name));}}>
   {onCancel&&<button className="quiet-button character-close" type="button" aria-label="Cancel character changes" onClick={onCancel}><X size={21}/></button>}
   <h1>Your character</h1>
   <div className="character-grid" role="group" aria-label="Choose a character">{CHARACTERS.map(c=><button key={c.id} type="button" className={`character-choice ${chosen===c.id?'selected':''}`} aria-label={`Choose ${c.label}: ${c.description}`} aria-pressed={chosen===c.id} onClick={()=>setChosen(c.id)}><PlayerPortrait characterId={c.id}/>{chosen===c.id&&<Check className="character-check" size={17}/>}</button>)}</div>
   <label className="character-name"><span className="sr-only">Your name</span><input aria-label="Your name" placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} maxLength={20} autoComplete="nickname" enterKeyHint="done" required/></label>
   <button type="submit" className="begin-character" disabled={!valid}>{initialProfile?'Save':'Begin'}<ArrowRight size={19}/></button>
  </form>
 </main>;
}
