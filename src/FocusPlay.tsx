import {useState} from 'react';
import {ArrowRight,Check,Flag,Heart,Leaf,PawPrint,Play,Sparkles,X} from 'lucide-react';
import {CatPortrait} from './RoomCanvas';
import {TimeDial} from './TimeDial';
import {minutesAndSeconds} from './Journal';
import {COLLECTION} from './game/collectibles';
import {LIFE_STAGES,lifeStage,nextStageSeconds} from './game/companions';
import {arrivalProgress,DEFAULT_FOCUS_SECONDS,FOCUS_PRESETS,invitationChance,roomGoals,VISITOR_INTERVAL} from './game/progress';
import {rooms} from './game/rooms';
import {MAX_TASK_LABEL} from './game/state';
import {formatTime} from './game/time';
import type {Kitten,Save,Session} from './game/types';

export function FocusSetup({residents,initialPetId,onClose,onStart}:{
  residents:Kitten[];
  initialPetId:string|null;
  onClose:()=>void;
  onStart:(seconds:number,petId:string|undefined,task:string)=>void;
}){
  const [preset,setPreset]=useState<number|null>(DEFAULT_FOCUS_SECONDS);
  const [custom,setCustom]=useState(0);
  const [task,setTask]=useState('');
  const [petId,setPetId]=useState(initialPetId??'');
  const companion=residents.find(pet=>pet.id===petId);
  const seconds=preset??custom;
  const visits=Math.floor(seconds/VISITOR_INTERVAL);
  const nextStage=companion&&nextStageSeconds(companion);
  const projectedStage=companion&&lifeStage({...companion,playSeconds:(companion.playSeconds??0)+seconds});
  return <>
    <button className="quiet-button panel-close" aria-label="Close timer" onClick={onClose}><X size={20}/></button>
    <h1 id="completion-title">Start focus</h1>
    <fieldset className="focus-durations">
      <legend>Duration</legend>
      <div className="focus-presets">
        {FOCUS_PRESETS.map(minutes=><button key={minutes} aria-label={`${minutes} min`} aria-pressed={preset===minutes*60} onClick={()=>setPreset(minutes*60)}>
          <strong>{minutes}</strong><span>min</span>
        </button>)}
        <button aria-pressed={preset===null} onClick={()=>setPreset(null)}>Custom</button>
      </div>
    </fieldset>
    {preset===null&&<TimeDial seconds={custom} onChange={setCustom}/>}
    <div className="focus-details">
      <label className="task-label"><span>Task <small>(optional)</small></span>
        <input maxLength={MAX_TASK_LABEL} value={task} onChange={e=>setTask(e.target.value)} placeholder="Review lecture notes"/>
      </label>
      <label className="task-label"><span>Companion</span>
        <select value={companion?.id??''} onChange={e=>setPetId(e.target.value)}>
          <option value="">Focus solo</option>
          {residents.map(pet=><option key={pet.id} value={pet.id}>{pet.name} · {LIFE_STAGES[lifeStage(pet)]}</option>)}
        </select>
      </label>
    </div>
    {(seconds>0||companion)&&<div className="focus-forecast">
      {seconds>0&&<p><PawPrint size={16}/>{visits>0?`Up to ${visits} ${visits===1?'visitor':'visitors'}`:'Visitors start arriving at 15 min'}</p>}
      {companion&&seconds>0&&<p><Sparkles size={16}/>{projectedStage!==undefined&&projectedStage>lifeStage(companion)
        ?`${companion.name} can grow to ${LIFE_STAGES[projectedStage]}`
        :nextStage!==undefined?`${companion.name} earns ${minutesAndSeconds(seconds)} of playtime`:`${companion.name} will join you`}</p>}
    </div>}
    <button className="pill-button focus-submit" disabled={seconds===0} onClick={()=>onStart(seconds,companion?.id,task)}>
      <Play size={17} fill="currentColor"/> Start focus
    </button>
  </>;
}

export function SessionVisitors({session,elapsed,visitors}:{session:Session;elapsed:number;visitors:Kitten[]}){
  const progress=arrivalProgress(session,elapsed);
  return <div className="session-visitors" aria-label="Visitors">
    <div className="session-visitors-detail">
      <span className="visitor-timing"><PawPrint size={15}/><span>{progress?`Next visitor in ${formatTime(progress.untilNext)}`:session.arrivals>0?(visitors.length?'All visits for this session':'No space for visitors'):'Visitors start at 15 min'}</span></span>
      {progress&&<progress max={1} value={progress.fraction} aria-label="Progress to next visitor"/>}
    </div>
    {visitors.length>0&&<div className="visitor-line" aria-label={`${visitors.length} visitors`}>
      {visitors.slice(-3).map(guest=><span key={guest.id} title={guest.name}>
        <CatPortrait coat={guest.coat} species={guest.species} variant={guest.variant} playSeconds={0}/>
      </span>)}
      <span aria-hidden="true">{visitors.length}</span>
    </div>}
  </div>;
}

export function FocusRecap({session,companion,adoption,visitors}:{session:Session;companion?:Kitten;adoption:Kitten|'miss'|null;visitors:number}){
  const entries=COLLECTION.filter(item=>session.discoveries?.includes(item.id));
  const met=session.visitorsMet??visitors;
  const stage=companion&&lifeStage(companion);
  const grew=companion&&stage!==undefined&&lifeStage({...companion,playSeconds:(companion.playSeconds??0)-session.duration})<stage;
  return <div className="focus-recap" aria-label="Focus rewards">
    <p><Leaf size={17}/><strong>{minutesAndSeconds(session.duration)} focused</strong>{session.taskLabel&&<span>{session.taskLabel}</span>}</p>
    {met>0&&<p><PawPrint size={17}/><span>{met} {met===1?'visitor':'visitors'} met</span></p>}
    {companion&&<p><Sparkles size={17}/><span>{companion.name} earned {minutesAndSeconds(session.duration)} of playtime{grew&&stage!==undefined?` and grew to ${LIFE_STAGES[stage]}`:''}</span></p>}
    {adoption&&<p><Heart size={17}/><span>{adoption==='miss'?'Your visitor decided to keep roaming.':`${adoption.name} is staying in this room.`}</span></p>}
    {entries.length>0&&<div className="focus-discoveries">
      <strong>{entries.length===1?'New discovery':'New discoveries'}</strong>
      <ul>{entries.map(entry=><li key={entry.id}><CatPortrait species={entry.species} variant={entry.variant}/>{entry.label}</li>)}</ul>
    </div>}
  </div>;
}

export function GuestInvitation({guest,guests,name,onPick,onName,onInvite,onSkip}:{
  guest:Kitten|undefined;guests:Kitten[];name:string;
  onPick:(guest:Kitten)=>void;onName:(value:string)=>void;onInvite:()=>void;onSkip:()=>void;
}){
  return <>
    <div className="guest-choices">{guests.map(item=><button key={item.id} aria-label={`Invite ${item.name}`} aria-pressed={guest?.id===item.id} className={guest?.id===item.id?'guest selected':'guest'} onClick={()=>onPick(item)}>
      <CatPortrait coat={item.coat} species={item.species} variant={item.variant} playSeconds={item.playSeconds??0}/>
      <span>{item.name}</span>
    </button>)}</div>
    {guest&&<div className="guest-bond">
      <span className="bond-hearts" aria-label={`Bond ${guest.affection} out of 5`}>
        {Array.from({length:5},(_,index)=><Heart key={index} size={16} aria-hidden="true" fill={index<guest.affection?'currentColor':'none'}/>)}
      </span>
      <strong>{Math.round(invitationChance(guest)*100)}% chance to stay</strong>
    </div>}
    <input className="pet-name" aria-label="Animal name" placeholder={guest?.name??'Name'} value={name} onChange={e=>onName(e.target.value)} maxLength={20}/>
    <div className="completion-actions">
      <button className="pill-button muted" onClick={onSkip}>Skip invitation</button>
      <button className="pill-button" onClick={onInvite} disabled={!guest}>Invite to stay <ArrowRight size={16}/></button>
    </div>
  </>;
}

export function RoomGoals({save}:{save:Save}){
  const [location,setLocation]=useState(save.currentRoomId);
  const goals=roomGoals(save,location);
  return <>
    <h2 id="panel-title">Room goals</h2>
    <nav className="book-locations" aria-label="Goal locations">
      {rooms.all().map(room=><button key={room.id} aria-pressed={location===room.id} onClick={()=>setLocation(room.id)}>{room.name}</button>)}
    </nav>
    <ul className="room-goals">{goals.map(goal=>{
      const earned=goal.value>=goal.target;
      return <li key={goal.label}>
        <span className={earned?'goal-icon earned':'goal-icon'}>{earned?<Check size={18}/>:<Flag size={18}/>}</span>
        <div><strong>{goal.label}</strong>{!earned&&goal.target>1&&<progress value={goal.value} max={goal.target} aria-label={goal.label}/>}</div>
        <span>{earned?'Done':`${goal.value}/${goal.target}`}</span>
      </li>;
    })}</ul>
  </>;
}
