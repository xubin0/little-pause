import {memo,useState} from 'react';
import {ArrowRight, Heart, PawPrint} from 'lucide-react';
import {CatPortrait} from './RoomCanvas';
import {LIFE_STAGES, lifeStage, nextStageSeconds, petDetails} from './game/companions';
import {COLLECTION,collectibleId} from './game/collectibles';
import {isRooted} from './game/world';
import {rooms} from './game/rooms';
import type {FocusRecord, Kitten, Save} from './game/types';

export function minutesAndSeconds(seconds:number) {
  const minutes=Math.floor(seconds/60), rest=seconds%60;
  return [minutes>0?`${minutes}m`:'',rest>0||minutes===0?`${rest}s`:''].filter(Boolean).join(' ');
}

const dateKey=(date:Date)=>`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

export const FocusHistory=memo(function FocusHistory({history=[],todayAt}:{history?:FocusRecord[];todayAt:number}) {
  const today=new Date(todayAt);
  const totals=new Map<string,number>();
  for(const record of history){
    const key=dateKey(new Date(record.completedAt));
    totals.set(key,(totals.get(key)??0)+record.seconds);
  }
  const week=Array.from({length:7},(_,index)=>{
    const date=new Date(today.getFullYear(),today.getMonth(),today.getDate()+index-6);
    return {date,seconds:totals.get(dateKey(date))??0};
  });
  const peak=Math.max(1,...week.map(day=>day.seconds));
  const timeFormat=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  const weekday=new Intl.DateTimeFormat(undefined,{weekday:'short'});
  return <>
    <h2 id="panel-title">Focus history</h2>
    <div className="history-summary">
      <div><span>Today</span><strong>{minutesAndSeconds(week[6].seconds)}</strong></div>
      <div><span>Last 7 days</span><strong>{minutesAndSeconds(week.reduce((sum,day)=>sum+day.seconds,0))}</strong></div>
    </div>
    <ul className="history-week" aria-label="Daily focus time over the last seven days">
      {week.map(({date,seconds},index)=><li key={dateKey(date)} className={index===6?'is-today':''}>
        <span className="history-day-total">{minutesAndSeconds(seconds)}</span>
        <span className="history-bar-track"><span style={{height:seconds?`${Math.max(7,seconds/peak*100)}%`:'2px'}}/></span>
        <span>{weekday.format(date)}</span>
      </li>)}
    </ul>
    <h3>Completed sessions</h3>
    {history.length===0?<p className="journal-note">Your completed focus sessions will appear here.</p>:
      <ul className="history-list">{[...history].sort((a,b)=>b.completedAt-a.completedAt).map(record=><li key={record.id}>
        <div><strong>{record.taskLabel??rooms.get(record.roomId)?.name}</strong>
          {record.taskLabel&&<span>{rooms.get(record.roomId)?.name}</span>}<span>{timeFormat.format(record.completedAt)}</span>
          {record.playedWith&&<span>Played with {record.playedWith}</span>}
          {record.adopted&&<span>Welcomed {record.adopted}</span>}</div>
        <strong>{minutesAndSeconds(record.seconds)}</strong>
      </li>)}</ul>}
  </>;
});

function LifeStagePreviews({pet}:{pet:Pick<Kitten,'species'|'coat'|'adopted'|'playSeconds'>}){
  const details=petDetails(pet);
  if(!details)return null;
  const current=pet.adopted?lifeStage(pet):undefined;
  return <ol className="pet-stage-previews" aria-label="Life stage appearances">
    {LIFE_STAGES.map((label,index)=>{
      const minutes=index===0?0:details.milestones[index-1];
      return <li key={label} className={current!==undefined&&index<=current?'stage-reached':''} aria-current={index===current?'step':undefined}>
        <CatPortrait species={pet.species} coat={pet.coat} playSeconds={minutes*60} adopted={pet.adopted}/>
        <strong>{label}</strong><span>{minutes} min</span>
      </li>;
    })}
  </ol>;
}

export function PetGrowth({pet}:{pet:Kitten}) {
  const details=petDetails(pet)!;
  const stage=lifeStage(pet),seconds=pet.playSeconds??0,next=nextStageSeconds(pet);
  const start=stage===0?0:details.milestones[stage-1]*60;
  return <section className="pet-growth" aria-label="Life stages">
    <LifeStagePreviews pet={pet}/>
    {next!==undefined&&<progress value={seconds-start} max={next-start} aria-label={`Progress towards ${LIFE_STAGES[stage+1]}`}/>}
    <p>{minutesAndSeconds(seconds)} together{next!==undefined?` · ${minutesAndSeconds(next-seconds)} to ${LIFE_STAGES[stage+1]}`:' · fully grown'}</p>
  </section>;
}

export function CollectionBook({save,onPet}:{save:Save;onPet:(id:string)=>void}) {
  const [location,setLocation]=useState(save.currentRoomId);
  const [selected,setSelected]=useState<string|null>(null);
  const discovered=new Set([...(save.discovered??[]),...save.kittens.map(collectibleId)]);
  const entries=COLLECTION.filter(entry=>entry.roomId===location);
  const entry=entries.find(item=>item.id===selected);
  const residents=entry?save.kittens.filter(entity=>collectibleId(entity)===entry.id):[];
  const found=entries.filter(item=>discovered.has(item.id)).length;

  return <>
    <h2 id="panel-title">Collection book</h2>
    <p className="journal-note">{discovered.size} of {COLLECTION.length} collectibles discovered</p>
    <nav className="book-locations" aria-label="Collection locations">
      {rooms.all().map(room=><button key={room.id} aria-pressed={location===room.id} onClick={()=>{setLocation(room.id);setSelected(null);}}>{room.name}</button>)}
    </nav>
    {entry?<section className="book-entry">
      <button className="book-back" onClick={()=>setSelected(null)}>← {rooms.get(location)?.name}</button>
      <div className="book-species"><CatPortrait species={entry.species} variant={entry.variant}/><div>
        <h3>{entry.label}</h3><p>{rooms.get(location)?.name}</p>
      </div></div>
      <p className="journal-note">{discovered.has(entry.id)
        ?(residents.length?`${residents.length} collected`:'Found during a focus session')
        :'Unseen · Arrives during focus sessions in this room.'}</p>
      {residents.length===0&&petDetails(entry)&&<div className="pet-growth"><LifeStagePreviews pet={{species:entry.species,coat:0,adopted:false}}/></div>}
      {residents.map(entity=><article className="book-resident" key={entity.id}>
        <div><strong>{entity.name}</strong><span>{isRooted(entity)?`Growth ${entity.growth??0}/3`:LIFE_STAGES[lifeStage(entity)]}</span></div>
        {!isRooted(entity)&&<>
          <PetGrowth pet={entity}/>
          {entity.roomId===save.currentRoomId&&<button className="book-back" onClick={()=>onPet(entity.id)}>Spend time with {entity.name} <ArrowRight size={16}/></button>}
        </>}
      </article>)}
    </section>:<>
      <p className="journal-note">{found} of {entries.length} discovered here</p>
      <div className="book-grid">{entries.map(item=>{
        const met=discovered.has(item.id),owned=save.kittens.filter(entity=>collectibleId(entity)===item.id).length;
        return <button key={item.id} className="book-card" onClick={()=>setSelected(item.id)}>
          <CatPortrait species={item.species} variant={item.variant}/>
          <strong>{item.label}</strong><span>{owned?<><Heart size={12}/> {owned} collected</>:met?'Discovered':<><PawPrint size={12}/> Unseen</>}</span>
        </button>;
      })}</div>
    </>}
  </>;
}
