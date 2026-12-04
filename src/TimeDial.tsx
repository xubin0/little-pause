import {useRef,useState} from 'react';
import {ChevronDown,ChevronUp,Clock3} from 'lucide-react';
import {timeParts} from './game/time';

function TimePart({label,value,max,onChange}:{label:string;value:number;max:number;onChange:(n:number)=>void}){
 const input=useRef<HTMLInputElement>(null),gesture=useRef<{id:number;y:number;value:number;dragged:boolean}|null>(null);
 const [editing,setEditing]=useState(false),[draft,setDraft]=useState('');
 const clamp=(n:number)=>Math.max(0,Math.min(max,n));
 return <div className="time-part">
  <ChevronUp aria-hidden="true"/>
  <input ref={input} aria-label={label} role="spinbutton" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} inputMode="numeric" pattern="[0-9]*" autoComplete="off" enterKeyHint="done" maxLength={2}
   value={editing?draft:String(value).padStart(2,'0')}
   onFocus={e=>{setEditing(true);setDraft(String(value).padStart(2,'0'));e.currentTarget.select();}}
   onBlur={()=>setEditing(false)}
   onChange={e=>{if(/^\d{0,2}$/.test(e.target.value)){setDraft(e.target.value);onChange(clamp(Number(e.target.value)));}}}
   onKeyDown={e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();const n=clamp(value+(e.key==='ArrowUp'?1:-1));onChange(n);setDraft(String(n).padStart(2,'0'));}if(e.key==='Enter'){e.currentTarget.blur();}}}
   onPointerDown={e=>{if(e.button!==0)return;e.preventDefault();gesture.current={id:e.pointerId,y:e.clientY,value,dragged:false};e.currentTarget.setPointerCapture(e.pointerId);}}
   onPointerMove={e=>{const g=gesture.current;if(!g||g.id!==e.pointerId)return;const distance=g.y-e.clientY;if(Math.abs(distance)>=10)g.dragged=true;if(g.dragged){e.preventDefault();input.current?.blur();onChange(clamp(g.value+Math.trunc(distance/10)));}}}
   onPointerUp={e=>{const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);if(!g.dragged){e.currentTarget.focus();e.currentTarget.select();}}}
   onPointerCancel={()=>{gesture.current=null;}}
  />
  <ChevronDown aria-hidden="true"/>
 </div>;
}
export function TimeDial({seconds,onChange}:{seconds:number;onChange:(n:number)=>void}){
 const {hours,minutes,seconds:remainder}=timeParts(seconds);
 return <div className="time-dial" role="group" aria-label="Set duration in hours, minutes, and seconds">
  <div className="time-format" aria-hidden="true"><Clock3 size={18}/><span>HH:MM:SS</span></div>
  <TimePart label="Hours" value={hours} max={99} onChange={n=>onChange(n*3600+minutes*60+remainder)}/>
  <span className="dial-colon" aria-hidden="true">:</span>
  <TimePart label="Minutes" value={minutes} max={59} onChange={n=>onChange(hours*3600+n*60+remainder)}/>
  <span className="dial-colon" aria-hidden="true">:</span>
  <TimePart label="Seconds" value={remainder} max={59} onChange={n=>onChange(hours*3600+minutes*60+n)}/>
 </div>;
}
