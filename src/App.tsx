import {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowDownToLine,ArrowRight,BookOpen,Coffee,Flag,Gift,Heart,History,Leaf,Maximize2,Play,RefreshCw,Settings2,Volleyball,Volume2,VolumeX,X} from 'lucide-react';
import {registerSW} from 'virtual:pwa-register';
import {CatPortrait,RoomCanvas} from './RoomCanvas';
import {PlayerSetup,PlayerPortrait} from './PlayerSetup';
import {CollectionBook,FocusHistory,PetGrowth} from './Journal';
import {FocusRecap,FocusSetup,GuestInvitation,RoomGoals,SessionVisitors} from './FocusPlay';
import {LIFE_STAGES,lifeStage,petDetails} from './game/companions';
import type {PetAction} from './game/companions';
import {TimeDial} from './TimeDial';
import {doorDirection,navigateRoom,roomClock,rooms,resolvePlayerMove,walkable} from './game/rooms';
import {adopt,dismissVisitors,elapsed,load,newSession,parseSave,pet,reconcile,SAVE_KEY,sessionDeadline,start} from './game/state';
import {chooseReaction,reactionLog} from './game/animals';
import type {Reaction} from './game/animals';
import type {Kitten,Point,Save,PlayerProfile} from './game/types';
import {formatTime as clock,MAX_DURATION} from './game/time';
import {hasWorm,isRooted,water,interactionPosition,tendFlower} from './game/world';
import {withinReach} from './game/behavior';
type Panel='settings'|'cancel'|'history'|'collection'|'goals'|'pet'|null;
type TimerAlertBridge={postMessage:(message:Record<string,unknown>)=>void};

export default function App(){
 const loaded=useRef<ReturnType<typeof load>|null>(null);if(!loaded.current)loaded.current=load();
 const [save,setSave]=useState<Save>(()=>loaded.current!.save.session.status==='idle'&&!loaded.current!.error?newSession(loaded.current!.save,loaded.current!.save.session.kind):loaded.current!.save);
 const [editingProfile,setEditingProfile]=useState(false);
 const customizing=!save.profile||editingProfile;
 const [saveError,setSaveError]=useState(loaded.current.error),[saveBlocked,setSaveBlocked]=useState(!!loaded.current.error);
 const [now,setNow]=useState(Date.now()),[breakDraft,setBreakDraft]=useState(0);
 const [panel,setPanel]=useState<Panel>(null),[timerOpen,setTimerOpen]=useState(false),[selected,setSelected]=useState<string|null>(null),[interaction,setInteraction]=useState<{id:string;reaction:Reaction;sequence:number}|null>(null),[player,setPlayer]=useState<Point>(()=>{const room=rooms.get(loaded.current!.save.currentRoomId)!;return {...(loaded.current!.save.player??room.entrances.front??room.entrances.sunroom??room.entrances.garden??room.spawnPoints[0])};});
 const [alertStatus,setAlertStatus]=useState<'requesting'|'denied'|'failed'|null>(null);
 const [alertBridge]=useState(()=>(window as Window&{webkit?:{messageHandlers?:{timerAlerts?:TimerAlertBridge}}}).webkit?.messageHandlers?.timerAlerts);
 const [careId,setCareId]=useState<string|null>(null),[focusPetId,setFocusPetId]=useState<string|null>(null);
 const [activity,setActivity]=useState(''),[candidateId,setCandidateId]=useState(''),[name,setName]=useState('');
 const [adoptionResult,setAdoptionResult]=useState<Kitten|'miss'|null>(null),[updateReady,setUpdateReady]=useState(false);
 const updateSW=useRef<((reload?:boolean)=>Promise<void>)|null>(null);
 const room=rooms.get(save.currentRoomId)!,roomSave=save.rooms[room.id],roomFurniture=useMemo(()=>roomSave.furniture.some(f=>f.kind==='clock')?roomSave.furniture:[...roomSave.furniture,roomClock(room.id)],[room.id,roomSave.furniture]),session=save.session;
 const residents=save.kittens.filter(k=>k.roomId===room.id);
 const animals=[...residents,...roomSave.visitors],visitors=Object.values(save.rooms).flatMap(r=>r.visitors);
 const carePet=save.kittens.find(k=>k.id===careId&&k.roomId===room.id&&petDetails(k));
 const sessionPet=save.kittens.find(k=>k.id===session.petId);
 const remaining=session.duration-elapsed(session,now),running=session.status==='running',idle=session.status==='idle',complete=session.status==='complete';
 const invitation=!customizing&&complete&&session.kind==='focus'&&session.adoptionAvailable&&visitors.length>0;
 const breakSetup=!customizing&&complete&&session.kind==='focus'&&!invitation;
 const candidate=visitors.find(k=>k.id===candidateId)??visitors[0];
 const controlsDisabled=customizing||!!panel||(timerOpen&&idle)||invitation||breakSetup;
 const exitsLocked=running||session.status==='paused';
 const facing=useRef<Point>({x:0,y:1});
 const door=room.exits.find(exit=>exit.at.x===player.x&&exit.at.y===player.y);
 const outward=door&&doorDirection(room,door);
 const doorKey=outward&&(outward.x<0?'←':outward.x>0?'→':outward.y<0?'↑':'↓');
 const nearby=animals.filter(k=>withinReach(room,player,interactionPosition(k,roomFurniture),roomFurniture)).map(k=>{const point=interactionPosition(k,roomFurniture);return {id:k.id,distance:Math.abs(point.x-player.x)+Math.abs(point.y-player.y),kind:isRooted(k)?'water' as const:'pet' as const};});
 const alarm=roomFurniture.find(f=>f.kind==='clock');
 const clockDistance=alarm?Math.abs(alarm.x-player.x)+Math.abs(alarm.y-player.y):Infinity;
 const clockReach=alarm&&clockDistance<=2&&
  (walkable(room,alarm,roomFurniture)?withinReach(room,player,alarm,roomFurniture):
   [{x:alarm.x+1,y:alarm.y},{x:alarm.x-1,y:alarm.y},{x:alarm.x,y:alarm.y+1},{x:alarm.x,y:alarm.y-1}]
    .some(point=>walkable(room,point,roomFurniture)&&withinReach(room,player,point,roomFurniture,1)));
 const target=[...nearby,...(clockReach?[{id:'clock',distance:clockDistance,kind:'clock' as const}]:[])].sort((a,b)=>a.distance-b.distance)[0];
 const alertDeadline=sessionDeadline(session);

 useEffect(()=>{const sync=()=>{const t=Date.now();setNow(t);setSave(s=>reconcile(s,t));};const timer=setInterval(sync,250);document.addEventListener('visibilitychange',sync);window.addEventListener('pageshow',sync);return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',sync);window.removeEventListener('pageshow',sync);};},[]);
 useEffect(()=>{if(saveBlocked)return;try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));setSaveError(null);}catch{setSaveError('Couldn’t save. Export a backup.');}},[save,saveBlocked]);
 useEffect(()=>{updateSW.current=registerSW({onNeedRefresh:()=>setUpdateReady(true)});},[]);
 useEffect(()=>{
  const receive=(event:Event)=>{
   const status=(event as CustomEvent<string>).detail;
   if(status==='enabled'||status==='denied'){
    setAlertStatus(status==='denied'?'denied':null);
    setSave(s=>({...s,settings:{...s.settings,notifications:status==='enabled'}}));
   }else if(status==='failed')setAlertStatus('failed');
  };
  window.addEventListener('little-pause:notifications',receive);
  return ()=>window.removeEventListener('little-pause:notifications',receive);
 },[]);
 useEffect(()=>{
  alertBridge?.postMessage({action:'sync',enabled:save.settings.notifications===true,deadline:alertDeadline??null,
   status:session.status,kind:session.kind,taskLabel:session.taskLabel??''});
 },[alertBridge,alertDeadline,save.settings.notifications,session.id,session.status,session.kind,session.taskLabel]);
 useEffect(()=>{
  const openSettings=()=>{if(!(timerOpen&&idle)&&!invitation&&!breakSetup)setPanel('settings');};
  window.addEventListener('little-pause:settings',openSettings);
  return ()=>window.removeEventListener('little-pause:settings',openSettings);
 },[timerOpen,idle,invitation,breakSetup]);
 useEffect(()=>{document.title=running?`${clock(remaining)} · little pause`:'little pause';},[running,Math.ceil(remaining)]);
 useEffect(()=>{if(!activity)return;const timer=setTimeout(()=>setActivity(''),4000);return ()=>clearTimeout(timer);},[activity]);
 const observedVisitors=useRef({sessionId:session.id,count:session.visitorsMet??0});
 useEffect(()=>{
  const previous=observedVisitors.current,count=session.visitorsMet??0;
  observedVisitors.current={sessionId:session.id,count};
  if(!running||previous.sessionId!==session.id||count<=previous.count)return;
  const added=count-previous.count,lastGuest=roomSave.visitors.at(-1);
  setActivity(added===1&&lastGuest?`${lastGuest.name} arrived!`:`${added} visitors arrived!`);
 },[running,session.id,session.visitorsMet,roomSave.visitors]);
 const previousStatus=useRef(session.status);
 useEffect(()=>{
  if(complete&&previousStatus.current!=='complete'){setPanel(null);setSelected(null);setActivity('');if(save.settings.sound)chime();}
  previousStatus.current=session.status;
  if(complete&&session.kind==='break'){setSave(s=>newSession(s));setAdoptionResult(null);}
 },[session.status,session.kind]);
 useEffect(()=>{
  if((customizing&&!panel)||!controlsDisabled)return;const previous=document.activeElement as HTMLElement|null;
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){if(panel)setPanel(null);else if(timerOpen&&idle)setTimerOpen(false);}if(e.key==='Tab'){const dialog=document.querySelector<HTMLElement>('[data-panel]')??document.querySelector<HTMLElement>('.completion-card');const items=[...dialog?.querySelectorAll<HTMLElement>('button:not(:disabled),input,select,a[href]')??[]].filter(el=>el.offsetParent!==null);const first=items[0],last=items.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog||!dialog?.contains(document.activeElement))){e.preventDefault();last?.focus();}else if(!e.shiftKey&&(document.activeElement===last||!dialog?.contains(document.activeElement))){e.preventDefault();first?.focus();}}};
  if(!panel)document.querySelector<HTMLElement>('.completion-card')?.focus();document.addEventListener('keydown',key);return ()=>{document.removeEventListener('keydown',key);previous?.focus();};
 },[panel,invitation,breakSetup,timerOpen,idle,customizing]);
 function chime(){try{const context=new AudioContext();[523.25,659.25,783.99].forEach((f,i)=>{const o=context.createOscillator(),g=context.createGain();o.frequency.value=f;g.gain.setValueAtTime(.08,context.currentTime+i*.18);g.gain.exponentialRampToValueAtTime(.001,context.currentTime+i*.18+.7);o.connect(g);g.connect(context.destination);o.start(context.currentTime+i*.18);o.stop(context.currentTime+i*.18+.7);});setTimeout(()=>void context.close(),1600);}catch{/* Optional sound. */}}
 function openTimer(pet?:Kitten){setFocusPetId(pet?.id??null);setPanel(null);setTimerOpen(true);}
 function toggleAlerts(){
  if(save.settings.notifications){
   setSave(s=>({...s,settings:{...s.settings,notifications:false}}));setAlertStatus(null);
  }else{
   setAlertStatus('requesting');alertBridge?.postMessage({action:'authorize'});
  }
 }
 function begin(kind:'focus'|'break',seconds:number,petId?:string,taskLabel?:string){
  if(!Number.isInteger(seconds)||seconds<1||seconds>MAX_DURATION)return;
  const now=Date.now();
  setNow(now);setSave(s=>start(newSession(s,kind,seconds,petId,taskLabel),now));setFocusPetId(null);setTimerOpen(false);setSelected(null);setInteraction(null);setActivity('');setPanel(null);setAdoptionResult(null);setBreakDraft(0);}
 function reset(){setSave(s=>newSession(s));setCandidateId('');setName('');setBreakDraft(0);setTimerOpen(false);setPanel(null);setSelected(null);setInteraction(null);setActivity('');setAdoptionResult(null);}
 function openPet(id:string){setCareId(id);setPanel('pet');}
 function care(action:PetAction){
  if(!carePet||Date.now()-carePet.lastPetAt<10000)return;
  const favorite=petDetails(carePet)?.favorite===action;
  const reaction=action==='pet'?'happy':action;
  setSave(s=>pet(s,carePet.id,Date.now(),favorite?2:1));
  setInteraction({id:carePet.id,reaction,sequence:performance.now()});
  setActivity(`${carePet.name} ${reactionLog[reaction]}${favorite?' A favourite!':''}`);
  setPanel(null);
 }
 function onPet(id:string){const animal=animals.find(k=>k.id===id);if(!animal||complete||!withinReach(room,player,interactionPosition(animal,roomFurniture),roomFurniture))return;if(animal.adopted&&petDetails(animal)){openPet(id);return;}if(isRooted(animal)&&Date.now()-(animal.lastWateredAt??0)<10000){setActivity(`${animal.name} was watered recently.`);return;}const reaction=isRooted(animal)?'water':chooseReaction();setSelected(id);setInteraction({id,reaction,sequence:performance.now()});setActivity(hasWorm(animal)&&reaction==='water'?`You rinsed a worm off ${animal.name}.`:`${animal.name} ${reactionLog[reaction]}`);if(reaction==='water')setSave(s=>water(s,id));else if(reaction==='happy')setSave(s=>pet(s,id));}
 function position(id:string,p:Point){setSave(s=>({...s,kittens:s.kittens.map(k=>k.id===id?{...k,position:p}:k),rooms:{...s.rooms,[s.currentRoomId]:{...s.rooms[s.currentRoomId],visitors:s.rooms[s.currentRoomId].visitors.map(k=>k.id===id?{...k,position:p}:k)}}}));}
 function attempt(){if(!candidate)return;const result=adopt(save,candidate.id,name.trim()||candidate.name);setSave(result.save);setAdoptionResult(result.success?result.save.kittens.at(-1)!:'miss');setCandidateId('');setName('');setSelected(null);setBreakDraft(0);}
 function skipInvitation(){setSave(s=>({...dismissVisitors(s),session:{...s.session,adoptionAvailable:false}}));setSelected(null);setBreakDraft(0);setAdoptionResult(null);}
 function exportSave(){const raw=saveBlocked?localStorage.getItem(SAVE_KEY)??JSON.stringify(save):JSON.stringify(save,null,2);const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='little-pause-backup.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 async function restore(file:File|undefined){if(!file)return;try{if(file.size>2000000)throw new Error('File too large.');const restored=reconcile(parseSave(await file.text()));setPlayer(restored.player??rooms.get(restored.currentRoomId)!.entrances[Object.keys(rooms.get(restored.currentRoomId)!.entrances)[0]]);setSave(restored.session.status==='idle'?newSession(restored,restored.session.kind):restored);setSaveBlocked(false);setSaveError(null);setSelected(null);setInteraction(null);setBreakDraft(0);setPanel(null);}catch{setSaveError('Couldn’t restore this backup.');}}
 async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen?.();}catch{/* The viewport layout also fills installed iPad apps. */}}

 function doorSound(){try{const context=new AudioContext(),now=context.currentTime;const o=context.createOscillator(),g=context.createGain();o.type='triangle';o.frequency.setValueAtTime(180,now);o.frequency.exponentialRampToValueAtTime(420,now+.22);g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(.09,now+.03);g.gain.exponentialRampToValueAtTime(.001,now+.35);o.connect(g);g.connect(context.destination);o.start(now);o.stop(now+.36);setTimeout(()=>void context.close(),600);}catch{/* Audio is optional. */}}
 function movePlayer(delta:Point,fresh:boolean){
  if(controlsDisabled)return;
  const next={x:player.x+delta.x,y:player.y+delta.y};
  const move=resolvePlayerMove(room,player,next,roomFurniture,exitsLocked,facing.current,fresh);
  facing.current=delta;
  if(move.locked){setActivity('Doorways open when the timer ends.');return;}
  if(move.exitId){onExit(move.exitId);return;}
  if(move.position===player)return;
  setPlayer(move.position);setSave(s=>({...s,player:move.position}));
  return move.position;
 }
 function snailEat(snailId:string,flowerId:string){
  setSave(s=>tendFlower(s,snailId,flowerId));
  const flower=animals.find(k=>k.id===flowerId);
  if(flower)setActivity(`A snail ate a worm on ${flower.name}.`);
 }
 function useClock(){if(controlsDisabled)return;if(idle)openTimer();else if(!complete)setPanel('cancel');}
 function interact(){if(controlsDisabled||!target)return;if(target.kind==='clock')useClock();else onPet(target.id);}
 function onExit(exitId:string){
  if(exitsLocked||controlsDisabled)return;const next=navigateRoom(save,exitId);if(next.currentRoomId===save.currentRoomId)return;
  facing.current={x:0,y:1};setSave(s=>navigateRoom(s,exitId));setPlayer(next.player!);if(save.settings.sound)doorSound();setSelected(null);setInteraction(null);setActivity('');
 }
 function finishProfile(profile:PlayerProfile){setSave(s=>({...s,profile}));setEditingProfile(false);}
 return <div className={`pause-app ${customizing?'is-character-setup':'is-room'}`}>
  {customizing?<PlayerSetup key={editingProfile?'edit':'first'} initialProfile={save.profile} onComplete={finishProfile} onCancel={save.profile?()=>setEditingProfile(false):undefined}/>:<main className="room-screen" aria-label={room.name}>
   <header className="room-controls">
    <span className="room-name">{room.name}</span>
    <div className="room-focus">
     {idle?<button className="pill-button room-start" onClick={()=>openTimer()}><Play size={16} fill="currentColor"/> Start Focus</button>:
      <button className={`room-timer ${session.kind==='break'?'is-break':''}`} aria-label={complete?'Session complete':'Timer options'} onClick={()=>{if(!complete)setPanel('cancel');}} disabled={complete}>
       {session.kind==='break'?<Coffee size={16}/>:<Leaf size={16}/>}
       <span className="room-timer-readout">
        <span className="timer-task" title={session.taskLabel}>{session.taskLabel||(session.kind==='break'?'Break':'Focus session')}</span>
        <span role="timer" aria-label={`${clock(remaining)} remaining`}>{clock(remaining)}</span>
       </span>
       <span className="timer-line" style={{transform:`scaleX(${session.duration?Math.max(0,remaining/session.duration):0})`}}/>
      </button>}
    </div>
    <nav className="room-tools" aria-label="Room tools">
     <button className="quiet-button" aria-label="Room goals" title="Room goals" onClick={()=>setPanel('goals')}><Flag size={20}/></button>
     <button className="quiet-button" aria-label="Focus history" title="Focus history" onClick={()=>setPanel('history')}><History size={20}/></button>
     <button className="quiet-button" aria-label="Collection book" title="Collection book" onClick={()=>setPanel('collection')}><BookOpen size={20}/></button>
     <button className="quiet-button" aria-label="Settings" title="Settings" onClick={()=>setPanel('settings')}><Settings2 size={21}/></button>
    </nav>
   </header>
   <section className="room-stage"><RoomCanvas room={room} furniture={roomFurniture} kittens={animals} player={player} profile={save.profile} controlsDisabled={controlsDisabled} exitsLocked={exitsLocked} interactionKind={target?.kind} interactionId={target?.id} reducedMotion={save.settings.reducedMotion} onMove={movePlayer} onInteract={interact} onPet={onPet} onSnailEat={snailEat} onAlarm={useClock} companionId={running?sessionPet?.id:undefined} careId={panel==='pet'?carePet?.id:undefined} onPosition={position} selected={selected} interaction={interaction}/></section>
   <footer className="room-whisper">
    <div className="room-feedback">
     {running&&session.kind==='focus'&&<SessionVisitors session={session} elapsed={session.duration-remaining} visitors={roomSave.visitors}/>}
     <span role="log" aria-label="Animal activity">{activity||(doorKey?(exitsLocked?'Doorways open when the timer ends.':`Face the door and press ${doorKey} to enter.`):'')||(running&&sessionPet?`With ${sessionPet.name}`:'')}</span>
    </div>
    <button className="quiet-button" aria-label="Expand view" onClick={()=>void fullscreen()}><Maximize2 size={19}/></button>
   </footer>
  </main>}
  {!customizing&&(timerOpen&&idle||invitation||breakSetup)&&<div className="completion-overlay"><section className={`completion-card ${timerOpen&&idle?'timer-setup-card':''} ${breakSetup?'break-card':''}`} role="dialog" aria-modal="true" aria-labelledby="completion-title" tabIndex={-1}>
   {timerOpen&&idle?<FocusSetup residents={residents.filter(petDetails)} initialPetId={focusPetId} onClose={()=>setTimerOpen(false)}
     onStart={(seconds,petId,task)=>begin('focus',seconds,petId,task)}/>:
    <>
     <h1 id="completion-title">Focus complete</h1>
     <FocusRecap session={session} companion={sessionPet} adoption={adoptionResult} visitors={visitors.length}/>
     {invitation?<GuestInvitation guest={candidate} guests={visitors} name={name}
       onPick={guest=>{setCandidateId(guest.id);setName(guest.name);}} onName={setName} onInvite={attempt} onSkip={skipInvitation}/>:
     <>
      <h2 className="break-heading">Break</h2>
      <TimeDial seconds={breakDraft} onChange={setBreakDraft}/>
      <button className="begin-break" disabled={breakDraft===0} onClick={()=>begin('break',breakDraft)}>Begin your break <ArrowRight size={18}/></button>
      <button className="pill-button muted next-focus" aria-label="Skip break and set next focus" onClick={reset}>Skip break</button>
     </>}
    </>}
  </section></div>}

  {panel&&<div className="panel-overlay" onClick={()=>setPanel(null)}><section className={`panel panel-${panel}`} role="dialog" aria-modal="true" aria-labelledby="panel-title" data-panel onClick={e=>e.stopPropagation()}>
   <button className="quiet-button panel-close" aria-label="Close" autoFocus onClick={()=>setPanel(null)}><X size={22}/></button>
   {panel==='history'?<FocusHistory history={save.history} todayAt={new Date(now).setHours(0,0,0,0)}/>:
    panel==='collection'?<CollectionBook save={save} onPet={openPet}/>:panel==='goals'?<RoomGoals save={save}/>:
    panel==='pet'&&carePet?<><div className="pet-heading">
     <CatPortrait species={carePet.species} coat={carePet.coat} playSeconds={carePet.playSeconds??0} adopted/>
     <div><h2 id="panel-title">{carePet.name}</h2><p>{LIFE_STAGES[lifeStage(carePet)]} · {petDetails(carePet)?.label} · Bond {carePet.affection}/5</p></div>
    </div>
    <PetGrowth pet={carePet}/>
    <div className="pet-actions" aria-label="Care actions">
     {([{action:'pet',label:'Pet',Icon:Heart},{action:'play',label:'Toy',Icon:Volleyball},{action:'treat',label:'Treat',Icon:Gift}] as const).map(({action,label,Icon})=>
       <button key={action} disabled={now-carePet.lastPetAt<10000} onClick={()=>care(action)}><Icon size={21}/>{label}
        {petDetails(carePet)?.favorite===action&&<small>Favourite</small>}
       </button>)}
    </div>
    {now-carePet.lastPetAt<10000&&<p className="journal-note">Ready to interact in {Math.ceil((10000-now+carePet.lastPetAt)/1000)}s.</p>}
    {idle&&<button className="pill-button pet-focus" onClick={()=>openTimer(carePet)}><Play size={17}/> Play together with a timer</button>}
    </>:panel==='cancel'?<><h2 id="panel-title">Cancel session?</h2><div className="cancel-actions"><button className="pill-button" onClick={()=>{if(session.status==='paused')setSave(s=>start(s));setPanel(null);}}>Keep going</button><button className="pill-button muted" onClick={reset}>Cancel session</button></div></>:<>
    <h2 id="panel-title">Settings</h2>
    {save.profile&&<button className="profile-setting" onClick={()=>{setPanel(null);setEditingProfile(true);}}><PlayerPortrait characterId={save.profile.characterId}/><span>{save.profile.name}</span><ArrowRight size={18}/></button>}
    <div className="setting"><span>Chime</span><button className="quiet-button" role="switch" aria-label="Completion chime" aria-checked={save.settings.sound} onClick={()=>setSave(s=>({...s,settings:{...s.settings,sound:!s.settings.sound}}))}>{save.settings.sound?<Volume2 size={23}/>:<VolumeX size={23}/>}</button></div>
    {alertBridge&&<><div className="setting"><span>Mac notifications</span><button className={`switch ${save.settings.notifications?'on':''}`} role="switch" aria-label="Mac notifications" aria-checked={!!save.settings.notifications} disabled={alertStatus==='requesting'} onClick={toggleAlerts}><span/></button></div>
     {alertStatus&&<p className="journal-note notification-status" role="status">{alertStatus==='requesting'?'Waiting for macOS permission…':alertStatus==='denied'?'Allow Little Pause in System Settings → Notifications, then turn this on.':'macOS couldn’t schedule the notification.'}</p>}
    </>}
    <div className="setting"><span>Reduce motion</span><button className={`switch ${save.settings.reducedMotion?'on':''}`} role="switch" aria-label="Reduce motion" aria-checked={save.settings.reducedMotion} onClick={()=>setSave(s=>({...s,settings:{...s.settings,reducedMotion:!s.settings.reducedMotion}}))}><span/></button></div>
    <div className="backup-actions"><button className="pill-button" onClick={exportSave}><ArrowDownToLine size={17}/> Export backup</button><label className="pill-button">Restore backup<input type="file" accept="application/json,.json" onChange={e=>void restore(e.target.files?.[0])}/></label></div>
    {saveBlocked&&<button className="pill-button muted" onClick={()=>{setSaveBlocked(false);setSaveError(null);}}>Replace unreadable save</button>}
   </>}
  </section></div>}
  {saveError&&<button className="save-alert" role="alert" onClick={()=>setPanel('settings')}>{saveError}</button>}
  {updateReady&&!running&&<button className="update-button" onClick={()=>void updateSW.current?.(true)}><RefreshCw size={15}/> Update</button>}
 </div>;
}
